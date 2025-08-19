# backend/__init__.py
"""
바닥충격음 차단구조 AI 어시스턴트 백엔드 패키지

이 패키지는 RAG(Retrieval-Augmented Generation) 기반의 
바닥충격음 차단구조 전문 질의응답 시스템을 제공합니다.

주요 구성요소:
- config: 시스템 설정 및 환경 변수 관리
- models: 데이터 모델 및 스키마 정의
- rag_service: 벡터 검색 및 RAG 서비스
- chat_service: LLM 기반 채팅 서비스
"""

from .config import settings
from .models import (
    FloorImpactDocument,
    SearchResult, 
    ChatRequest, 
    ChatResponse,
    SearchRequest,
    SystemStats
)
from .rag_service import FloorImpactRAGService
from .chat_service import FloorImpactChatService

__version__ = "1.0.0"
__author__ = "AI Knowledge Assistant Team"
__description__ = "바닥충격음 차단구조 전문 AI 어시스턴트"

__all__ = [
    "settings",
    "FloorImpactDocument",
    "SearchResult",
    "ChatRequest", 
    "ChatResponse",
    "SearchRequest",
    "SystemStats",
    "FloorImpactRAGService",
    "FloorImpactChatService"
]