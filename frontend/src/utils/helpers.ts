import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';
import { ko } from 'date-fns/locale';
import { v4 as uuidv4 } from 'uuid';
import { Message, ChatSession } from '../services/types';
import { CHAT_CONFIG } from './constants';

// UUID 생성
export const generateId = (): string => {
  return uuidv4();
};

// 날짜 포맷팅
export const formatDate = (date: Date): string => {
  if (isToday(date)) {
    return format(date, 'HH:mm', { locale: ko });
  } else if (isYesterday(date)) {
    return '어제';
  } else {
    return format(date, 'M월 d일', { locale: ko });
  }
};

// 상대적 시간 표시
export const formatRelativeTime = (date: Date): string => {
  return formatDistanceToNow(date, { 
    addSuffix: true, 
    locale: ko 
  });
};

// 메시지 유효성 검사
export const validateMessage = (message: string): { isValid: boolean; error?: string } => {
  const trimmedMessage = message.trim();
  
  if (!trimmedMessage) {
    return { isValid: false, error: '메시지를 입력해주세요.' };
  }
  
  if (trimmedMessage.length > CHAT_CONFIG.MAX_MESSAGE_LENGTH) {
    return { 
      isValid: false, 
      error: `메시지는 ${CHAT_CONFIG.MAX_MESSAGE_LENGTH}자 이내로 입력해주세요.` 
    };
  }
  
  return { isValid: true };
};

// 채팅 세션 제목 생성
export const generateSessionTitle = (firstMessage: string): string => {
  const maxLength = 30;
  const cleanMessage = firstMessage.trim().replace(/\n/g, ' ');
  
  if (cleanMessage.length <= maxLength) {
    return cleanMessage;
  }
  
  return cleanMessage.substring(0, maxLength - 3) + '...';
};

// 메시지 객체 생성
export const createMessage = (
  content: string, 
  role: 'user' | 'assistant',
  sources?: any[]
): Message => {
  return {
    id: generateId(),
    content,
    role,
    timestamp: new Date(),
    sources,
  };
};

// 로딩 메시지 생성
export const createLoadingMessage = (): Message => {
  return {
    id: generateId(),
    content: '',
    role: 'assistant',
    timestamp: new Date(),
    isLoading: true,
  };
};

// 채팅 세션 객체 생성
export const createChatSession = (firstMessage: string): ChatSession => {
  return {
    id: generateId(),
    title: generateSessionTitle(firstMessage),
    lastMessage: firstMessage,
    timestamp: new Date(),
    messageCount: 1,
  };
};

// 텍스트 하이라이트 (검색어 강조)
export const highlightText = (text: string, searchTerm: string): string => {
  if (!searchTerm.trim()) return text;
  
  const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return text.replace(regex, '<mark class="bg-yellow-200 dark:bg-yellow-800">$1</mark>');
};

// 스크롤을 맨 아래로
export const scrollToBottom = (element: HTMLElement, smooth = true): void => {
  element.scrollTo({
    top: element.scrollHeight,
    behavior: smooth ? 'smooth' : 'auto',
  });
};

// 디바운스 함수
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// 스로틀 함수
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// 로컬 스토리지 헬퍼
export const storage = {
  get: <T>(key: string, defaultValue?: T): T | null => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue || null;
    } catch (error) {
      console.error(`로컬 스토리지 읽기 오류 (${key}):`, error);
      return defaultValue || null;
    }
  },
  
  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`로컬 스토리지 저장 오류 (${key}):`, error);
    }
  },
  
  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`로컬 스토리지 삭제 오류 (${key}):`, error);
    }
  },
  
  clear: (): void => {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('로컬 스토리지 전체 삭제 오류:', error);
    }
  }
};

// 에러 메시지 정규화
export const normalizeError = (error: any): string => {
  if (typeof error === 'string') return error;
  if (error?.detail) return error.detail;
  if (error?.message) return error.message;
  return '알 수 없는 오류가 발생했습니다.';
};

// 파일 크기 포맷팅
export const formatFileSize = (bytes: number): string => {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

// 신뢰도 점수를 백분율로 변환
export const formatScore = (score: number): string => {
  return `${Math.round((1 - score) * 100)}%`;
};

// CSS 클래스명 결합
export const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ');
};

// 타이핑 효과를 위한 텍스트 스트리밍
export const streamText = (
  text: string, 
  onUpdate: (chunk: string) => void, 
  speed = 30
): Promise<void> => {
  return new Promise((resolve) => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        onUpdate(text.slice(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
        resolve();
      }
    }, speed);
  });
};