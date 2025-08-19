// API 관련 타입 정의

// 메시지 타입
export interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  sources?: Source[];
  isLoading?: boolean;
}

// 출처/참조 문서 타입
export interface Source {
  title: string;
  chapter: string;
  pages: string;
  score: number;
}

// 채팅 요청 타입
export interface ChatRequest {
  message: string;
  session_id?: string;
  top_k?: number;
}

// 채팅 응답 타입
export interface ChatResponse {
  response: string;
  sources: Source[];
  session_id: string;
}

// 검색 요청 타입
export interface SearchRequest {
  query: string;
  top_k?: number;
}

// 검색 결과 타입
export interface SearchResult {
  content: string;
  score: number;
  metadata: {
    title: string;
    chapter: string;
    current_section: string;
    start_page: string;
    end_page: string;
    chunk_index: number;
    total_chunks: number;
    source_row: number;
  };
  title: string;
  chapter: string;
  pages: string;
}

// 검색 응답 타입
export interface SearchResponse {
  results: SearchResult[];
}

// 채팅 세션 타입
export interface ChatSession {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  messageCount: number;
}

// 데이터베이스 통계 타입
export interface DatabaseStats {
  total_chunks: number;
  collection_name: string;
  embedding_model: string;
  error?: string;
}

// API 에러 타입
export interface ApiError {
  detail: string;
  status?: number;
}

// 헬스 체크 응답 타입
export interface HealthResponse {
  status: string;
  service: string;
}

// 로딩 상태 타입
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

// API 응답 래퍼 타입
export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
  loading: boolean;
}