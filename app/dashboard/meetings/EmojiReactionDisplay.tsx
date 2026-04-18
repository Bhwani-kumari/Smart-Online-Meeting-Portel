'use client';

interface Reaction {
  id: number;
  emoji: string;
  x: number;
}

interface EmojiReactionDisplayProps {
  reactions: Reaction[];
}

export default function EmojiReactionDisplay({ reactions }: EmojiReactionDisplayProps) {
  return (
    <>
      <style jsx global>{`
        @keyframes float-up {
          from {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
          to {
            transform: translateY(-250px) scale(1.5);
            opacity: 0;
          }
        }
        .animate-float-up {
          animation: float-up 3s ease-out forwards;
        }
      `}</style>
      <div className="fixed bottom-24 left-0 right-0 h-64 pointer-events-none z-[60]">
        {reactions.map(reaction => (
          <div key={reaction.id} className="absolute bottom-0 text-4xl animate-float-up" style={{ left: `${reaction.x * 90}%`, marginLeft: '5%' }}>
            {reaction.emoji}
          </div>
        ))}
      </div>
    </>
  );
}