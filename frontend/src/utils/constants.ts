// 상수 정의

// API 관련 상수
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
} as const;

// 채팅 관련 상수
export const CHAT_CONFIG = {
  DEFAULT_SESSION_ID: 'default',
  DEFAULT_TOP_K: 5,
  MAX_MESSAGE_LENGTH: 1000,
  MAX_MESSAGES_PER_SESSION: 100,
  TYPING_DELAY: 50, // 타이핑 효과 딜레이 (ms)
  AUTO_SCROLL_DELAY: 100,
} as const;

// 로컬 스토리지 키
export const STORAGE_KEYS = {
  CHAT_SESSIONS: 'chat_sessions',
  CURRENT_SESSION: 'current_session',
  THEME: 'theme',
  SIDEBAR_STATE: 'sidebar_state',
  USER_PREFERENCES: 'user_preferences',
} as const;

// 메시지 타입별 스타일
export const MESSAGE_STYLES = {
  USER: {
    background: 'bg-primary-50 dark:bg-primary-900/20',
    text: 'text-gray-900 dark:text-white',
    border: 'border-primary-200 dark:border-primary-800',
  },
  ASSISTANT: {
    background: 'bg-gray-50 dark:bg-gray-800',
    text: 'text-gray-900 dark:text-white',
    border: 'border-gray-200 dark:border-gray-700',
  },
  SYSTEM: {
    background: 'bg-yellow-50 dark:bg-yellow-900/20',
    text: 'text-yellow-800 dark:text-yellow-200',
    border: 'border-yellow-200 dark:border-yellow-800',
  },
  ERROR: {
    background: 'bg-red-50 dark:bg-red-900/20',
    text: 'text-red-800 dark:text-red-200',
    border: 'border-red-200 dark:border-red-800',
  },
} as const;

// 애니메이션 설정
export const ANIMATION_CONFIG = {
  FADE_DURATION: 300,
  SLIDE_DURATION: 200,
  BOUNCE_DURATION: 400,
  TYPING_SPEED: 30,
} as const;

// 반응형 브레이크포인트
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
} as const;

// 에러 메시지
export const ERROR_MESSAGES = {
  NETWORK_ERROR: '네트워크 연결을 확인해주세요.',
  SERVER_ERROR: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
  TIMEOUT_ERROR: '요청 시간이 초과되었습니다. 다시 시도해주세요.',
  UNKNOWN_ERROR: '알 수 없는 오류가 발생했습니다.',
  EMPTY_MESSAGE: '메시지를 입력해주세요.',
  MESSAGE_TOO_LONG: `메시지는 ${CHAT_CONFIG.MAX_MESSAGE_LENGTH}자 이내로 입력해주세요.`,
  SERVICE_UNAVAILABLE: '서비스를 이용할 수 없습니다.',
} as const;

// 성공 메시지
export const SUCCESS_MESSAGES = {
  MESSAGE_SENT: '메시지가 전송되었습니다.',
  SESSION_CREATED: '새 채팅이 시작되었습니다.',
  SESSION_DELETED: '채팅이 삭제되었습니다.',
  DATA_SAVED: '데이터가 저장되었습니다.',
} as const;

// 사용자 인터페이스 텍스트
export const UI_TEXT = {
  APP_TITLE: '바닥충격음 차단구조 AI 챗봇',
  APP_DESCRIPTION: 'RAG 기반 문서내용 검색 및 질의응답 시스템',
  NEW_CHAT: '새 채팅 시작',
  SEND_MESSAGE: '전송',
  SEARCH_PLACEHOLDER: '메시지를 입력하세요...',
  SEARCH_SESSIONS: '채팅 검색...',
  NO_SESSIONS: '아직 채팅이 없습니다.',
  NO_MESSAGES: '메시지가 없습니다.',
  LOADING: '로딩 중...',
  TYPING: '입력 중...',
  WELCOME_TITLE: '바닥충격음 차단구조 AI 챗봇에 오신 것을 환영합니다!',
  WELCOME_DESCRIPTION: '바닥구조에 대한 질문을 해보세요. 성능인정서 문서를 바탕으로 정확한 답변을 드립니다.',
  SOURCES_TITLE: '참조 문서',
  DARK_MODE: '다크 모드',
  LIGHT_MODE: '라이트 모드',
  TOGGLE_SIDEBAR: '사이드바 토글',
  CLOSE_SIDEBAR: '사이드바 닫기',
} as const;

// 개발 환경 설정
export const DEV_CONFIG = {
  ENABLE_LOGS: process.env.NODE_ENV === 'development',
  MOCK_API: process.env.REACT_APP_MOCK_API === 'true',
  DEBUG_MODE: process.env.REACT_APP_DEBUG === 'true',
} as const;