'use client';
import { useState } from 'react';
import { Smile } from 'lucide-react';

interface EmojiReactionControllerProps {
  onReaction: (emoji: string) => void;
}

export default function EmojiReactionController({ onReaction }: EmojiReactionControllerProps) {
  const [showPicker, setShowPicker] = useState(false);
  const reactions = ['❤️', '👍', '🎉', '👏', '😂', '😮', '😢', '👎'];

  return (
    <div className="relative">
      {showPicker && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-gray-900/95 border border-gray-700 p-3 rounded-full flex gap-3 shadow-2xl animate-in slide-in-from-bottom-2 mb-2 z-50 backdrop-blur-md">
          {reactions.map((emoji) => (
            <button
              key={emoji}
              onClick={() => {
                onReaction(emoji);
                setShowPicker(false);
              }}
              className="text-2xl hover:scale-125 transition-transform cursor-pointer"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
      <button
        onClick={() => setShowPicker(!showPicker)}
        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-lg ${showPicker ? 'bg-gray-600 text-white' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
        title="Reactions"
      >
        <Smile size={20} />
      </button>
    </div>
  );
}