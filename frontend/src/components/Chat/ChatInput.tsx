import React, { useState, useRef, useEffect } from 'react';
import { Send, Square, Loader2 } from 'lucide-react';
import { validateMessage, cn } from '../../utils/helpers';
import { CHAT_CONFIG, UI_TEXT } from '../../utils/constants';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading = false,
  disabled = false,
  placeholder = UI_TEXT.SEARCH_PLACEHOLDER,
  className
}) => {
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 자동 높이 조절
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  }, [message]);

  // 포커스 설정
  useEffect(() => {
    if (!isLoading && !disabled) {
      textareaRef.current?.focus();
    }
  }, [isLoading, disabled]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessage(value);
    
    // 실시간 유효성 검사
    if (error) {
      const validation = validateMessage(value);
      if (validation.isValid) {
        setError(null);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLoading || disabled) return;

    const validation = validateMessage(message);
    if (!validation.isValid) {
      setError(validation.error || '올바르지 않은 메시지입니다.');
      return;
    }

    setError(null);
    onSendMessage(message.trim());
    setMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter 키로 전송 (Shift+Enter는 줄바꿈)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleStop = () => {
    // TODO: 메시지 생성 중단 기능 구현
    console.log('메시지 생성 중단');
  };

  const isInputDisabled = disabled || isLoading;
  const canSend = message.trim().length > 0 && !isInputDisabled;

  return (
    <div className={cn("border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800", className)}>
      {/* 에러 메시지 */}
      {error && (
        <div className="px-4 py-2 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* 입력 폼 */}
      <form onSubmit={handleSubmit} className="p-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative flex items-end space-x-3">
            {/* 텍스트 입력 영역 */}
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={message}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                disabled={isInputDisabled}
                rows={1}
                className={cn(
                  "w-full px-4 py-3 pr-12 border rounded-lg resize-none transition-all duration-200",
                  "bg-white dark:bg-gray-700 text-gray-900 dark:text-white",
                  "border-gray-300 dark:border-gray-600",
                  "placeholder-gray-500 dark:placeholder-gray-400",
                  "focus:ring-2 focus:ring-primary-500 focus:border-transparent",
                  "disabled:bg-gray-100 dark:disabled:bg-gray-800 disabled:cursor-not-allowed",
                  error && "border-red-300 dark:border-red-600 focus:ring-red-500"
                )}
                style={{ minHeight: '48px', maxHeight: '120px' }}
              />

              {/* 글자 수 표시 */}
              <div className="absolute bottom-2 right-2 text-xs text-gray-400 dark:text-gray-500">
                {message.length}/{CHAT_CONFIG.MAX_MESSAGE_LENGTH}
              </div>
            </div>

            {/* 전송/중단 버튼 */}
            <div className="flex-shrink-0">
              {isLoading ? (
                <button
                  type="button"
                  onClick={handleStop}
                  className={cn(
                    "p-3 rounded-lg transition-all duration-200",
                    "bg-red-500 hover:bg-red-600 text-white",
                    "focus:ring-2 focus:ring-red-500 focus:ring-offset-2",
                    "disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"
                  )}
                  title="생성 중단"
                >
                  <Square className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!canSend}
                  className={cn(
                    "p-3 rounded-lg transition-all duration-200 font-medium",
                    canSend
                      ? "bg-primary-500 hover:bg-primary-600 text-white shadow-sm hover:shadow-md"
                      : "bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed",
                    "focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                  )}
                  title={canSend ? UI_TEXT.SEND_MESSAGE : "메시지를 입력하세요"}
                >
                  <Send className={cn("w-5 h-5", canSend && "transform hover:translate-x-0.5")} />
                </button>
              )}
            </div>
          </div>

          {/* 도움말 텍스트 */}
          <div className="mt-2 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">Enter</kbd>로 전송, {' '}
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">Shift</kbd> + {' '}
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">Enter</kbd>로 줄바꿈
            </span>
            
            {isLoading && (
              <div className="flex items-center space-x-2">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>AI가 답변 생성 중...</span>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default ChatInput;