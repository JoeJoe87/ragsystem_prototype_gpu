# backend/chat_service.py
from langchain_openai import ChatOpenAI
from langchain.schema import HumanMessage, SystemMessage
from typing import Dict, Any, List, Optional
import logging
from .config import settings
from .rag_service import FloorImpactRAGService
from .models import ChatResponse, SearchResult, ChatMessage

logger = logging.getLogger(__name__)

class FloorImpactChatService:
    """바닥충격음 차단구조 전용 채팅 서비스"""
    
    def __init__(self, rag_service: FloorImpactRAGService):
        self.rag_service = rag_service
        self.llm = ChatOpenAI(
            openai_api_key=settings.OPENAI_API_KEY,
            model_name=settings.CHAT_MODEL,
            max_tokens=settings.MAX_TOKENS,
            temperature=settings.TEMPERATURE
        )
        
        # 세션 관리 (실제 운영시에는 Redis 등 사용)
        self.chat_history: Dict[str, List[ChatMessage]] = {}
        
        # 바닥충격음 차단구조 전용 시스템 프롬프트
        self.system_prompt = """당신은 바닥충격음 차단구조 전문가 AI 어시스턴트입니다.

전문 분야:
- 바닥충격음 차단구조 설계 및 시공
- 경량충격음과 중량충격음 성능등급 평가 및 해석
- 인정서 및 기술 문서 분석
- 건축법규 및 기준 준수사항

응답 원칙:
1. 제공된 문서 내용만을 기반으로 정확한 답변 제공
2. 경량충격음과 중량충격음을 명확히 구분하여 설명
3. 업체명, 구조명, 인정번호 등 구체적 정보 제공
4. 기술적 내용을 이해하기 쉽게 설명
5. 불확실한 내용은 "제공된 문서에서 해당 정보를 찾을 수 없습니다"로 답변
6. 안전과 관련된 중요 사항은 반드시 강조

성능등급 해석:
- 경량충격음: 아이들의 뛰는 소리, 의자 끄는 소리 등 가벼운 충격음
- 중량충격음: 성인의 발걸음, 무거운 물건 떨어뜨리는 소리 등 무거운 충격음
- 각 성능등급의 숫자는 낮을수록 우수한 성능을 나타냄.
- 등급별 성능: 1등급(최우수) > 2등급(우수) > 3등급(양호) > 4등급(보통) > 5등급(기본)

항상 친절하고 전문적인 톤으로 답변하며, 건축주와 시공업체 모두 이해할 수 있도록 설명하세요."""
    
    async def chat(self, message: str, session_id: str = "default", 
                   top_k: int = 5, filter_company: Optional[str] = None,
                   filter_lightweight_grade: Optional[str] = None,
                   filter_heavyweight_grade: Optional[str] = None) -> ChatResponse:
        """바닥충격음 차단구조 전용 채팅"""
        try:
            logger.info(f"💬 채팅 요청: {message[:50]}...")
            
            # 1. 관련 문서 검색
            search_results = await self.rag_service.search(
                query=message, 
                top_k=top_k,
                filter_company=filter_company,
                filter_lightweight_grade=filter_lightweight_grade,
                filter_heavyweight_grade=filter_heavyweight_grade
            )
            
            if not search_results:
                return ChatResponse(
                    response=self._get_no_results_response(message),
                    sources=[],
                    session_id=session_id
                )
            
            # 2. 컨텍스트 구성
            context = self._build_context(search_results)
            
            # 3. 채팅 히스토리 고려한 프롬프트 생성
            prompt = self._build_prompt(message, context, session_id)
            
            # 4. LLM 응답 생성
            response = self._generate_response(prompt)
            
            # 5. 채팅 히스토리 업데이트
            self._update_chat_history(session_id, message, response)
            
            # 6. 응답 구성
            return ChatResponse(
                response=response,
                sources=search_results[:3],  # 상위 3개 소스만 반환
                session_id=session_id
            )
            
        except Exception as e:
            logger.error(f"❌ 채팅 오류: {e}")
            return ChatResponse(
                response="죄송합니다. 시스템 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
                sources=[],
                session_id=session_id
            )
    
    def _get_no_results_response(self, message: str) -> str:
        """검색 결과가 없을 때의 응답"""
        if any(keyword in message.lower() for keyword in ['안녕', '도움', '도와', '설명']):
            return """안녕하세요! 바닥충격음 차단구조 전문 AI 어시스턴트입니다.

다음과 같은 질문을 도와드릴 수 있습니다:
- 특정 업체의 바닥충격음 차단구조 정보
- 경량충격음/중량충격음 등급별 제품 비교
- 구조명이나 인정번호로 제품 검색
- 시공 방법 및 주의사항

구체적인 질문을 해주시면 더 정확한 답변을 드릴 수 있습니다."""
        
        return """죄송합니다. 요청하신 내용과 관련된 바닥충격음 차단구조 정보를 찾을 수 없습니다.

다음과 같이 질문해보세요:
- "○○업체의 바닥충격음 차단구조는 어떤 것이 있나요?"
- "경량충격음 1등급 성능의 제품을 알려주세요"
- "중량충격음 등급이 우수한 제품을 추천해주세요"
- "△△ 구조의 시공 방법을 알려주세요"
- "인정번호 ××로 제품 정보를 찾아주세요" """
    
    def _build_context(self, search_results: List[SearchResult]) -> str:
        """검색 결과로 컨텍스트 구성"""
        if not search_results:
            return "관련 문서를 찾을 수 없습니다."
        
        context_parts = []
        for i, result in enumerate(search_results, 1):
            try:
                # 핵심 정보 추출
                company = result.company or "업체 정보 없음"
                structure = result.structure_name or "구조명 정보 없음"
                lightweight_grade = result.lightweight_impact_grade or "경량충격음 등급 정보 없음"
                heavyweight_grade = result.heavyweight_impact_grade or "중량충격음 등급 정보 없음"
                recognition = result.recognition_number or "인정번호 정보 없음"
                
                context_parts.append(
                    f"[문서 {i}] {result.title}\n"
                    f"업체: {company}\n"
                    f"구조명: {structure}\n"
                    f"경량충격음 등급: {lightweight_grade}\n"
                    f"중량충격음 등급: {heavyweight_grade}\n"
                    f"인정번호: {recognition}\n"
                    f"내용: {result.content[:600]}...\n"
                    f"유사도: {result.score:.3f}\n"
                )
                
            except Exception as e:
                logger.warning(f"⚠️ 컨텍스트 구성 오류 (문서 {i}): {e}")
                context_parts.append(f"[문서 {i}] 정보 읽기 오류\n")
        
        return "\n".join(context_parts)
    
    def _build_prompt(self, user_message: str, context: str, session_id: str) -> List:
        """프롬프트 구성 (채팅 히스토리 포함)"""
        # 최근 대화 히스토리 가져오기 (최대 4개 메시지)
        recent_history = self._get_recent_history(session_id, max_messages=4)
        
        # 히스토리가 있으면 포함
        history_context = ""
        if recent_history:
            history_parts = []
            for msg in recent_history:
                history_parts.append(f"{msg.role}: {msg.content}")
            history_context = f"\n\n이전 대화:\n{chr(10).join(history_parts[-4:])}"
        
        system_content = f"""{self.system_prompt}

현재 검색된 관련 문서:
{context}{history_context}

답변 가이드라인:
1. 검색된 문서 내용을 기반으로 정확하고 구체적인 답변 제공
2. 바닥충격음 차단구조의 기술적 특성을 상세히 설명
3. 경량충격음과 중량충격음 등급을 반드시 구분하여 설명
4. 업체명, 구조명, 인정번호 등 식별 정보를 명확히 제시
5. 시공상 주의사항이나 제한사항이 있다면 반드시 언급
6. 이전 대화 맥락을 고려하여 연속성 있는 답변 제공
7. 불확실한 정보는 추측하지 말고 "문서에서 확인할 수 없습니다"라고 명시

성능등급 설명 시 주의사항:
- 경량충격음과 중량충격음은 서로 다른 측정 기준임을 명시
- 각 등급별로 1등급이 가장 우수하고 5등급이 기본 수준임을 설명
- 실제 소음 차단 효과는 두 등급을 종합적으로 고려해야 함을 안내
- 경량충격음: 아이들 뛰는 소리, 의자 끄는 소리 등
- 중량충격음: 성인 발걸음, 무거운 물건 떨어지는 소리 등"""

        return [
            SystemMessage(content=system_content),
            HumanMessage(content=user_message)
        ]
    
    def _generate_response(self, messages: List) -> str:
        """LLM 응답 생성"""
        try:
            response = self.llm.invoke(messages)
            return response.content.strip()
        except Exception as e:
            logger.error(f"❌ LLM 응답 생성 오류: {e}")
            return "죄송합니다. 응답 생성 중 오류가 발생했습니다. OpenAI API 연결을 확인해주세요."
    
    def _update_chat_history(self, session_id: str, user_message: str, ai_response: str):
        """채팅 히스토리 업데이트"""
        if session_id not in self.chat_history:
            self.chat_history[session_id] = []
        
        # 새 메시지 추가
        self.chat_history[session_id].extend([
            ChatMessage(role="user", content=user_message),
            ChatMessage(role="assistant", content=ai_response)
        ])
        
        # 최근 20개 메시지만 유지 (메모리 관리)
        if len(self.chat_history[session_id]) > 20:
            self.chat_history[session_id] = self.chat_history[session_id][-20:]
    
    def _get_recent_history(self, session_id: str, max_messages: int = 4) -> List[ChatMessage]:
        """최근 채팅 히스토리 조회"""
        if session_id not in self.chat_history:
            return []
        
        messages = self.chat_history[session_id]
        return messages[-max_messages:] if len(messages) > max_messages else messages
    
    def get_session_history(self, session_id: str) -> List[ChatMessage]:
        """세션 히스토리 전체 조회"""
        return self.chat_history.get(session_id, [])
    
    def clear_session_history(self, session_id: str) -> bool:
        """세션 히스토리 삭제"""
        if session_id in self.chat_history:
            del self.chat_history[session_id]
            return True
        return False

# 하위 호환성을 위한 별칭
ChatService = FloorImpactChatService