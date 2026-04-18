'use client';
import { Info, MessageSquare, LayoutGrid, Lock, Maximize2, Minimize2 } from 'lucide-react';

interface TopRightControlsProps {
  setShowChat: (show: boolean) => void;
  setShowInfo: (show: boolean) => void;
  onGridClick: () => void;
  onLockClick: () => void;
  isAdmin: boolean;
  fullscreen: boolean;
  toggleFullscreen: () => void;
}

export default function TopRightControls({
  setShowChat,
  setShowInfo,
  onGridClick,
  onLockClick,
  isAdmin,
  fullscreen,
  toggleFullscreen,
}: TopRightControlsProps) {
  
  const ControlButton = ({ onClick, children, title }: { onClick: () => void; children: React.ReactNode; title: string }) => (
    <button
      onClick={onClick}
      title={title}
      className="w-10 h-10 bg-black/50 backdrop-blur-md text-white rounded-full flex items-center justify-center hover:bg-black/70 transition-colors shadow-lg"
    >
      {children}
    </button>
  );

  return (
    <div className="fixed top-6 right-80 z-50 flex items-center gap-3">
      <ControlButton onClick={() => setShowInfo(true)} title="Meeting Info">
        <Info size={20} />
      </ControlButton>
      <ControlButton onClick={() => setShowChat(true)} title="Open Chat">
        <MessageSquare size={20} />
      </ControlButton>
      <ControlButton onClick={onGridClick} title="Grid Layout">
        <LayoutGrid size={20} />
      </ControlButton>
      <ControlButton onClick={toggleFullscreen} title={fullscreen ? "Exit Fullscreen" : "Fullscreen"}>
        {fullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
      </ControlButton>
      {isAdmin && (
        <ControlButton onClick={onLockClick} title="Lock Meeting">
          <Lock size={20} />
        </ControlButton>
      )}
    </div>
  );
}