import { useState, useEffect, useCallback } from 'react';
import { Message, DatabaseStats } from '../services/types';
import { storage } from '../utils/helpers';
import { STORAGE_KEYS } from '../utils/constants';
import apiService from '../services/api';

interface UseChatReturn {
  // 연결 상태
  isConnected: boolean;
  connectionError: string | null;
  
  // 데이터베이스 통계
  stats: DatabaseStats | null;
  isLoadingStats: boolean;
  statsError: string | null;
  
  // 메소드
  checkConnection: () => Promise<boolean>;
  loadStats: () => Promise<void>;
  refreshStats: () => Promise<void>;
}

export const useChat = (): UseChatReturn => {
  const [isConnected, setIsConnected] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [stats, setStats] = useState<DatabaseStats | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  // 연결 상태 확인
  const checkConnection = useCallback(async (): Promise<boolean> => {
    try {
      setConnectionError(null);
      const connected = await apiService.testConnection();
      setIsConnected(connected);
      
      if (!connected) {
        setConnectionError('서버에 연결할 수 없습니다.');
      }
      
      return connected;
    } catch (error: any) {
      console.error('연결 확인 오류:', error);
      setIsConnected(false);
      setConnectionError(error?.detail || '연결 확인 중 오류가 발생했습니다.');
      return false;
    }
  }, []);

  // 데이터베이스 통계 로드
  const loadStats = useCallback(async (): Promise<void> => {
    if (!isConnected) return;

    setIsLoadingStats(true);
    setStatsError(null);

    try {
      const statsData = await apiService.getStats();
      setStats(statsData);
      
      // 통계를 로컬 스토리지에 캐시 (1시간)
      const cacheData = {
        data: statsData,
        timestamp: Date.now(),
        ttl: 60 * 60 * 1000 // 1시간
      };
      storage.set('db_stats_cache', cacheData);
      
    } catch (error: any) {
      console.error('통계 로드 오류:', error);
      setStatsError(error?.detail || '통계를 불러올 수 없습니다.');
      
      // 캐시된 데이터 시도
      const cachedData = storage.get<any>('db_stats_cache');
      if (cachedData && (Date.now() - cachedData.timestamp) < cachedData.ttl) {
        setStats(cachedData.data);
        setStatsError('캐시된 데이터를 표시합니다.');
      }
    } finally {
      setIsLoadingStats(false);
    }
  }, [isConnected]);

  // 통계 새로고침
  const refreshStats = useCallback(async (): Promise<void> => {
    // 캐시 삭제 후 다시 로드
    storage.remove('db_stats_cache');
    await loadStats();
  }, [loadStats]);

  // 초기 연결 확인
  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  // 연결 상태가 복구되면 통계 로드
  useEffect(() => {
    if (isConnected && !stats && !isLoadingStats) {
      loadStats();
    }
  }, [isConnected, stats, isLoadingStats, loadStats]);

  // 주기적 연결 상태 확인 (5분마다)
  useEffect(() => {
    const interval = setInterval(() => {
      checkConnection();
    }, 5 * 60 * 1000); // 5분

    return () => clearInterval(interval);
  }, [checkConnection]);

  return {
    isConnected,
    connectionError,
    stats,
    isLoadingStats,
    statsError,
    checkConnection,
    loadStats,
    refreshStats
  };
};