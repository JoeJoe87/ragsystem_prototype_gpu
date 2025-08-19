import { useState, useEffect } from 'react';
import { storage } from '../utils/helpers';

type SetValue<T> = T | ((val: T) => T);

interface UseLocalStorageReturn<T> {
  value: T;
  setValue: (value: SetValue<T>) => void;
  remove: () => void;
  loading: boolean;
  error: string | null;
}

/**
 * 로컬 스토리지와 동기화되는 상태 훅
 * @param key - 로컬 스토리지 키
 * @param defaultValue - 기본값
 * @returns {UseLocalStorageReturn<T>}
 */
export function useLocalStorage<T>(
  key: string,
  defaultValue: T
): UseLocalStorageReturn<T> {
  const [value, setValue] = useState<T>(defaultValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 초기값 로드
  useEffect(() => {
    try {
      setLoading(true);
      setError(null);
      
      const stored = storage.get<T>(key, defaultValue);
      setValue(stored || defaultValue);
    } catch (err) {
      console.error(`로컬 스토리지 읽기 오류 (${key}):`, err);
      setError('데이터를 불러올 수 없습니다.');
      setValue(defaultValue);
    } finally {
      setLoading(false);
    }
  }, [key, defaultValue]);

  // 값 설정 함수
  const setStoredValue = (newValue: SetValue<T>) => {
    try {
      setError(null);
      
      // 함수형 업데이트 지원
      const valueToStore = newValue instanceof Function ? newValue(value) : newValue;
      
      setValue(valueToStore);
      storage.set(key, valueToStore);
    } catch (err) {
      console.error(`로컬 스토리지 저장 오류 (${key}):`, err);
      setError('데이터를 저장할 수 없습니다.');
    }
  };

  // 값 제거 함수
  const removeValue = () => {
    try {
      setError(null);
      setValue(defaultValue);
      storage.remove(key);
    } catch (err) {
      console.error(`로컬 스토리지 삭제 오류 (${key}):`, err);
      setError('데이터를 삭제할 수 없습니다.');
    }
  };

  return {
    value,
    setValue: setStoredValue,
    remove: removeValue,
    loading,
    error
  };
}

/**
 * 사용자 설정을 관리하는 훅
 */
export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  sidebarOpen: boolean;
  typingEffectEnabled: boolean;
  autoScrollEnabled: boolean;
  messageGroupingEnabled: boolean;
}

export const useUserPreferences = () => {
  return useLocalStorage<UserPreferences>('user_preferences', {
    theme: 'system',
    sidebarOpen: true,
    typingEffectEnabled: true,
    autoScrollEnabled: true,
    messageGroupingEnabled: true
  });
};

/**
 * 최근 검색어를 관리하는 훅
 */
export const useRecentSearches = () => {
  const { value: searches, setValue } = useLocalStorage<string[]>('recent_searches', []);

  const addSearch = (query: string) => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    setValue(prev => {
      const filtered = prev.filter(search => search !== trimmedQuery);
      return [trimmedQuery, ...filtered].slice(0, 10); // 최대 10개 유지
    });
  };

  const removeSearch = (query: string) => {
    setValue(prev => prev.filter(search => search !== query));
  };

  const clearSearches = () => {
    setValue([]);
  };

  return {
    searches,
    addSearch,
    removeSearch,
    clearSearches
  };
};