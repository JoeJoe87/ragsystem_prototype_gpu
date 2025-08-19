import React from 'react';
import { MessageSquare, Zap, Shield, Search, BookOpen, HelpCircle } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { UI_TEXT } from '../../utils/constants';

interface WelcomeScreenProps {
  onSampleQuestionClick: (question: string) => void;
  isConnected: boolean;
  className?: string;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onSampleQuestionClick,
  isConnected,
  className
}) => {
  const sampleQuestions = [
    {
      category: "바닥충격음 차단구조 성능인정서 정보 검색",
      icon: "📚",
      questions: [
        "중량충격음 차단 성능이 2등급인 제품은 어떤 것이 있나요?",
        "SW-65E 제품의 구성 재료들은 어떻게 되나요?"
      ]
    },
    {
      category: "바닥구조 설계에 대한 조언",
      icon: "🔧",
      questions: [
        "기본적인 사용 방법을 알려주세요",
        "고급 기능 사용법이 궁금합니다"
      ]
    }
  ];

  const features = [
    {
      icon: Search,
      title: "지능형 검색",
      description: "바닥구조 인정서 문서에서 관련 정보를 빠르게 찾아드립니다"
    },
    {
      icon: BookOpen,
      title: "참조 문서 제공",
      description: "답변과 함께 출처가 되는 문서 정보를 제공합니다"
    },
    {
      icon: Zap,
      title: "실시간 응답",
      description: "질문에 대한 정확하고 빠른 답변을 받을 수 있습니다"
    },
    {
      icon: Shield,
      title: "신뢰할 수 있는 정보",
      description: "검증된 성능인정서 데이터를 기반으로 한 정확한 정보"
    }
  ];

  return (
    <div className={cn("max-w-4xl mx-auto px-6 py-12", className)}>
      {/* 메인 헤더 */}
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
          <MessageSquare className="w-10 h-10 text-white" />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          {UI_TEXT.WELCOME_TITLE}
        </h1>
        
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-6">
          {UI_TEXT.WELCOME_DESCRIPTION}
        </p>

        {/* 연결 상태 표시 */}
        <div className={cn(
          "inline-flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium",
          isConnected
            ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300"
            : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300"
        )}>
          <div className={cn(
            "w-2 h-2 rounded-full",
            isConnected ? "bg-green-500" : "bg-red-500"
          )} />
          <span>{isConnected ? "서버 연결됨" : "서버 연결 확인 중..."}</span>
        </div>
      </div>

      {/* 주요 기능 소개 */}
      <div className="mb-12">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
          주요 기능
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="text-center p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow"
            >
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <feature.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 예시 질문들 */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
          이런 질문을 해보세요
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sampleQuestions.map((category, categoryIndex) => (
            <div
              key={categoryIndex}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="px-4 py-3 bg-gray-50 dark:bg-gray-750 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white flex items-center space-x-2">
                  <span className="text-lg">{category.icon}</span>
                  <span>{category.category}</span>
                </h3>
              </div>
              
              <div className="p-4 space-y-3">
                {category.questions.map((question, questionIndex) => (
                  <button
                    key={questionIndex}
                    onClick={() => onSampleQuestionClick(question)}
                    disabled={!isConnected}
                    className={cn(
                      "w-full text-left p-3 rounded-lg text-sm transition-all",
                      "border border-gray-200 dark:border-gray-600",
                      isConnected
                        ? "hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-sm hover:bg-primary-50 dark:hover:bg-primary-900/10 text-gray-700 dark:text-gray-300"
                        : "opacity-50 cursor-not-allowed text-gray-500 dark:text-gray-500",
                      "focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    )}
                  >
                    <div className="flex items-start space-x-2">
                      <HelpCircle className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <span>{question}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 사용 팁 */}
      <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-primary-200 dark:border-primary-800">
        <div className="flex items-start space-x-4">
          <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-primary-900 dark:text-primary-100 mb-2">
              💡 사용 팁
            </h3>
            <ul className="text-sm text-primary-800 dark:text-primary-200 space-y-1">
              <li>• 구체적인 질문일수록 더 정확한 답변을 받을 수 있습니다</li>
              <li>• 여러 키워드를 조합해서 질문해보세요</li>
              <li>• 답변과 함께 제공되는 참조 문서를 확인해보세요</li>
              <li>• 이해가 안 되는 부분은 다시 질문하셔도 됩니다</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;