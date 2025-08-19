import React, { useState, useEffect } from 'react';
import { User, Bot, Copy, Check, ExternalLink } from 'lucide-react';
import { Message } from '../../services/types';
import { formatDate, cn } from '../../utils/helpers';
import SourcesList from './SourcesList';

interface ChatMessageProps {
  message: Message;
  isLatest?: boolean;
  enableTypingEffect?: boolean;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ 
  message, 
  isLatest = false,
  enableTypingEffect = false 
}) => {
  const [displayedContent, setDisplayedContent] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [showSources, setShowSources] = useState(false);

  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';
  const isLoading = message.isLoading;

  // 타이핑 효과 구현
  useEffect(() => {
    if (enableTypingEffect && isAssistant && isLatest && !isLoading && message.content) {
      setIsTyping(true);
      setDisplayedContent('');
      
      let index = 0;
      const content = message.content;
      
      const typingInterval = setInterval(() => {
        if (index < content.length) {
          setDisplayedContent(content.slice(0, index + 1));
          index++;
        } else {
          setIsTyping(false);
          clearInterval(typingInterval);
        }
      }, 30); // 30ms 간격으로 타이핑

      return () => clearInterval(typingInterval);
    } else {
      setDisplayedContent(message.content);
      setIsTyping(false);
    }
  }, [message.content, enableTypingEffect, isAssistant, isLatest, isLoading]);

  // 클립보드 복사
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error('복사 실패:', error);
    }
  };

  // 로딩 상태 렌더링
  if (isLoading) {
    return (
      <div className="flex items-start space-x-3 animate-fade-in">
        <div className="flex-shrink-0 w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
          <Bot className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="bg-gray-100 dark:bg-gray-700 rounded-lg px-4 py-3">
            <div className="flex items-center space-x-2">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">AI가 답변을 생성하고 있습니다...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "flex items-start space-x-3 animate-fade-in",
      isUser ? "flex-row-reverse space-x-reverse" : ""
    )}>
      {/* 프로필 아바타 */}
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
        isUser 
          ? "bg-primary-500 text-white" 
          : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
      )}>
        {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
      </div>

      {/* 메시지 컨테이너 */}
      <div className={cn(
        "flex-1 min-w-0",
        isUser ? "flex flex-col items-end" : ""
      )}>
        {/* 메시지 헤더 */}
        <div className={cn(
          "flex items-center space-x-2 mb-1",
          isUser ? "flex-row-reverse space-x-reverse" : ""
        )}>
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {isUser ? '사용자' : 'AI Assistant'}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {formatDate(message.timestamp)}
          </span>
        </div>

        {/* 메시지 내용 */}
        <div className={cn(
          "relative group rounded-lg px-4 py-3 max-w-4xl",
          isUser 
            ? "bg-primary-50 dark:bg-primary-900/20 text-gray-900 dark:text-white ml-8" 
            : "bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white mr-8"
        )}>
          {/* 메시지 텍스트 */}
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <p className="whitespace-pre-wrap break-words mb-0">
              {displayedContent}
              {isTyping && (
                <span className="inline-block w-2 h-5 bg-gray-400 dark:bg-gray-500 ml-1 animate-pulse"></span>
              )}
            </p>
          </div>

          {/* 복사 버튼 */}
          {!isLoading && displayedContent && (
            <button
              onClick={handleCopy}
              className={cn(
                "absolute top-2 right-2 p-1.5 rounded-md transition-all duration-200",
                "opacity-0 group-hover:opacity-100",
                "hover:bg-white dark:hover:bg-gray-700",
                "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              )}
              title="메시지 복사"
            >
              {isCopied ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* 출처 정보 */}
        {isAssistant && message.sources && message.sources.length > 0 && (
          <div className="mt-3 mr-8">
            <button
              onClick={() => setShowSources(!showSources)}
              className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>참조 문서 {message.sources.length}개</span>
            </button>
            
            {showSources && (
              <div className="mt-2 animate-fade-in">
                <SourcesList sources={message.sources} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;