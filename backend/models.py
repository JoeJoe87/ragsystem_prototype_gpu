# backend/models.py
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class FloorImpactDocument(BaseModel):
    """바닥충격음 차단구조 문서 모델"""
    filename: str
    document_id: str
    section_type: str
    section_title: str
    content: str
    keywords: str
    company: str
    structure_name: str
    recognition_number: str
    lightweight_impact_grade: str  # 경량충격음 등급
    heavyweight_impact_grade: str  # 중량충격음 등급
    valid_until: str
    issued_date: str

class DocumentChunk(BaseModel):
    """문서 청크 모델"""
    chunk_id: str
    title: str
    content: str
    metadata: Dict[str, Any]

class SearchResult(BaseModel):
    """검색 결과 모델"""
    chunk_id: str = Field(description="청크 ID")
    title: str = Field(description="문서 제목")
    content: str = Field(description="내용")
    score: float = Field(description="유사도 점수")
    metadata: Dict[str, Any] = Field(description="메타데이터")
    company: Optional[str] = Field(default="", description="업체명")
    structure_name: Optional[str] = Field(default="", description="구조명")
    recognition_number: Optional[str] = Field(default="", description="인정번호")
    lightweight_impact_grade: Optional[str] = Field(default="", description="경량충격음 등급")
    heavyweight_impact_grade: Optional[str] = Field(default="", description="중량충격음 등급")

class ChatMessage(BaseModel):
    """채팅 메시지 모델"""
    role: str = Field(description="메시지 역할 (user/assistant)")
    content: str = Field(description="메시지 내용")
    timestamp: datetime = Field(default_factory=datetime.now)

class ChatHistory(BaseModel):
    """채팅 히스토리 모델"""
    session_id: str
    messages: List[ChatMessage]

class ChatRequest(BaseModel):
    """채팅 요청 모델"""
    message: str = Field(description="사용자 메시지")
    session_id: Optional[str] = Field(default="default", description="세션 ID")
    top_k: Optional[int] = Field(default=5, description="검색할 문서 수")

class ChatResponse(BaseModel):
    """채팅 응답 모델"""
    response: str = Field(description="AI 응답")
    sources: List[SearchResult] = Field(description="참조 소스")
    session_id: str = Field(description="세션 ID")

class SearchRequest(BaseModel):
    """검색 요청 모델"""
    query: str = Field(description="검색 쿼리")
    top_k: Optional[int] = Field(default=5, description="검색할 문서 수")
    filter_company: Optional[str] = Field(default=None, description="업체 필터")
    filter_lightweight_grade: Optional[str] = Field(default=None, description="경량충격음 등급 필터")
    filter_heavyweight_grade: Optional[str] = Field(default=None, description="중량충격음 등급 필터")

class SystemStats(BaseModel):
    """시스템 통계 모델"""
    total_documents: int = Field(description="총 문서 수")
    total_chunks: int = Field(description="총 청크 수")
    companies: List[str] = Field(description="업체 목록")
    lightweight_impact_grades: List[str] = Field(description="경량충격음 등급 목록")
    heavyweight_impact_grades: List[str] = Field(description="중량충격음 등급 목록")
    collection_name: str = Field(description="컬렉션 이름")
    embedding_model: str = Field(description="임베딩 모델")
    status: str = Field(description="시스템 상태")