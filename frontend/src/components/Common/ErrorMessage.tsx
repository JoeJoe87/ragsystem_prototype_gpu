import React from 'react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';
import { cn } from '../../utils/helpers';

interface ErrorMessageProps {
  message: string;
  type?: 'error' | 'warning' | 'info';
  showRetry?: boolean;
  onRetry?: () => void;
  showClose?: boolean;
  onClose?: () => void;
  className?: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  type = 'error',
  showRetry = false,
  onRetry,
  showClose = false,
  onClose,
  className
}) => {
  const typeStyles = {
    error: {
      bg: 'bg-red-50 dark:bg-red-900/20',
      border: 'border-red-200 dark:border-red-800',
      text: 'text-red-700 dark:text-red-300',
      icon: 'text-red-500'
    },
    warning: {
      bg: 'bg-yellow-50 dark:bg-yellow-900/20',
      border: 'border-yellow-200 dark:border-yellow-800',
      text: 'text-yellow-700 dark:text-yellow-300',
      icon: 'text-yellow-500'
    },
    info: {
      bg: 'bg-blue-50 dark:bg-blue-900/20',
      border: 'border-blue-200 dark:border-blue-800',
      text: 'text-blue-700 dark:text-blue-300',
      icon: 'text-blue-500'
    }
  };

  const styles = typeStyles[type];

  return (
    <div className={cn(
      "p-4 rounded-lg border",
      styles.bg,
      styles.border,
      className
    )}>
      <div className="flex items-start space-x-3">
        <AlertCircle className={cn("w-5 h-5 flex-shrink-0 mt-0.5", styles.icon)} />
        
        <div className="flex-1 min-w-0">
          <p className={cn("text-sm", styles.text)}>
            {message}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {showRetry && onRetry && (
            <button
              onClick={onRetry}
              className={cn(
                "p-1 rounded-md hover:bg-white dark:hover:bg-gray-800 transition-colors",
                styles.text
              )}
              title="다시 시도"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
          
          {showClose && onClose && (
            <button
              onClick={onClose}
              className={cn(
                "p-1 rounded-md hover:bg-white dark:hover:bg-gray-800 transition-colors",
                styles.text
              )}
              title="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorMessage;