import { useState, useEffect, useCallback } from 'react';
import { ChatSession, Message } from '../services/types';
import { generateId, createChatSession, storage } from '../utils/helpers';
import { STORAGE_KEYS } from '../utils/constants';

interface UseChatSessionsReturn {
  sessions: ChatSession[];
  currentSessionId: string | null;
  currentSession: ChatSession | null;
  createNewSession: (firstMessage?: string) => string;
  selectSession: (sessionId: string) => void;
  updateSession: (sessionId: string, messages: Message[]) => void;
  renameSession: (sessionId: string, newTitle: string) => void;
  deleteSession: (sessionId: string) => void;
  clearAllSessions: () => void;
}

export const useChatSessions = (): UseChatSessionsReturn => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // 로컬 스토리지에서 세션 데이터 로드
  useEffect(() => {
    const loadSessions = () => {
      try {
        const savedSessions = storage.get<ChatSession[]>(STORAGE_KEYS.CHAT_SESSIONS, []);
        const savedCurrentSessionId = storage.get<string>(STORAGE_KEYS.CURRENT_SESSION);

        if (savedSessions) {
          // 날짜 객체 복원
          const restoredSessions = savedSessions.map(session => ({
            ...session,
            timestamp: new Date(session.timestamp)
          }));
          
          setSessions(restoredSessions);
          
          // 현재 세션이 존재하는지 확인
          if (savedCurrentSessionId && restoredSessions.find(s => s.id === savedCurrentSessionId)) {
            setCurrentSessionId(savedCurrentSessionId);
          }
        }
      } catch (error) {
        console.error('세션 로드 오류:', error);
        setSessions([]);
        setCurrentSessionId(null);
      }
    };

    loadSessions();
  }, []);

  // 세션 데이터 저장
  const saveSessions = useCallback((newSessions: ChatSession[], newCurrentSessionId?: string) => {
    try {
      storage.set(STORAGE_KEYS.CHAT_SESSIONS, newSessions);
      if (newCurrentSessionId !== undefined) {
        storage.set(STORAGE_KEYS.CURRENT_SESSION, newCurrentSessionId);
      }
    } catch (error) {
      console.error('세션 저장 오류:', error);
    }
  }, []);

  // 현재 세션 객체 가져오기
  const currentSession = sessions.find(session => session.id === currentSessionId) || null;

  // 새 세션 생성
  const createNewSession = useCallback((firstMessage?: string): string => {
    const newSessionId = generateId();
    const newSession: ChatSession = {
      id: newSessionId,
      title: firstMessage ? firstMessage.slice(0, 30) + (firstMessage.length > 30 ? '...' : '') : '새 채팅',
      lastMessage: firstMessage || '',
      timestamp: new Date(),
      messageCount: firstMessage ? 1 : 0
    };

    const newSessions = [newSession, ...sessions];
    setSessions(newSessions);
    setCurrentSessionId(newSessionId);
    saveSessions(newSessions, newSessionId);

    return newSessionId;
  }, [sessions, saveSessions]);

  // 세션 선택
  const selectSession = useCallback((sessionId: string) => {
    if (sessions.find(session => session.id === sessionId)) {
      setCurrentSessionId(sessionId);
      storage.set(STORAGE_KEYS.CURRENT_SESSION, sessionId);
    }
  }, [sessions]);

  // 세션 업데이트 (메시지 추가/변경 시)
  const updateSession = useCallback((sessionId: string, messages: Message[]) => {
    setSessions(prevSessions => {
      const updatedSessions = prevSessions.map(session => {
        if (session.id === sessionId) {
          const lastUserMessage = [...messages].reverse().find(msg => msg.role === 'user');
          return {
            ...session,
            lastMessage: lastUserMessage?.content || session.lastMessage,
            timestamp: new Date(),
            messageCount: messages.length,
            title: session.title === '새 채팅' && lastUserMessage 
              ? lastUserMessage.content.slice(0, 30) + (lastUserMessage.content.length > 30 ? '...' : '')
              : session.title
          };
        }
        return session;
      });

      // 최신 활동 순으로 정렬
      const sortedSessions = updatedSessions.sort((a, b) => 
        b.timestamp.getTime() - a.timestamp.getTime()
      );

      saveSessions(sortedSessions);
      return sortedSessions;
    });
  }, [saveSessions]);

  // 세션 이름 변경
  const renameSession = useCallback((sessionId: string, newTitle: string) => {
    setSessions(prevSessions => {
      const updatedSessions = prevSessions.map(session =>
        session.id === sessionId 
          ? { ...session, title: newTitle.trim() }
          : session
      );
      
      saveSessions(updatedSessions);
      return updatedSessions;
    });
  }, [saveSessions]);

  // 세션 삭제
  const deleteSession = useCallback((sessionId: string) => {
    setSessions(prevSessions => {
      const updatedSessions = prevSessions.filter(session => session.id !== sessionId);
      
      // 삭제된 세션이 현재 세션이면 다른 세션 선택 또는 null
      let newCurrentSessionId: string | null = currentSessionId;
      if (currentSessionId === sessionId) {
        newCurrentSessionId = updatedSessions.length > 0 ? updatedSessions[0].id : null;
      }
      
      setCurrentSessionId(newCurrentSessionId);
      saveSessions(updatedSessions, newCurrentSessionId || undefined);
      
      return updatedSessions;
    });
  }, [currentSessionId, saveSessions]);

  // 모든 세션 삭제
  const clearAllSessions = useCallback(() => {
    setSessions([]);
    setCurrentSessionId(null);
    storage.remove(STORAGE_KEYS.CHAT_SESSIONS);
    storage.remove(STORAGE_KEYS.CURRENT_SESSION);
  }, []);

  return {
    sessions,
    currentSessionId,
    currentSession,
    createNewSession,
    selectSession,
    updateSession,
    renameSession,
    deleteSession,
    clearAllSessions
  };
};