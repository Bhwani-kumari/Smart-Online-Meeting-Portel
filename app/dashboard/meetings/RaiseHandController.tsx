'use client';
import { Hand, ArrowUp } from 'lucide-react';

interface RaiseHandControllerProps {
  isRaised: boolean;
  onToggle: () => void;
}

export default function RaiseHandController({ isRaised, onToggle }: RaiseHandControllerProps) {
  return (
    <button
      onClick={onToggle}
      className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg ${
        isRaised ? 'bg-blue-400 text-white hover:bg-blue-500 ring-4 ring-blue-500/20' : 'bg-gray-800 text-white hover:bg-gray-700'
      }`}
      title={isRaised ? "Lower Hand" : "Raise Hand"}
    >
      <div className={`relative flex items-center justify-center transition-transform duration-300 ${isRaised ? 'scale-110' : ''}`}>
        <Hand size={20} className={isRaised ? "fill-white/20" : ""} />
        {isRaised && (
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 animate-bounce">
            <ArrowUp size={14} strokeWidth={3} className="drop-shadow-sm" />
          </div>
        )}
      </div>
    </button>
  );
}