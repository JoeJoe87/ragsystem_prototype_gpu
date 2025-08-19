import axios, { AxiosInstance, AxiosError } from 'axios';
import {
  ChatRequest,
  ChatResponse,
  SearchRequest,
  SearchResponse,
  DatabaseStats,
  HealthResponse,
  ApiError
} from './types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    // Axios 인스턴스 생성
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
      timeout: 30000, // 30초 타임아웃
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // 요청 인터셉터
    this.api.interceptors.request.use(
      (config) => {
        console.log(`🚀 API 요청: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('❌ 요청 오류:', error);
        return Promise.reject(error);
      }
    );

    // 응답 인터셉터
    this.api.interceptors.response.use(
      (response) => {
        console.log(`✅ API 응답: ${response.status} ${response.config.url}`);
        return response;
      },
      (error: AxiosError) => {
        console.error('❌ 응답 오류:', error.response?.status, error.message);
        return Promise.reject(this.handleError(error));
      }
    );
  }

  // 에러 처리 공통 함수
  private handleError(error: AxiosError): ApiError {
    if (error.response) {
      // 서버에서 응답은 왔지만 에러 상태 코드
      const message = (error.response.data as any)?.detail || error.message;
      return {
        detail: message,
        status: error.response.status,
      };
    } else if (error.request) {
      // 요청은 보냈지만 응답이 없음
      return {
        detail: '서버에 연결할 수 없습니다. 네트워크 연결을 확인해주세요.',
        status: 0,
      };
    } else {
      // 요청 설정 중 오류 발생
      return {
        detail: '요청 처리 중 오류가 발생했습니다.',
      };
    }
  }

  // 헬스 체크
  async healthCheck(): Promise<HealthResponse> {
    try {
      const response = await this.api.get<HealthResponse>('/api/v1/health');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // 채팅 메시지 전송
  async sendMessage(request: ChatRequest): Promise<ChatResponse> {
    try {
      // 개발 환경에서 Mock 응답 사용 (백엔드가 없을 때)
      if (process.env.REACT_APP_USE_MOCK === 'true') {
        return this.getMockChatResponse(request);
      }

      const response = await this.api.post<ChatResponse>('/api/v1/chat', request);
      return response.data;
    } catch (error) {
      // 백엔드가 없으면 Mock 응답 반환
      if ((error as any)?.code === 'ECONNREFUSED' || (error as any)?.status === 0) {
        console.warn('백엔드 서버에 연결할 수 없어 Mock 데이터를 사용합니다.');
        return this.getMockChatResponse(request);
      }
      throw error;
    }
  }

  // Mock 응답 생성
  private getMockChatResponse(request: ChatRequest): Promise<ChatResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockResponses = [
          {
            response: `안녕하세요! "${request.message}"에 대한 질문을 주셨네요. 시스템은 통합 제어 및 모니터링 시스템으로, 다양한 기능을 제공합니다. 매뉴얼 문서를 기반으로 상세한 정보를 제공해드리겠습니다.`,
            sources: [
              {
                title: "시스템 개요",
                chapter: "1. 시스템 소개",
                pages: "1-5",
                score: 0.15
              },
              {
                title: "기능 명세서",
                chapter: "2. 주요 기능",
                pages: "15-25",
                score: 0.23
              },
              {
                title: "사용자 가이드",
                chapter: "3. 시스템 사용법",
                pages: "30-45",
                score: 0.35
              }
            ],
            session_id: request.session_id || "mock-session"
          },
          {
            response: `시스템 설치에 대해 문의하셨습니다. 시스템 요구사항을 먼저 확인하시고, 설치 파일을 다운로드한 후 관리자 권한으로 설치를 진행하시면 됩니다. 설치 과정에서 주의사항들이 있으니 매뉴얼을 참고해주세요.`,
            sources: [
              {
                title: "설치 가이드",
                chapter: "4. 설치 및 설정",
                pages: "50-70",
                score: 0.12
              },
              {
                title: "시스템 요구사항",
                chapter: "부록 A. 기술 명세",
                pages: "120-125",
                score: 0.28
              }
            ],
            session_id: request.session_id || "mock-session"
          }
        ];

        // 질문 내용에 따라 적절한 응답 선택
        let selectedResponse = mockResponses[0];
        if (request.message.includes('설치') || request.message.includes('install')) {
          selectedResponse = mockResponses[1];
        }

        resolve(selectedResponse);
      }, 1500 + Math.random() * 1000); // 1.5~2.5초 랜덤 지연
    });
  }

  // 문서 검색
  async searchDocuments(request: SearchRequest): Promise<SearchResponse> {
    try {
      // Mock 응답 사용
      if (process.env.REACT_APP_USE_MOCK === 'true') {
        return this.getMockSearchResponse(request);
      }

      const response = await this.api.post<SearchResponse>('/api/v1/search', request);
      return response.data;
    } catch (error) {
      // 백엔드가 없으면 Mock 응답 반환
      if ((error as any)?.code === 'ECONNREFUSED' || (error as any)?.status === 0) {
        return this.getMockSearchResponse(request);
      }
      throw error;
    }
  }

  // Mock 검색 응답
  private getMockSearchResponse(request: SearchRequest): Promise<SearchResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockResults = [
          {
            content: `시스템의 주요 기능에는 실시간 모니터링, 자동 제어, 데이터 분석 등이 포함됩니다. "${request.query}"와 관련된 상세한 내용을 확인할 수 있습니다.`,
            score: 0.15,
            metadata: {
              title: "시스템 개요",
              chapter: "1. 시스템 소개",
              current_section: "1.1 주요 기능",
              start_page: "1",
              end_page: "5",
              chunk_index: 0,
              total_chunks: 3,
              source_row: 1
            },
            title: "시스템 개요",
            chapter: "1. 시스템 소개",
            pages: "1-5"
          },
          {
            content: `시스템 설치 과정에서는 관리자 권한이 필요하며, 설치 전 시스템 요구사항을 반드시 확인해야 합니다.`,
            score: 0.25,
            metadata: {
              title: "설치 가이드",
              chapter: "4. 설치 및 설정",
              current_section: "4.1 설치 준비",
              start_page: "50",
              end_page: "55",
              chunk_index: 0,
              total_chunks: 5,
              source_row: 2
            },
            title: "설치 가이드",
            chapter: "4. 설치 및 설정",
            pages: "50-55"
          }
        ];

        resolve({ results: mockResults });
      }, 800);
    });
  }

  // 데이터베이스 통계 조회
  async getStats(): Promise<DatabaseStats> {
    try {
      // Mock 응답 사용
      if (process.env.REACT_APP_USE_MOCK === 'true') {
        return {
          total_chunks: 1254,
          collection_name: "manual_knowledge",
          embedding_model: "text-embedding-3-small"
        };
      }

      const response = await this.api.get<DatabaseStats>('/api/v1/stats');
      return response.data;
    } catch (error) {
      // 백엔드가 없으면 Mock 응답 반환
      if ((error as any)?.code === 'ECONNREFUSED' || (error as any)?.status === 0) {
        return {
          total_chunks: 1254,
          collection_name: "manual_knowledge",
          embedding_model: "text-embedding-3-small"
        };
      }
      throw error;
    }
  }

  // 연결 테스트
  async testConnection(): Promise<boolean> {
    try {
      await this.healthCheck();
      return true;
    } catch (error) {
      console.error('연결 테스트 실패:', error);
      return false;
    }
  }
}

// 싱글톤 인스턴스 생성
const apiService = new ApiService();

export default apiService;