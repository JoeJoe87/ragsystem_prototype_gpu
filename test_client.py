# test_client.py - 바닥충격음 차단구조 RAG 시스템 테스트 클라이언트
import requests
import json
import time
from typing import Dict, Any

# 서버 설정
BASE_URL = "http://localhost:8000"
SESSION_ID = "test_session"

class FloorImpactTestClient:
    """바닥충격음 차단구조 RAG 시스템 테스트 클라이언트"""
    
    def __init__(self, base_url: str = BASE_URL):
        self.base_url = base_url
        self.session_id = SESSION_ID
    
    def test_health(self) -> bool:
        """헬스 체크 테스트"""
        try:
            response = requests.get(f"{self.base_url}/api/v1/health", timeout=10)
            result = response.json()
            print("🏥 헬스 체크:")
            print(f"   상태: {result.get('status')}")
            print(f"   서비스: {result.get('service')}")
            print(f"   데이터 로드: {result.get('data_loaded')}")
            print(f"   임베딩 모델: {result.get('embedding_model')}")
            print(f"   채팅 모델: {result.get('chat_model')}")
            return response.status_code == 200
        except Exception as e:
            print(f"❌ 헬스 체크 실패: {e}")
            return False
    
    def test_stats(self) -> bool:
        """통계 정보 테스트"""
        try:
            response = requests.get(f"{self.base_url}/api/v1/stats", timeout=10)
            result = response.json()
            print("📊 시스템 통계:")
            print(f"   총 문서 수: {result.get('total_documents')}")
            print(f"   총 청크 수: {result.get('total_chunks')}")
            print(f"   업체 수: {len(result.get('companies', []))}")
            print(f"   경량충격음 등급 종류: {len(result.get('lightweight_impact_grades', []))}")
            print(f"   중량충격음 등급 종류: {len(result.get('heavyweight_impact_grades', []))}")
            print(f"   상태: {result.get('status')}")
            return response.status_code == 200
        except Exception as e:
            print(f"❌ 통계 조회 실패: {e}")
            return False
    
    def test_companies(self) -> bool:
        """업체 목록 테스트"""
        try:
            response = requests.get(f"{self.base_url}/api/v1/companies", timeout=10)
            result = response.json()
            companies = result.get('companies', [])
            print(f"🏢 등록된 업체 목록 ({len(companies)}개):")
            for i, company in enumerate(companies[:5], 1):
                print(f"   {i}. {company}")
            if len(companies) > 5:
                print(f"   ... 외 {len(companies) - 5}개 업체")
            return response.status_code == 200
        except Exception as e:
            print(f"❌ 업체 목록 조회 실패: {e}")
            return False
    
    def test_grades(self) -> bool:
        """성능등급 목록 테스트"""
        try:
            response = requests.get(f"{self.base_url}/api/v1/grades", timeout=10)
            result = response.json()
            lightweight_grades = result.get('lightweight_impact_grades', [])
            heavyweight_grades = result.get('heavyweight_impact_grades', [])
            descriptions = result.get('grade_descriptions', {})
            
            print(f"🏆 성능등급 목록:")
            print(f"📈 경량충격음 등급 ({len(lightweight_grades)}개):")
            for grade in lightweight_grades:
                desc = descriptions.get('lightweight', {}).get(grade, '')
                print(f"   {grade}: {desc}")
            
            print(f"📊 중량충격음 등급 ({len(heavyweight_grades)}개):")
            for grade in heavyweight_grades:
                desc = descriptions.get('heavyweight', {}).get(grade, '')
                print(f"   {grade}: {desc}")
            
            explanation = result.get('explanation', {})
            if explanation:
                print(f"\n💡 설명:")
                print(f"   경량충격음: {explanation.get('lightweight_impact', '')}")
                print(f"   중량충격음: {explanation.get('heavyweight_impact', '')}")
                print(f"   등급 체계: {explanation.get('grade_system', '')}")
            
            return response.status_code == 200
        except Exception as e:
            print(f"❌ 성능등급 조회 실패: {e}")
            return False
    
    def test_search(self, query: str = "바닥충격음 차단", top_k: int = 3) -> bool:
        """검색 기능 테스트"""
        try:
            data = {
                "query": query,
                "top_k": top_k
            }
            response = requests.post(
                f"{self.base_url}/api/v1/search", 
                json=data, 
                timeout=30
            )
            result = response.json()
            
            print(f"🔍 검색 결과 ('{query}'):")
            results = result.get("results", [])
            print(f"   총 {len(results)}개 결과")
            
            for i, doc in enumerate(results, 1):
                print(f"   {i}. {doc.get('title', 'No Title')}")
                print(f"      업체: {doc.get('company', 'Unknown')}")
                print(f"      구조명: {doc.get('structure_name', 'Unknown')}")
                print(f"      경량충격음: {doc.get('lightweight_impact_grade', 'Unknown')}")
                print(f"      중량충격음: {doc.get('heavyweight_impact_grade', 'Unknown')}")
                print(f"      유사도: {doc.get('score', 0):.3f}")
                print(f"      내용 미리보기: {doc.get('content', '')[:100]}...")
                print()
            
            return response.status_code == 200
        except Exception as e:
            print(f"❌ 검색 실패: {e}")
            return False
    
    def test_chat(self, message: str) -> bool:
        """채팅 기능 테스트"""
        try:
            data = {
                "message": message,
                "session_id": self.session_id,
                "top_k": 5
            }
            response = requests.post(
                f"{self.base_url}/api/v1/chat", 
                json=data, 
                timeout=60
            )
            result = response.json()
            
            print(f"💬 채팅 테스트 ('{message}'):")
            print(f"AI: {result.get('response', 'No response')}")
            
            sources = result.get('sources', [])
            if sources:
                print(f"\n📚 참조 소스 ({len(sources)}개):")
                for i, source in enumerate(sources, 1):
                    print(f"   {i}. {source.get('title', 'No Title')}")
                    print(f"      업체: {source.get('company', 'Unknown')}")
                    print(f"      경량충격음: {source.get('lightweight_impact_grade', 'Unknown')}")
                    print(f"      중량충격음: {source.get('heavyweight_impact_grade', 'Unknown')}")
                    print(f"      유사도: {source.get('score', 0):.3f}")
            
            return response.status_code == 200
        except Exception as e:
            print(f"❌ 채팅 실패: {e}")
            return False
    
    def test_filtered_search(self, company: str = None, 
                           lightweight_grade: str = None, 
                           heavyweight_grade: str = None) -> bool:
        """필터링 검색 테스트"""
        try:
            data = {
                "query": "바닥충격음",
                "top_k": 3,
                "filter_company": company,
                "filter_lightweight_grade": lightweight_grade,
                "filter_heavyweight_grade": heavyweight_grade
            }
            
            # None 값 제거
            data = {k: v for k, v in data.items() if v is not None}
            
            response = requests.post(
                f"{self.base_url}/api/v1/search", 
                json=data, 
                timeout=30
            )
            result = response.json()
            
            filter_info = []
            if company:
                filter_info.append(f"업체={company}")
            if lightweight_grade:
                filter_info.append(f"경량충격음={lightweight_grade}")
            if heavyweight_grade:
                filter_info.append(f"중량충격음={heavyweight_grade}")
            
            filter_str = f" (필터: {', '.join(filter_info)})" if filter_info else ""
            
            print(f"🔍 필터링 검색{filter_str}:")
            results = result.get("results", [])
            
            if not results:
                print("   검색 결과가 없습니다.")
            else:
                for i, doc in enumerate(results, 1):
                    print(f"   {i}. {doc.get('company')} - {doc.get('structure_name')}")
                    print(f"      경량충격음: {doc.get('lightweight_impact_grade')}")
                    print(f"      중량충격음: {doc.get('heavyweight_impact_grade')}")
            
            return response.status_code == 200
        except Exception as e:
            print(f"❌ 필터링 검색 실패: {e}")
            return False
    
    def interactive_chat(self):
        """대화형 채팅 테스트"""
        print("\n🤖 바닥충격음 차단구조 AI 어시스턴트와 대화하기")
        print("💡 질문 예시:")
        print("   - '1등급 성능의 제품을 알려주세요'")
        print("   - '○○업체의 바닥충격음 차단구조는 어떤 것이 있나요?'")
        print("   - '△△ 구조의 시공 방법을 알려주세요'")
        print("종료하려면 'quit', 'exit', '종료'를 입력하세요.\n")
        
        while True:
            try:
                message = input("\n당신: ")
                if message.lower() in ['quit', 'exit', '종료', 'q']:
                    print("👋 대화를 종료합니다.")
                    break
                
                if not message.strip():
                    continue
                
                print("🤔 답변 생성 중...")
                start_time = time.time()
                
                data = {
                    "message": message,
                    "session_id": self.session_id,
                    "top_k": 5
                }
                
                response = requests.post(
                    f"{self.base_url}/api/v1/chat", 
                    json=data, 
                    timeout=60
                )
                
                end_time = time.time()
                
                if response.status_code == 200:
                    result = response.json()
                    print(f"\nAI: {result.get('response')}")
                    
                    sources = result.get('sources', [])
                    if sources:
                        print(f"\n📚 참조된 문서:")
                        for i, source in enumerate(sources, 1):
                            print(f"   {i}. {source.get('company')} - {source.get('structure_name')}")
                            print(f"      경량충격음: {source.get('lightweight_impact_grade')}")
                            print(f"      중량충격음: {source.get('heavyweight_impact_grade')}")
                    
                    print(f"\n⏱️ 응답 시간: {end_time - start_time:.2f}초")
                else:
                    print(f"❌ 오류 발생: {response.status_code}")
                    print(response.text)
                    
            except KeyboardInterrupt:
                print("\n👋 대화를 종료합니다.")
                break
            except Exception as e:
                print(f"❌ 오류: {e}")

def run_basic_tests():
    """기본 기능 테스트 실행"""
    print("🧪 바닥충격음 차단구조 RAG 시스템 테스트 시작\n")
    
    client = FloorImpactTestClient()
    
    # 1. 헬스 체크
    print("=" * 50)
    if not client.test_health():
        print("❌ 서버가 실행되지 않았습니다.")
        print("💡 다음 명령어로 서버를 먼저 실행하세요:")
        print("   python main.py")
        return False
    
    # 2. 통계 정보
    print("\n" + "=" * 50)
    client.test_stats()
    
    # 3. 업체 목록
    print("\n" + "=" * 50)
    client.test_companies()
    
    # 4. 성능등급 목록
    print("\n" + "=" * 50)
    client.test_grades()
    
    # 5. 기본 검색 테스트
    print("\n" + "=" * 50)
    test_queries = [
        "바닥충격음 차단구조",
        "1등급 성능",
        "시공 방법"
    ]
    
    for query in test_queries:
        client.test_search(query)
        print()
    
    # 6. 채팅 테스트
    print("=" * 50)
    test_messages = [
        "안녕하세요",
        "1등급 성능의 바닥충격음 차단구조를 알려주세요",
        "시공할 때 주의사항이 있나요?"
    ]
    
    for msg in test_messages:
        client.test_chat(msg)
        print()
    
    # 7. 필터링 검색 테스트
    print("=" * 50)
    print("🔍 필터링 검색 테스트:")
    
    # 먼저 업체 목록을 가져와서 테스트
    try:
        response = requests.get(f"{client.base_url}/api/v1/companies")
        if response.status_code == 200:
            companies = response.json().get('companies', [])
            if companies:
                # 첫 번째 업체로 필터링 테스트
                client.test_filtered_search(company=companies[0])
    except:
        pass
    
    # 성능등급 필터링 테스트
    client.test_filtered_search(lightweight_grade="1등급")
    client.test_filtered_search(heavyweight_grade="1등급")
    
    print("\n" + "=" * 50)
    print("✅ 기본 테스트 완료!")
    return True

def run_performance_tests():
    """성능 테스트 실행"""
    print("\n🚀 성능 테스트 시작")
    
    client = FloorImpactTestClient()
    
    # 연속 검색 테스트
    queries = [
        "바닥충격음",
        "차단구조",
        "성능등급",
        "시공방법",
        "인정서"
    ]
    
    total_time = 0
    success_count = 0
    
    for i, query in enumerate(queries, 1):
        try:
            start_time = time.time()
            
            data = {"query": query, "top_k": 3}
            response = requests.post(
                f"{client.base_url}/api/v1/search", 
                json=data, 
                timeout=30
            )
            
            end_time = time.time()
            response_time = end_time - start_time
            total_time += response_time
            
            if response.status_code == 200:
                success_count += 1
                result = response.json()
                result_count = len(result.get('results', []))
                print(f"   {i}. '{query}' - {response_time:.2f}초 ({result_count}개 결과)")
            else:
                print(f"   {i}. '{query}' - 실패 ({response.status_code})")
                
        except Exception as e:
            print(f"   {i}. '{query}' - 오류: {e}")
    
    if success_count > 0:
        avg_time = total_time / success_count
        print(f"\n📊 성능 테스트 결과:")
        print(f"   성공률: {success_count}/{len(queries)} ({success_count/len(queries)*100:.1f}%)")
        print(f"   평균 응답 시간: {avg_time:.2f}초")
        print(f"   총 시간: {total_time:.2f}초")

def show_menu():
    """메뉴 표시"""
    print("\n" + "=" * 60)
    print("🏢 바닥충격음 차단구조 RAG 시스템 테스트 메뉴")
    print("=" * 60)
    print("1. 기본 기능 테스트")
    print("2. 대화형 채팅 테스트")
    print("3. 성능 테스트")
    print("4. 종료")
    print("=" * 60)

if __name__ == "__main__":
    print("🏗️ 바닥충격음 차단구조 AI 어시스턴트 테스트 클라이언트")
    
    while True:
        show_menu()
        choice = input("\n선택하세요 (1-4): ").strip()
        
        if choice == "1":
            success = run_basic_tests()
            if not success:
                break
        elif choice == "2":
            client = FloorImpactTestClient()
            if client.test_health():
                client.interactive_chat()
            else:
                print("❌ 서버가 실행되지 않았습니다.")
        elif choice == "3":
            run_performance_tests()
        elif choice == "4":
            print("👋 테스트를 종료합니다.")
            break
        else:
            print("❌ 잘못된 선택입니다. 1-4 중에서 선택하세요.")
    
    print("\n✅ 테스트 완료!")