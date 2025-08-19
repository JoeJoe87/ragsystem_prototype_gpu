import React, { useEffect } from 'react';
import AppLayout from './components/Layout/AppLayout';
import Sidebar from './components/Sidebar/Sidebar';
import ChatContainer from './components/Chat/ChatContainer';
import { useChatSessions } from './hooks/useChatSessions';
import { useChat } from './hooks/useChat';
import './index.css'; // styles/globals.css 대신 index.css 사용

const App: React.FC = () => {
  const {
    sessions,
    currentSessionId,
    createNewSession,
    selectSession,
    updateSession,
    renameSession,
    deleteSession
  } = useChatSessions();

  const {
    isConnected,
    stats,
    isLoadingStats,
    checkConnection,
    loadStats
  } = useChat();

  // 초기 세션 생성 (세션이 없는 경우)
  useEffect(() => {
    if (sessions.length === 0 && !currentSessionId) {
      createNewSession();
    }
  }, [sessions.length, currentSessionId, createNewSession]);

  // 새 채팅 시작
  const handleNewChat = () => {
    createNewSession();
  };

  // 세션 선택
  const handleSessionSelect = (sessionId: string) => {
    selectSession(sessionId);
  };

  // 세션 업데이트 (메시지 변경 시)
  const handleSessionUpdate = (sessionId: string, messages: any[]) => {
    updateSession(sessionId, messages);
  };

  // 세션 이름 변경
  const handleSessionRename = (sessionId: string, newTitle: string) => {
    renameSession(sessionId, newTitle);
  };

  // 세션 삭제
  const handleSessionDelete = (sessionId: string) => {
    deleteSession(sessionId);
  };

  return (
    <AppLayout 
      sidebar={
        <Sidebar
          sessions={sessions}
          currentSessionId={currentSessionId}
          onNewChat={handleNewChat}
          onSessionSelect={handleSessionSelect}
          onSessionRename={handleSessionRename}
          onSessionDelete={handleSessionDelete}
          isConnected={isConnected}
          stats={stats}
          isLoadingStats={isLoadingStats}
        />
      }
    >
      {currentSessionId ? (
        <ChatContainer
          sessionId={currentSessionId}
          onSessionUpdate={handleSessionUpdate}
        />
      ) : (
        // 세션이 없는 경우 로딩 표시
        <div className="h-full flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-500 dark:text-gray-400">세션을 준비 중입니다...</p>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default App;