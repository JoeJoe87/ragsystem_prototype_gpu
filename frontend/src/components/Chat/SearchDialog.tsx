import React, { useState, useEffect, useRef } from 'react';
import { Search, X, FileText, Loader2, ExternalLink } from 'lucide-react';
import { SearchResult } from '../../services/types';
import { cn, debounce, formatScore } from '../../utils/helpers';
import apiService from '../../services/api';
import Button from '../Common/Button';
import LoadingSpinner from '../Common/LoadingSpinner';

interface SearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onResultSelect?: (result: SearchResult) => void;
  className?: string;
}

const SearchDialog: React.FC<SearchDialogProps> = ({
  isOpen,
  onClose,
  onResultSelect,
  className
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // 검색 함수 (디바운스 적용)
  const debouncedSearch = debounce(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await apiService.searchDocuments({
        query: searchQuery,
        top_k: 10
      });
      setResults(response.results || []);
    } catch (err: any) {
      setError(err?.detail || '검색 중 오류가 발생했습니다.');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, 300);

  // 검색어 변경 시 검색 실행
  useEffect(() => {
    debouncedSearch(query);
  }, [query, debouncedSearch]);

  // 다이얼로그 열릴 때 포커스
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // ESC 키로 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, -1));
      } else if (e.key === 'Enter' && selectedIndex >= 0) {
        e.preventDefault();
        handleResultSelect(results[selectedIndex]);
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, results, selectedIndex, onClose]);

  // 외부 클릭으로 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dialogRef.current && !dialogRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  const handleResultSelect = (result: SearchResult) => {
    if (onResultSelect) {
      onResultSelect(result);
    }
    onClose();
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center pt-16 z-50">
      <div
        ref={dialogRef}
        className={cn(
          "w-full max-w-2xl mx-4 bg-white dark:bg-gray-800 rounded-xl shadow-2xl",
          "border border-gray-200 dark:border-gray-700 overflow-hidden",
          className
        )}
      >
        {/* 헤더 */}
        <div className="flex items-center space-x-3 p-4 border-b border-gray-200 dark:border-gray-700">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            placeholder="문서에서 검색..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={handleClear}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* 내용 */}
        <div className="max-h-96 overflow-y-auto custom-scrollbar">
          {isLoading ? (
            <div className="p-8 text-center">
              <LoadingSpinner size="md" text="검색 중..." />
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <div className="text-red-500 dark:text-red-400 mb-2">
                ⚠️ {error}
              </div>
              <Button onClick={() => debouncedSearch(query)} size="sm">
                다시 시도
              </Button>
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center">
              {query ? (
                <>
                  <Search className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                    검색 결과가 없습니다
                  </h3>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    다른 키워드로 검색해보세요
                  </p>
                </>
              ) : (
                <>
                  <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                    문서 검색
                  </h3>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    검색어를 입력하여 관련 문서를 찾아보세요
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="py-2">
              {results.map((result, index) => (
                <SearchResultItem
                  key={index}
                  result={result}
                  index={index}
                  isSelected={index === selectedIndex}
                  onClick={() => handleResultSelect(result)}
                  onMouseEnter={() => setSelectedIndex(index)}
                />
              ))}
            </div>
          )}
        </div>

        {/* 푸터 */}
        {results.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-750">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>{results.length}개 결과</span>
              <div className="flex items-center space-x-4">
                <span>↑↓ 이동</span>
                <span>Enter 선택</span>
                <span>Esc 닫기</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// 검색 결과 아이템 컴포넌트
interface SearchResultItemProps {
  result: SearchResult;
  index: number;
  isSelected: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
}

const SearchResultItem: React.FC<SearchResultItemProps> = ({
  result,
  index,
  isSelected,
  onClick,
  onMouseEnter
}) => {
  const confidence = 1 - result.score;

  return (
    <div
      className={cn(
        "px-4 py-3 cursor-pointer transition-colors",
        isSelected
          ? "bg-primary-50 dark:bg-primary-900/20"
          : "hover:bg-gray-50 dark:hover:bg-gray-700"
      )}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          {/* 제목 */}
          <div className="flex items-center space-x-2 mb-1">
            <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {result.title || '제목 없음'}
            </h4>
          </div>

          {/* 내용 미리보기 */}
          <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
            {result.content?.slice(0, 120)}...
          </p>

          {/* 메타데이터 */}
          <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
            {result.chapter && (
              <span>📁 {result.chapter}</span>
            )}
            {result.pages && (
              <span>📄 {result.pages}페이지</span>
            )}
          </div>
        </div>

        {/* 신뢰도 점수 */}
        <div className="flex flex-col items-end space-y-1 ml-4">
          <div className={cn(
            "px-2 py-1 rounded-full text-xs font-medium",
            confidence >= 0.8 ? "bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300" :
            confidence >= 0.6 ? "bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300" :
            confidence >= 0.4 ? "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300" :
            "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
          )}>
            {formatScore(result.score)}
          </div>
          
          <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-colors">
            <ExternalLink className="w-3 h-3 text-gray-400" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchDialog;