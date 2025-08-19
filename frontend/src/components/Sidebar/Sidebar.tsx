import React, { useState } from 'react';
import { Plus, Settings, HelpCircle, Database, Wifi, WifiOff } from 'lucide-react';
import { ChatSession, DatabaseStats } from '../../services/types';
import { cn } from '../../utils/helpers';
import { UI_TEXT } from '../../utils/constants';
import ChatSessionList from './ChatSessionList';
import Button from '../Common/Button';
import LoadingSpinner from '../Common/LoadingSpinner';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onNewChat: () => void;
  onSessionSelect: (sessionId: string) => void;
  onSessionRename: (sessionId: string, newTitle: string) => void;
  onSessionDelete: (sessionId: string) => void;
  isConnected?: boolean;
  stats?: DatabaseStats | null;
  isLoadingStats?: boolean;
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  currentSessionId,
  onNewChat,
  onSessionSelect,
  onSessionRename,
  onSessionDelete,
  isConnected = true,
  stats,
  isLoadingStats = false,
  className
}) => {
  const [showStats, setShowStats] = useState(false);

  const toggleStats = () => {
    setShowStats(!showStats);
  };

  return (
    <div className={cn("flex flex-col h-full bg-white dark:bg-gray-800", className)}>
      {/* 상단 액션 버튼들 */}
      <div className="p-4 space-y-3">
        {/* 새 채팅 버튼 */}
        <Button
          onClick={onNewChat}
          fullWidth
          className="justify-center"
          disabled={!isConnected}
        >
          <Plus className="w-4 h-4 mr-2" />
          {UI_TEXT.NEW_CHAT}
        </Button>

        {/* 연결 상태 표시 */}
        <div className={cn(
          "flex items-center justify-center space-x-2 px-3 py-2 rounded-lg text-sm",
          isConnected
            ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300"
            : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300"
        )}>
          {isConnected ? (
            <>
              <Wifi className="w-4 h-4" />
              <span>서버 연결됨</span>
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4" />
              <span>서버 연결 끊김</span>
            </>
          )}
        </div>
      </div>

      {/* 세션 목록 */}
      <div className="flex-1 min-h-0">
        <ChatSessionList
          sessions={sessions}
          currentSessionId={currentSessionId}
          onSessionSelect={onSessionSelect}
          onSessionRename={onSessionRename}
          onSessionDelete={onSessionDelete}
        />
      </div>

      {/* 하단 정보 및 설정 */}
      <div className="border-t border-gray-200 dark:border-gray-700">
        {/* 데이터베이스 통계 */}
        {showStats && (
          <div className="p-4 bg-gray-50 dark:bg-gray-750 border-b border-gray-200 dark:border-gray-700">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <Database className="w-4 h-4 mr-2" />
              데이터베이스 정보
            </h4>
            
            {isLoadingStats ? (
              <LoadingSpinner size="sm" text="로딩 중..." />
            ) : stats ? (
              <div className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>총 문서 청크:</span>
                  <span className="font-medium">{stats.total_chunks?.toLocaleString() || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>컬렉션:</span>
                  <span className="font-medium">{stats.collection_name || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>임베딩 모델:</span>
                  <span className="font-medium text-xs">{stats.embedding_model || 'N/A'}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                통계를 불러올 수 없습니다.
              </p>
            )}
          </div>
        )}

        {/* 하단 메뉴 */}
        <div className="p-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={toggleStats}
              className="flex items-center justify-center space-x-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <Database className="w-4 h-4" />
              <span>통계</span>
            </button>
            
            <button
              className="flex items-center justify-center space-x-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="도움말"
            >
              <HelpCircle className="w-4 h-4" />
              <span>도움말</span>
            </button>
          </div>

          {/* 앱 정보 */}
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {UI_TEXT.APP_TITLE}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                v1.0.0
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;