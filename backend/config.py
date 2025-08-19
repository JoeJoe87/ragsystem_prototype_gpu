# backend/config.py
import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    # OpenAI API 설정
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    
    # 데이터베이스 설정
    CHROMA_DB_PATH = os.getenv("CHROMA_DB_PATH", "./chroma_db")
    
    # RAG 설정
    CHUNK_SIZE = 800  # 바닥충격음 차단구조 문서 특성에 맞춘 청크 크기
    CHUNK_OVERLAP = 150
    TOP_K_DEFAULT = 5
    
    # OpenAI 모델 설정
    EMBEDDING_MODEL = "text-embedding-3-large"
    CHAT_MODEL = "gpt-4o-mini"  # 비용 효율성을 위해 mini 사용
    MAX_TOKENS = 1500
    TEMPERATURE = 0.1  # 전문적인 답변을 위해 낮은 온도 설정
    
    # API 호출 설정
    REQUEST_TIMEOUT = 60
    MAX_RETRIES = 3
    BATCH_SIZE = 10  # 배치 처리 크기
    
    # 서버 설정
    HOST = os.getenv("HOST", "0.0.0.0")
    PORT = int(os.getenv("PORT", "8000"))
    LOG_LEVEL = os.getenv("LOG_LEVEL", "info")
    
    # GPU 최적화 설정 (새로 추가)
    GPU_BATCH_SIZE = int(os.getenv("GPU_BATCH_SIZE", "200"))
    GPU_MEMORY_FRACTION = float(os.getenv("GPU_MEMORY_FRACTION", "0.8"))
    
    @classmethod
    def validate_api_key(cls):
        """API 키 유효성 검사"""
        if not cls.OPENAI_API_KEY:
            raise ValueError(
                "OPENAI_API_KEY가 설정되지 않았습니다. "
                ".env 파일에 API 키를 설정하세요."
            )
        if not cls.OPENAI_API_KEY.startswith('sk-'):
            raise ValueError("OPENAI_API_KEY 형식이 올바르지 않습니다.")
        return True
    
    @classmethod
    def get_db_path(cls):
        """데이터베이스 경로 반환"""
        os.makedirs(cls.CHROMA_DB_PATH, exist_ok=True)
        return cls.CHROMA_DB_PATH
    
    @classmethod
    def get_chroma_settings(cls):
        """ChromaDB 설정 반환 (최신 버전 호환)"""
        return {
            "anonymized_telemetry": False,
            "allow_reset": True
        }

settings = Settings()