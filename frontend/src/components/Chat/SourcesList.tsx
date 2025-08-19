import React, { useState } from 'react';
import { FileText, Award, ChevronDown, ChevronUp, ExternalLink, BookOpen, FileSearch } from 'lucide-react';
import { Source } from '../../services/types';
import { formatScore, cn } from '../../utils/helpers';

interface SourcesListProps {
  sources: Source[];
  maxSources?: number;
  showExpanded?: boolean;
  variant?: 'compact' | 'detailed' | 'card';
}

const SourcesList: React.FC<SourcesListProps> = ({ 
  sources, 
  maxSources = 5,
  showExpanded = false,
  variant = 'detailed'
}) => {
  const [isExpanded, setIsExpanded] = useState(showExpanded);
  const [selectedSource, setSelectedSource] = useState<number | null>(null);

  if (!sources || sources.length === 0) {
    return null;
  }

  const displaySources = isExpanded ? sources : sources.slice(0, maxSources);
  const hasMore = sources.length > maxSources;

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const handleSourceClick = (index: number) => {
    setSelectedSource(selectedSource === index ? null : index);
  };

  // 변형별 렌더링
  if (variant === 'compact') {
    return <CompactSourcesList sources={displaySources} />;
  }

  if (variant === 'card') {
    return <CardSourcesList sources={displaySources} onSourceClick={handleSourceClick} selectedSource={selectedSource} />;
  }

  return (
    <div className="space-y-3">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center space-x-2">
          <FileText className="w-4 h-4" />
          <span>참조 문서</span>
          <span className="bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded-full text-xs">
            {sources.length}
          </span>
        </h4>
        
        {hasMore && (
          <button
            onClick={toggleExpanded}
            className="flex items-center space-x-1 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
          >
            <span>{isExpanded ? '접기' : '더보기'}</span>
            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        )}
      </div>
      
      {/* 신뢰도 요약 */}
      <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
        <div className="flex items-center space-x-1">
          <Award className="w-3 h-3" />
          <span>평균 신뢰도: {Math.round((sources.reduce((sum, s) => sum + (1 - s.score), 0) / sources.length) * 100)}%</span>
        </div>
        <div className="flex items-center space-x-1">
          <BookOpen className="w-3 h-3" />
          <span>{new Set(sources.map(s => s.title)).size}개 문서</span>
        </div>
      </div>
      
      {/* 소스 목록 */}
      <div className="space-y-2">
        {displaySources.map((source, index) => (
          <DetailedSourceItem 
            key={index} 
            source={source} 
            index={index + 1}
            isSelected={selectedSource === index}
            onClick={() => handleSourceClick(index)}
          />
        ))}
      </div>
      
      {!isExpanded && hasMore && (
        <p className="text-xs text-gray-500 dark:text-gray-400 italic text-center">
          + {sources.length - maxSources}개 추가 문서가 있습니다
        </p>
      )}
    </div>
  );
};

// 상세 소스 아이템
interface DetailedSourceItemProps {
  source: Source;
  index: number;
  isSelected?: boolean;
  onClick?: () => void;
}

const DetailedSourceItem: React.FC<DetailedSourceItemProps> = ({ 
  source, 
  index, 
  isSelected = false,
  onClick 
}) => {
  const confidence = 1 - source.score;
  
  const getConfidenceLevel = (confidence: number) => {
    if (confidence >= 0.8) return { label: '매우 높음', color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20' };
    if (confidence >= 0.6) return { label: '높음', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' };
    if (confidence >= 0.4) return { label: '보통', color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-50 dark:bg-yellow-900/20' };
    return { label: '낮음', color: 'text-gray-600 dark:text-gray-400', bg: 'bg-gray-50 dark:bg-gray-800' };
  };

  const confidenceInfo = getConfidenceLevel(confidence);

  return (
    <div 
      className={cn(
        "border rounded-lg p-4 transition-all duration-200 cursor-pointer",
        isSelected 
          ? "border-primary-300 dark:border-primary-600 bg-primary-50 dark:bg-primary-900/20 shadow-md" 
          : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:shadow-sm hover:border-gray-300 dark:hover:border-gray-500"
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          {/* 헤더 */}
          <div className="flex items-center space-x-3 mb-2">
            <span className="inline-flex items-center justify-center w-6 h-6 bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400 text-sm font-medium rounded-full flex-shrink-0">
              {index}
            </span>
            <h5 className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {source.title || '제목 없음'}
            </h5>
            <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-colors">
              <ExternalLink className="w-3 h-3 text-gray-400" />
            </button>
          </div>

          {/* 상세 정보 */}
          <div className="space-y-1 text-xs">
            {source.chapter && (
              <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                <BookOpen className="w-3 h-3" />
                <span className="truncate">{source.chapter}</span>
              </div>
            )}
            
            {source.pages && (
              <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                <FileSearch className="w-3 h-3" />
                <span>{source.pages}페이지</span>
              </div>
            )}
          </div>
        </div>

        {/* 신뢰도 표시 */}
        <div className="flex flex-col items-end space-y-2 ml-4">
          <div className={cn(
            "px-2 py-1 rounded-full text-xs font-medium",
            confidenceInfo.bg,
            confidenceInfo.color
          )}>
            {formatScore(source.score)}
          </div>
          <span className="text-xs text-gray-500">{confidenceInfo.label}</span>
        </div>
      </div>

      {/* 신뢰도 진행 바 */}
      <div className="mt-3">
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
          <span>관련성</span>
          <span>{Math.round(confidence * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
          <div 
            className={cn(
              "h-2 rounded-full transition-all duration-500",
              confidence >= 0.8 ? "bg-green-500" :
              confidence >= 0.6 ? "bg-blue-500" :
              confidence >= 0.4 ? "bg-yellow-500" : "bg-gray-400"
            )}
            style={{ width: `${confidence * 100}%` }}
          />
        </div>
      </div>

      {/* 확장된 정보 (선택된 경우) */}
      {isSelected && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600 animate-fade-in">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="font-medium text-gray-700 dark:text-gray-300">문서 유형:</span>
              <span className="ml-2 text-gray-600 dark:text-gray-400">매뉴얼</span>
            </div>
            <div>
              <span className="font-medium text-gray-700 dark:text-gray-300">검색 점수:</span>
              <span className="ml-2 text-gray-600 dark:text-gray-400">{source.score.toFixed(3)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 간단한 소스 목록
const CompactSourcesList: React.FC<{ sources: Source[] }> = ({ sources }) => (
  <div className="flex flex-wrap gap-2">
    {sources.map((source, index) => (
      <div
        key={index}
        className="inline-flex items-center space-x-2 px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs"
      >
        <span className="w-4 h-4 bg-primary-500 text-white rounded-full flex items-center justify-center text-xs">
          {index + 1}
        </span>
        <span className="text-gray-700 dark:text-gray-300 truncate max-w-32">
          {source.title}
        </span>
        <span className="text-gray-500 dark:text-gray-400">
          {formatScore(source.score)}
        </span>
      </div>
    ))}
  </div>
);

// 카드형 소스 목록
const CardSourcesList: React.FC<{
  sources: Source[];
  onSourceClick: (index: number) => void;
  selectedSource: number | null;
}> = ({ sources, onSourceClick, selectedSource }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
    {sources.map((source, index) => (
      <div
        key={index}
        onClick={() => onSourceClick(index)}
        className={cn(
          "p-3 border rounded-lg cursor-pointer transition-all",
          selectedSource === index
            ? "border-primary-300 bg-primary-50 dark:border-primary-600 dark:bg-primary-900/20"
            : "border-gray-200 bg-white hover:border-gray-300 dark:border-gray-600 dark:bg-gray-700"
        )}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-900 dark:text-white truncate">
            {source.title}
          </span>
          <span className="text-xs text-primary-600 dark:text-primary-400">
            {formatScore(source.score)}
          </span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {source.pages}페이지
        </p>
      </div>
    ))}
  </div>
);

export default SourcesList;