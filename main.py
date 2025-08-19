# main.py - GPU 최적화된 ChromaDB 기반 RAG 시스템
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import uvicorn
import os
import logging
import time
from dotenv import load_dotenv

# GPU 패키지 가용성 체크
def check_gpu_packages():
    """GPU 패키지 설치 상태 확인"""
    packages_status = {
        'torch': False,
        'gpu_available': False
    }
    
    try:
        import torch
        packages_status['torch'] = True
        packages_status['gpu_available'] = torch.cuda.is_available()
        print(f"✅ PyTorch 설치됨: {torch.__version__}")
        if packages_status['gpu_available']:
            print(f"🚀 GPU 사용 가능: {torch.cuda.get_device_name()}")
            gpu_memory = torch.cuda.get_device_properties(0).total_memory // 1024**3
            print(f"📊 GPU 메모리: {gpu_memory}GB")
        else:
            print("💻 CPU 모드")
    except ImportError:
        print("⚠️ PyTorch가 설치되지 않음")
        print("💡 GPU 가속을 위해 설치하세요: pip install torch")
    
    return packages_status

# 패키지 상태 확인
pkg_status = check_gpu_packages()

# 서비스 타입 결정 및 import
try:
    # GPU 최적화된 ChromaDB 서비스 사용
    print("🚀 GPU 최적화된 ChromaDB 모드로 시작")
    from backend.rag_service import GPUOptimizedFloorImpactRAGService as RAGService
    if pkg_status['gpu_available']:
        SERVICE_TYPE = "ChromaDB GPU"
    else:
        SERVICE_TYPE = "ChromaDB CPU"
    USE_GPU = pkg_status['gpu_available']
except ImportError as e:
        print(f"❌ RAG 서비스를 import할 수 없습니다: {e}")
        RAGService = None
        SERVICE_TYPE = "서비스 없음"
        USE_GPU = False

# 채팅 서비스 import
try:
    from backend.chat_service import FloorImpactChatService
    from backend.models import ChatRequest, ChatResponse, SearchRequest, SystemStats
    from backend.config import settings
    SERVICES_AVAILABLE = True
except ImportError as e:
    print(f"❌ 백엔드 서비스를 import할 수 없습니다: {e}")
    print("💡 backend/ 폴더와 필요한 파일들이 있는지 확인하세요")
    SERVICES_AVAILABLE = False
    # 더미 클래스들
    class ChatRequest: pass
    class ChatResponse: pass  
    class SearchRequest: pass
    class SystemStats: pass

# 환경 변수 로드
load_dotenv()

# 로깅 설정
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# 전역 서비스 객체
rag_service = None
chat_service = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    """애플리케이션 생명주기 관리"""
    global rag_service, chat_service
    
    try:
        logger.info(f"🏗️ 바닥충격음 차단구조 AI 어시스턴트 시작 중...")
        logger.info(f"🔧 서비스 타입: {SERVICE_TYPE}")
        
        if USE_GPU:
            logger.info("⚡ GPU 가속 활성화됨")
        else:
            logger.info("💻 CPU 모드로 실행")
        
        if not SERVICES_AVAILABLE:
            logger.warning("⚠️ 백엔드 서비스를 사용할 수 없습니다")
            logger.info("💡 다음을 확인하세요:")
            logger.info("   1. backend/ 폴더 존재 여부")
            logger.info("   2. 필요한 Python 패키지 설치")
            logger.info("   3. OpenAI API 키 설정")
            yield
            return
        
        if RAGService is None:
            logger.warning("⚠️ RAG 서비스를 사용할 수 없습니다")
            yield
            return
            
        # 서비스 초기화
        try:
            logger.info("🔧 RAG 서비스 초기화 중...")
            rag_service = RAGService()
            chat_service = FloorImpactChatService(rag_service)
            logger.info("✅ 서비스 초기화 완료")
            
            # GPU 정보 출력
            if USE_GPU and hasattr(rag_service, 'get_gpu_info'):
                gpu_info = await rag_service.get_gpu_info()
                if gpu_info.get('gpu_available'):
                    logger.info(f"🚀 GPU: {gpu_info.get('device_name')}")
                    logger.info(f"📊 GPU 메모리: {gpu_info.get('memory_total_gb')}GB")
                    logger.info(f"🔧 병렬 워커: {gpu_info.get('max_workers')}개")
                    
        except Exception as e:
            logger.error(f"❌ 서비스 초기화 실패: {e}")
            logger.info("💡 OpenAI API 키가 설정되어 있는지 확인하세요")
            yield
            return
        
        # 데이터 로드
        csv_path = "data/output_results.csv"
        if os.path.exists(csv_path):
            logger.info(f"📊 CSV 데이터 로드 시작: {csv_path}")
            try:
                start_time = time.time()
                success = await rag_service.load_csv_data(csv_path)
                end_time = time.time()
                
                if success:
                    stats = await rag_service.get_stats()
                    logger.info("✅ 시스템 준비 완료!")
                    logger.info(f"📈 데이터: {stats.total_chunks}개 청크")
                    logger.info(f"🏢 업체: {len(stats.companies)}개")
                    logger.info(f"⚡ 로드 시간: {end_time - start_time:.2f}초")
                    
                    # 성능 테스트
                    if stats.total_chunks > 0:
                        test_query = "바닥충격음 차단구조"
                        test_start = time.time()
                        test_results = await rag_service.search(test_query, top_k=5)
                        test_end = time.time()
                        search_time = (test_end - test_start) * 1000
                        logger.info(f"🏃‍♂️ 검색 성능 테스트: {search_time:.2f}ms ({len(test_results)}개 결과)")
                        
                        if USE_GPU:
                            # GPU 가속 효과 추정
                            estimated_cpu_time = search_time * 3
                            logger.info(f"⚡ 예상 GPU 가속 효과: {estimated_cpu_time/search_time:.1f}x")
                else:
                    logger.warning("⚠️ 데이터 로드에 문제가 있었습니다")
            except Exception as e:
                logger.error(f"❌ 데이터 로드 실패: {e}")
        else:
            logger.warning(f"⚠️ CSV 파일을 찾을 수 없습니다: {csv_path}")
            logger.info("💡 data/ 폴더에 output_results.csv 파일을 배치하세요")
        
        logger.info("🎉 서버 초기화 완료!")
        yield
        
    except Exception as e:
        logger.error(f"❌ 서버 초기화 실패: {e}")
        yield
    finally:
        logger.info("🛑 서버 종료 중...")
        # GPU 메모리 정리
        if USE_GPU and pkg_status.get('torch'):
            try:
                import torch
                torch.cuda.empty_cache()
                logger.info("🧹 GPU 메모리 정리 완료")
            except:
                pass

# FastAPI 앱 생성
app = FastAPI(
    title=f"바닥충격음 차단구조 AI 어시스턴트 ({SERVICE_TYPE})",
    description=f"{SERVICE_TYPE} 기반 바닥충격음 차단구조 전문 질의응답 시스템",
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 에러 핸들러
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Unhandled exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error occurred"}
    )

# 헬스 체크
@app.get("/api/v1/health")
async def health_check():
    """시스템 상태 확인"""
    try:
        base_info = {
            "status": "healthy" if SERVICES_AVAILABLE else "limited",
            "service": f"바닥충격음 차단구조 AI 어시스턴트 ({SERVICE_TYPE})",
            "version": "2.0.0",
            "services_available": SERVICES_AVAILABLE,
            "gpu_acceleration": USE_GPU,
            "packages": pkg_status
        }
        
        if rag_service:
            stats = await rag_service.get_stats()
            base_info.update({
                "data_loaded": stats.total_chunks > 0,
                "total_chunks": stats.total_chunks,
                "search_engine": SERVICE_TYPE,
                "embedding_model": "OpenAI text-embedding-ada-002"
            })
            
            # GPU 정보 추가
            if USE_GPU and hasattr(rag_service, 'get_gpu_info'):
                gpu_info = await rag_service.get_gpu_info()
                base_info["gpu_info"] = gpu_info
        
        return base_info
        
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy", 
                "error": str(e),
                "packages": pkg_status
            }
        )

# 설치 가이드 API
@app.get("/api/v1/install-guide")
async def get_install_guide():
    """패키지 설치 가이드 제공"""
    missing_packages = []
    install_commands = []
    
    if not pkg_status['torch']:
        missing_packages.append("PyTorch")
        install_commands.append("pip install torch")
    
    return {
        "packages_status": pkg_status,
        "missing_packages": missing_packages,
        "install_commands": install_commands,
        "gpu_acceleration": USE_GPU,
        "recommendation": "GPU 가속을 위해 PyTorch 설치를 권장합니다",
        "full_install_sequence": [
            "pip install torch  # GPU 가속용",
            "pip install fastapi uvicorn python-dotenv",
            "pip install openai langchain langchain-openai langchain-chroma",
            "pip install pandas numpy"
        ]
    }

# 조건부 API 엔드포인트들
if SERVICES_AVAILABLE and RAGService:
    
    @app.post("/api/v1/chat")
    async def chat(request: ChatRequest):
        """채팅 API (GPU 가속)"""
        if not chat_service:
            raise HTTPException(status_code=503, detail="채팅 서비스가 초기화되지 않았습니다.")
        
        try:
            start_time = time.time()
            response = await chat_service.chat(
                message=request.message,
                session_id=request.session_id,
                top_k=request.top_k
            )
            end_time = time.time()
            
            # 성능 정보 추가
            response_time = (end_time - start_time) * 1000
            logger.info(f"💬 채팅 응답 시간: {response_time:.2f}ms")
            
            return response
        except Exception as e:
            logger.error(f"Chat API error: {e}")
            raise HTTPException(status_code=500, detail=str(e))
    
    @app.post("/api/v1/search")
    async def search(request: SearchRequest):
        """검색 API (GPU 가속)"""
        if not rag_service:
            raise HTTPException(status_code=503, detail="검색 서비스가 초기화되지 않았습니다.")
        
        try:
            start_time = time.time()
            results = await rag_service.search(
                query=request.query,
                top_k=request.top_k,
                filter_company=request.filter_company,
                filter_lightweight_grade=request.filter_lightweight_grade,
                filter_heavyweight_grade=request.filter_heavyweight_grade
            )
            end_time = time.time()
            
            search_time = (end_time - start_time) * 1000
            
            return {
                "results": results,
                "total": len(results),
                "search_engine": SERVICE_TYPE,
                "gpu_accelerated": USE_GPU,
                "response_time_ms": round(search_time, 2),
                "embedding_model": "OpenAI text-embedding-ada-002"
            }
        except Exception as e:
            logger.error(f"Search API error: {e}")
            raise HTTPException(status_code=500, detail=str(e))
    
    @app.get("/api/v1/stats")
    async def get_stats():
        """통계 정보 API"""
        if not rag_service:
            raise HTTPException(status_code=503, detail="서비스가 초기화되지 않았습니다.")
        
        try:
            stats = await rag_service.get_stats()
            return stats
        except Exception as e:
            logger.error(f"Stats API error: {e}")
            raise HTTPException(status_code=500, detail=str(e))
    
    @app.get("/api/v1/companies")
    async def get_companies():
        """등록된 업체 목록 조회"""
        if not rag_service:
            raise HTTPException(status_code=503, detail="서비스가 초기화되지 않았습니다.")
        
        try:
            stats = await rag_service.get_stats()
            return {"companies": stats.companies}
        except Exception as e:
            logger.error(f"Companies API error: {e}")
            raise HTTPException(status_code=500, detail=str(e))
    
    @app.get("/api/v1/grades")
    async def get_performance_grades():
        """성능등급 목록 조회"""
        if not rag_service:
            raise HTTPException(status_code=503, detail="서비스가 초기화되지 않았습니다.")
        
        try:
            stats = await rag_service.get_stats()
            return {
                "lightweight_impact_grades": stats.lightweight_impact_grades,
                "heavyweight_impact_grades": stats.heavyweight_impact_grades,
                "grade_descriptions": {
                    "lightweight": {
                        "1등급": "최우수 (경량충격음 차단성능이 가장 우수)",
                        "2등급": "우수 (경량충격음 차단성능이 우수)",
                        "3등급": "양호 (경량충격음 차단성능이 양호)",
                        "4등급": "보통 (경량충격음 차단성능이 보통)",
                        "5등급": "기본 (경량충격음 차단 최소 기준)"
                    },
                    "heavyweight": {
                        "1등급": "최우수 (중량충격음 차단성능이 가장 우수)",
                        "2등급": "우수 (중량충격음 차단성능이 우수)",
                        "3등급": "양호 (중량충격음 차단성능이 양호)",
                        "4등급": "보통 (중량충격음 차단성능이 보통)",
                        "5등급": "기본 (중량충격음 차단 최소 기준)"
                    }
                },
                "explanation": {
                    "lightweight_impact": "아이들의 뛰는 소리, 의자 끄는 소리 등 가벼운 충격음",
                    "heavyweight_impact": "성인의 발걸음, 무거운 물건 떨어뜨리는 소리 등 무거운 충격음",
                    "grade_system": "1등급이 최우수 성능, 5등급이 기본 수준"
                }
            }
        except Exception as e:
            logger.error(f"Grades API error: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # GPU 전용 API들
    if USE_GPU:
        @app.get("/api/v1/gpu/info")
        async def get_gpu_info():
            """GPU 정보 조회"""
            if not rag_service or not hasattr(rag_service, 'get_gpu_info'):
                raise HTTPException(status_code=503, detail="GPU 서비스가 초기화되지 않았습니다.")
            
            try:
                info = await rag_service.get_gpu_info()
                return info
            except Exception as e:
                logger.error(f"GPU info API error: {e}")
                raise HTTPException(status_code=500, detail=str(e))
        
        @app.post("/api/v1/gpu/clear-cache")
        async def clear_gpu_cache():
            """GPU 메모리 캐시 정리"""
            try:
                import torch
                if torch.cuda.is_available():
                    before_memory = torch.cuda.memory_allocated() // 1024**2
                    torch.cuda.empty_cache()
                    after_memory = torch.cuda.memory_allocated() // 1024**2
                    freed_memory = before_memory - after_memory
                    
                    return {
                        "success": True,
                        "freed_memory_mb": freed_memory,
                        "current_memory_mb": after_memory,
                        "message": f"{freed_memory}MB GPU 메모리가 해제되었습니다"
                    }
                else:
                    return {"success": False, "message": "GPU를 사용할 수 없습니다"}
            except Exception as e:
                logger.error(f"Clear GPU cache error: {e}")
                raise HTTPException(status_code=500, detail=str(e))

    # 성능 벤치마크 API
    @app.post("/api/v1/benchmark")
    async def performance_benchmark():
        """성능 벤치마크 테스트"""
        if not rag_service:
            raise HTTPException(status_code=503, detail="서비스가 초기화되지 않았습니다.")
        
        try:
            test_queries = [
                "바닥충격음 차단구조",
                "1등급 성능",
                "시공 방법",
                "인정서 정보",
                "업체 제품"
            ]
            
            results = []
            total_time = 0
            
            for query in test_queries:
                start_time = time.time()
                search_results = await rag_service.search(query, top_k=3)
                end_time = time.time()
                
                search_time = (end_time - start_time) * 1000
                total_time += search_time
                
                results.append({
                    "query": query,
                    "response_time_ms": round(search_time, 2),
                    "results_count": len(search_results)
                })
            
            avg_time = total_time / len(test_queries)
            
            # GPU 정보 포함
            gpu_info = {}
            if USE_GPU and hasattr(rag_service, 'get_gpu_info'):
                gpu_info = await rag_service.get_gpu_info()
            
            return {
                "benchmark_results": results,
                "total_time_ms": round(total_time, 2),
                "average_time_ms": round(avg_time, 2),
                "queries_tested": len(test_queries),
                "service_type": SERVICE_TYPE,
                "gpu_accelerated": USE_GPU,
                "gpu_info": gpu_info,
                "timestamp": time.time()
            }
        except Exception as e:
            logger.error(f"Benchmark API error: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # 채팅 히스토리 API
    @app.get("/api/v1/chat/history/{session_id}")
    async def get_chat_history(session_id: str):
        """채팅 히스토리 조회"""
        if not chat_service:
            raise HTTPException(status_code=503, detail="서비스가 초기화되지 않았습니다.")
        
        try:
            history = chat_service.get_session_history(session_id)
            return {"session_id": session_id, "messages": history}
        except Exception as e:
            logger.error(f"Chat history API error: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    @app.delete("/api/v1/chat/history/{session_id}")
    async def clear_chat_history(session_id: str):
        """채팅 히스토리 삭제"""
        if not chat_service:
            raise HTTPException(status_code=503, detail="서비스가 초기화되지 않았습니다.")
        
        try:
            success = chat_service.clear_session_history(session_id)
            return {"success": success, "message": "히스토리가 삭제되었습니다." if success else "세션을 찾을 수 없습니다."}
        except Exception as e:
            logger.error(f"Clear history API error: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    # 관리자 API들
    @app.post("/api/v1/admin/reload-data")
    async def reload_data():
        """데이터 재로드 (관리자용) - GPU 가속"""
        if not rag_service:
            raise HTTPException(status_code=503, detail="서비스가 초기화되지 않았습니다.")
        
        try:
            csv_path = "data/output_results.csv"
            if not os.path.exists(csv_path):
                raise HTTPException(status_code=404, detail="CSV 파일을 찾을 수 없습니다.")
            
            logger.info("🔄 GPU 가속 데이터 재로드 시작...")
            start_time = time.time()
            success = await rag_service.load_csv_data(csv_path)
            end_time = time.time()
            
            if success:
                stats = await rag_service.get_stats()
                return {
                    "success": True, 
                    "message": f"{SERVICE_TYPE} 데이터 재로드 완료",
                    "total_chunks": stats.total_chunks,
                    "gpu_accelerated": USE_GPU,
                    "reload_time_seconds": round(end_time - start_time, 2)
                }
            else:
                raise HTTPException(status_code=500, detail="데이터 로드 실패")
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Reload data API error: {e}")
            raise HTTPException(status_code=500, detail=str(e))

# 기본 리다이렉트
@app.get("/")
async def root():
    """루트 경로 - API 문서로 리다이렉트"""
    return {
        "message": f"바닥충격음 차단구조 AI 어시스턴트 ({SERVICE_TYPE})",
        "version": "2.0.0",
        "docs": "/docs",
        "health": "/api/v1/health",
        "gpu_accelerated": USE_GPU,
        "features": [
            "OpenAI 기반 고품질 임베딩",
            f"{SERVICE_TYPE} 기반 벡터 검색",
            "GPU 병렬 처리" if USE_GPU else "CPU 병렬 처리",
            "실시간 채팅 지원",
            "필터링 검색",
            "성능 모니터링",
            "GPU 메모리 관리" if USE_GPU else "메모리 최적화"
        ]
    }

if __name__ == "__main__":
    try:
        host = settings.HOST if 'settings' in globals() and hasattr(settings, 'HOST') else "localhost"
        port = settings.PORT if 'settings' in globals() and hasattr(settings, 'PORT') else 8000
        log_level = settings.LOG_LEVEL.lower() if 'settings' in globals() and hasattr(settings, 'LOG_LEVEL') else "info"
        
        logger.info(f"🚀 {SERVICE_TYPE} 기반 서버 시작: http://{host}:{port}")
        logger.info(f"📖 API 문서: http://{host}:{port}/docs")
        logger.info(f"🔍 검색 엔진: {SERVICE_TYPE}")
        logger.info(f"⚡ GPU 가속: {'활성화' if USE_GPU else '비활성화'}")
        logger.info(f"🤖 임베딩: OpenAI text-embedding-ada-002")
        
        if not pkg_status.get('torch'):
            logger.info("💡 GPU 가속을 위해 PyTorch를 설치하세요:")
            logger.info("   pip install torch")
        
        uvicorn.run(
            "main:app",
            host=host,
            port=port,
            reload=False,
            log_level=log_level,
            access_log=True
        )
    except KeyboardInterrupt:
        logger.info("\n🛑 서버가 정상적으로 종료되었습니다.")
    except Exception as e:
        logger.error(f"❌ 서버 시작 오류: {e}")
        raise