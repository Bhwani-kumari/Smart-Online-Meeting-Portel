'use client';
import { useState, useRef } from 'react';
import QuickParticipantsPopup from './QuickParticipantsPopup';

interface TopRightUserInfoProps {
  userName: string;
  userEmail: string;
  onClick?: () => void;
  participantsCount?: number;
  userNames?: { [key: string]: string };
  currentUserId?: string;
  onAddPeople?: () => void;
  isAdmin?: boolean;
  onOpenHostControls?: () => void;
}

export default function TopRightUserInfo({ 
  userName, 
  userEmail, 
  onClick,
  participantsCount = 1,
  userNames = {},
  currentUserId = '',
  onAddPeople = () => {},
  isAdmin = false,
  onOpenHostControls = () => {}
}: TopRightUserInfoProps) {
  const [showQuickView, setShowQuickView] = useState(false);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const getInitials = (name: string) => {
    if (!name) return '?';
    const names = name.trim().split(' ');
    if (names.length > 1 && names[names.length - 1]) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setShowQuickView(true);
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setShowQuickView(false);
    }, 200); // A small delay to prevent flickering
  };

  return (
    <div 
      className="fixed top-6 right-6 z-50 pointer-events-auto"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div 
        onClick={onClick}
        className="bg-black/70 backdrop-blur-md rounded-full p-1 shadow-2xl border border-gray-800/50 cursor-pointer hover:bg-black/80 transition-all hover:scale-105"
      >
        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center font-bold text-white text-sm ring-2 ring-white/50">
          {getInitials(userName)}
        </div>
      </div>
      
      {showQuickView && (
        <QuickParticipantsPopup 
          participantsCount={participantsCount}
          userNames={userNames}
          currentUserId={currentUserId}
          onAddPeople={onAddPeople}
          isAdmin={isAdmin}
          onOpenHostControls={onOpenHostControls}
          onViewEveryone={() => {
            setShowQuickView(false);
            if (onClick) onClick();
          }}
        />
      )}
    </div>
  );
}