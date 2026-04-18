'use client';
import { useState, useRef, useEffect } from 'react';
import { MoreVertical, MessageSquare, Film, Share2, Maximize2, Minimize2, User, Square, Circle, Settings, FileText, Users } from 'lucide-react';

interface MoreOptionsControllerProps {
  setShowChat: (show: boolean) => void;
  setShowRecordings: (show: boolean) => void;
  setShowBreakout: (show: boolean) => void;
  isAdmin?: boolean;
  participantsCount: number;
  toggleRecording: (mode?: 'individual' | 'meeting') => void;
  setRecordingMode: (mode: 'individual' | 'meeting') => void;
  recording: boolean;
  fullscreen: boolean;
  toggleFullscreen: () => void;
  openEdit: () => void;
  setShowTranscripts: (show: boolean) => void;
}

export default function MoreOptionsController({ 
  setShowChat, 
  setShowRecordings, 
  setShowBreakout,
  isAdmin,
  participantsCount,
  toggleRecording,
  setRecordingMode,
  recording,
  fullscreen,
  toggleFullscreen,
  openEdit,
  setShowTranscripts
}: MoreOptionsControllerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOption = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button onClick={() => setIsOpen(!isOpen)} className={`w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-white transition-all shadow-lg ${isOpen ? 'bg-gray-700' : ''}`} title="More Options"> <MoreVertical size={20} /> </button>
    </div>
  );
}