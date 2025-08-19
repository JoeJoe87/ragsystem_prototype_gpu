import React, { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, Edit2, Trash2, Check, X } from 'lucide-react';
import { ChatSession } from '../../services/types';
import { formatDate, cn } from '../../utils/helpers';

interface ChatSessionItemProps {
  session: ChatSession;
  isActive: boolean;
  onClick: (sessionId: string) => void;
  onRename: (sessionId: string, newTitle: string) => void;
  onDelete: (sessionId: string) => void;
}

const ChatSessionItem: React.FC<ChatSessionItemProps> = ({
  session,
  isActive,
  onClick,
  onRename,
  onDelete
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(session.title);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const menuRef = useRef<HTMLDivElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  // 메뉴 외부 클릭 감지
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
        setShowDeleteConfirm(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  // 편집 모드 시 입력창 포커스
  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);

  const handleSessionClick = () => {
    if (!isEditing) {
      onClick(session.id);
    }
  };

  const handleMenuToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(!isMenuOpen);
    setShowDeleteConfirm(false);
  };

  const handleEditStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
    setIsMenuOpen(false);
    setEditTitle(session.title);
  };

  const handleEditSave = () => {
    const trimmedTitle = editTitle.trim();
    if (trimmedTitle && trimmedTitle !== session.title) {
      onRename(session.id, trimmedTitle);
    }
    setIsEditing(false);
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setEditTitle(session.title);
  };

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleEditSave();
    } else if (e.key === 'Escape') {
      handleEditCancel();
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(session.id);
    setIsMenuOpen(false);
    setShowDeleteConfirm(false);
  };

  const handleDeleteCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDeleteConfirm(false);
  };

  return (
    <div className="relative group">
      <div
        onClick={handleSessionClick}
        className={cn(
          "relative flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-200",
          isActive
            ? "bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800"
            : "hover:bg-gray-50 dark:hover:bg-gray-700 border border-transparent",
          isEditing && "ring-2 ring-primary-500"
        )}
      >
        {/* 왼쪽 콘텐츠 */}
        <div className="flex-1 min-w-0 mr-2">
          {isEditing ? (
            <input
              ref={editInputRef}
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={handleEditKeyDown}
              onBlur={handleEditSave}
              className="w-full px-2 py-1 text-sm bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              maxLength={50}
            />
          ) : (
            <>
              <h3 className={cn(
                "text-sm font-medium truncate",
                isActive
                  ? "text-primary-700 dark:text-primary-300"
                  : "text-gray-900 dark:text-white"
              )}>
                {session.title}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                {session.lastMessage}
              </p>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {formatDate(session.timestamp)}
                </span>
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {session.messageCount}개 메시지
                </span>
              </div>
            </>
          )}
        </div>

        {/* 메뉴 버튼 */}
        {!isEditing && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={handleMenuToggle}
              className={cn(
                "p-1 rounded-md transition-all duration-200",
                isMenuOpen || isActive
                  ? "opacity-100 bg-white dark:bg-gray-600 shadow-sm"
                  : "opacity-0 group-hover:opacity-100 hover:bg-white dark:hover:bg-gray-600"
              )}
            >
              <MoreHorizontal className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            </button>

            {/* 드롭다운 메뉴 */}
            {isMenuOpen && (
              <div className="absolute right-0 top-8 w-48 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50">
                {!showDeleteConfirm ? (
                  <>
                    <button
                      onClick={handleEditStart}
                      className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 rounded-t-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                      <span>이름 변경</span>
                    </button>
                    <button
                      onClick={handleDeleteClick}
                      className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-b-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>삭제</span>
                    </button>
                  </>
                ) : (
                  <div className="p-3">
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                      정말 이 채팅을 삭제하시겠습니까?
                    </p>
                    <div className="flex space-x-2">
                      <button
                        onClick={handleDeleteConfirm}
                        className="flex-1 px-3 py-1.5 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors"
                      >
                        삭제
                      </button>
                      <button
                        onClick={handleDeleteCancel}
                        className="flex-1 px-3 py-1.5 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 text-sm rounded hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                      >
                        취소
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 편집 모드 버튼들 */}
        {isEditing && (
          <div className="flex items-center space-x-1 ml-2">
            <button
              onClick={handleEditSave}
              className="p-1 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20 rounded"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={handleEditCancel}
              className="p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatSessionItem;