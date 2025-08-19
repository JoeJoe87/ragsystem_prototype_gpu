import React, { useState, useMemo } from 'react';
import { Search, MessageSquare, Calendar } from 'lucide-react';
import { ChatSession } from '../../services/types';
import { cn, debounce } from '../../utils/helpers';
import { UI_TEXT } from '../../utils/constants';
import ChatSessionItem from './ChatSessionItem';
import { isToday, isYesterday, isThisWeek, format } from 'date-fns';
import { ko } from 'date-fns/locale';

interface ChatSessionListProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSessionSelect: (sessionId: string) => void;
  onSessionRename: (sessionId: string, newTitle: string) => void;
  onSessionDelete: (sessionId: string) => void;
  className?: string;
}

const ChatSessionList: React.FC<ChatSessionListProps> = ({
  sessions,
  currentSessionId,
  onSessionSelect,
  onSessionRename,
  onSessionDelete,
  className
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  // 검색 기능 (디바운스 적용)
  const debouncedSearch = useMemo(
    () => debounce((query: string) => {
      // 검색 로직은 실시간으로 적용되므로 별도 상태 업데이트 불필요
    }, 300),
    []
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    debouncedSearch(query);
  };

  // 검색 필터링
  const filteredSessions = useMemo(() => {
    if (!searchQuery.trim()) return sessions;
    
    const query = searchQuery.toLowerCase();
    return sessions.filter(session => 
      session.title.toLowerCase().includes(query) ||
      session.lastMessage.toLowerCase().includes(query)
    );
  }, [sessions, searchQuery]);

  // 날짜별 그룹화
  const groupedSessions = useMemo(() => {
    const groups: { [key: string]: ChatSession[] } = {
      today: [],
      yesterday: [],
      thisWeek: [],
      older: []
    };

    filteredSessions.forEach(session => {
      const date = session.timestamp;
      
      if (isToday(date)) {
        groups.today.push(session);
      } else if (isYesterday(date)) {
        groups.yesterday.push(session);
      } else if (isThisWeek(date)) {
        groups.thisWeek.push(session);
      } else {
        groups.older.push(session);
      }
    });

    // 각 그룹 내에서 최신순 정렬
    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    });

    return groups;
  }, [filteredSessions]);

  const getGroupTitle = (groupKey: string): string => {
    switch (groupKey) {
      case 'today': return '오늘';
      case 'yesterday': return '어제';
      case 'thisWeek': return '이번 주';
      case 'older': return '이전';
      default: return '';
    }
  };

  const getGroupIcon = (groupKey: string) => {
    switch (groupKey) {
      case 'today': return '📅';
      case 'yesterday': return '📆';
      case 'thisWeek': return '🗓️';
      case 'older': return '📋';
      default: return '📄';
    }
  };

  const renderSessionGroup = (groupKey: string, sessions: ChatSession[]) => {
    if (sessions.length === 0) return null;

    return (
      <div key={groupKey} className="mb-4">
        <div className="flex items-center space-x-2 px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          <span>{getGroupIcon(groupKey)}</span>
          <span>{getGroupTitle(groupKey)}</span>
          <span className="bg-gray-200 dark:bg-gray-600 px-1.5 py-0.5 rounded-full text-xs">
            {sessions.length}
          </span>
        </div>
        <div className="space-y-1 px-2">
          {sessions.map(session => (
            <ChatSessionItem
              key={session.id}
              session={session}
              isActive={session.id === currentSessionId}
              onClick={onSessionSelect}
              onRename={onSessionRename}
              onDelete={onSessionDelete}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* 검색 바 */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            placeholder={UI_TEXT.SEARCH_SESSIONS}
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* 세션 목록 */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {filteredSessions.length === 0 ? (
          // 빈 상태
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            {searchQuery ? (
              // 검색 결과 없음
              <>
                <Search className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-4" />
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  검색 결과가 없습니다
                </h3>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  다른 검색어로 시도해보세요
                </p>
              </>
            ) : (
              // 세션 없음
              <>
                <MessageSquare className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-4" />
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  {UI_TEXT.NO_SESSIONS}
                </h3>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  새 채팅을 시작해보세요
                </p>
              </>
            )}
          </div>
        ) : (
          // 세션 목록 (그룹별)
          <div className="py-2">
            {renderSessionGroup('today', groupedSessions.today)}
            {renderSessionGroup('yesterday', groupedSessions.yesterday)}
            {renderSessionGroup('thisWeek', groupedSessions.thisWeek)}
            {renderSessionGroup('older', groupedSessions.older)}
          </div>
        )}
      </div>

      {/* 하단 통계 */}
      {sessions.length > 0 && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>총 {sessions.length}개 세션</span>
            <span>
              {sessions.reduce((sum, session) => sum + session.messageCount, 0)}개 메시지
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatSessionList;