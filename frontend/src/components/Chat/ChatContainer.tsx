import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, RefreshCw, Search } from 'lucide-react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import WelcomeScreen from './WelcomeScreen';
import SearchDialog from './SearchDialog';
import { Message } from '../../services/types';
import { createMessage, createLoadingMessage, scrollToBottom, cn } from '../../utils/helpers';
import { UI_TEXT } from '../../utils/constants';
import apiService from '../../services/api';
import Button from '../Common/Button';

interface ChatContainerProps {
  sessionId: string;
  onSessionUpdate?: (sessionId: string, messages: Message[]) => void;
}

const ChatContainer: React.FC<ChatContainerProps> = ({ 
  sessionId, 
  onSessionUpdate 
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(true);
  const [showSearchDialog, setShowSearchDialog] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // 자동 스크롤
  useEffect(() => {
    if (messagesEndRef.current) {
      scrollToBottom(messagesEndRef.current.parentElement as HTMLElement, true);
    }
  }, [messages]);

  // 세션 변경 시 메시지 초기화
  useEffect(() => {
    setMessages([]);
    setError(null);
    setIsLoading(false);
  }, [sessionId]);

  // 연결 상태 확인
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const isConnected = await apiService.testConnection();
        setIsConnected(isConnected);
        if (!isConnected) {
          setError('서버에 연결할 수 없습니다. 네트워크 연결을 확인해주세요.');
        }
      } catch (error) {
        setIsConnected(false);
        setError('서버 연결 확인 중 오류가 발생했습니다.');
      }
    };

    checkConnection();
  }, []);

  // 메시지 전송 처리
  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading || !isConnected) return;

    // 사용자 메시지 추가
    const userMessage = createMessage(content, 'user');
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setError(null);

    // 로딩 메시지 추가
    const loadingMessage = createLoadingMessage();
    setMessages([...updatedMessages, loadingMessage]);
    setIsLoading(true);

    try {
      // API 호출
      const response = await apiService.sendMessage({
        message: content,
        session_id: sessionId,
        top_k: 5
      });

      // 로딩 메시지 제거 후 AI 응답 추가
      const aiMessage = createMessage(response.response, 'assistant', response.sources);
      const finalMessages = [...updatedMessages, aiMessage];
      setMessages(finalMessages);

      // 세션 업데이트 콜백 호출
      if (onSessionUpdate) {
        onSessionUpdate(sessionId, finalMessages);
      }

    } catch (error: any) {
      console.error('메시지 전송 오류:', error);
      
      // 로딩 메시지 제거
      setMessages(updatedMessages);
      
      // 에러 메시지 설정
      const errorMessage = error?.detail || '메시지 전송 중 오류가 발생했습니다.';
      setError(errorMessage);
      
      // 연결 상태 재확인
      if (error?.status === 0) {
        setIsConnected(false);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // 재연결 시도
  const handleRetry = async () => {
    setError(null);
    const isConnected = await apiService.testConnection();
    setIsConnected(isConnected);
    
    if (!isConnected) {
      setError('여전히 서버에 연결할 수 없습니다.');
    }
  };

  // 채팅 초기화
  const handleClearChat = () => {
    setMessages([]);
    setError(null);
  };

  // 검색 다이얼로그 토글
  const toggleSearchDialog = () => {
    setShowSearchDialog(!showSearchDialog);
  };

  // 검색 결과 선택 시
  const handleSearchResultSelect = (result: any) => {
    const question = `"${result.title}"에 대해 자세히 설명해주세요.`;
    handleSendMessage(question);
  };

  return (
    <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900 relative">
      {/* 에러 표시 */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 px-4 py-3">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                onClick={handleRetry}
                variant="ghost"
                size="sm"
                className="text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-800"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                재시도
              </Button>
              {messages.length > 0 && (
                <Button
                  onClick={handleClearChat}
                  variant="ghost"
                  size="sm"
                  className="text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-800"
                >
                  채팅 초기화
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 메시지 영역 */}
      <div 
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto custom-scrollbar"
      >
        {messages.length === 0 ? (
          // 환영 화면
          <WelcomeScreen
            onSampleQuestionClick={handleSendMessage}
            isConnected={isConnected}
          />
        ) : (
          // 메시지 목록
          <div className="max-w-4xl mx-auto px-4 py-6">
            <div className="space-y-6">
              {messages.map((message, index) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  isLatest={index === messages.length - 1}
                  enableTypingEffect={true}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}
      </div>

      {/* 검색 버튼 (플로팅) */}
      <button
        onClick={toggleSearchDialog}
        className="fixed right-6 bottom-24 w-12 h-12 bg-primary-500 hover:bg-primary-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center z-40"
        title="문서 검색"
      >
        <Search className="w-5 h-5" />
      </button>

      {/* 입력 영역 */}
      <ChatInput
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        disabled={!isConnected}
        placeholder={
          !isConnected 
            ? "서버에 연결되지 않았습니다..." 
            : UI_TEXT.SEARCH_PLACEHOLDER
        }
      />

      {/* 검색 다이얼로그 */}
      <SearchDialog
        isOpen={showSearchDialog}
        onClose={() => setShowSearchDialog(false)}
        onResultSelect={handleSearchResultSelect}
      />
    </div>
  );
};

export default ChatContainer;