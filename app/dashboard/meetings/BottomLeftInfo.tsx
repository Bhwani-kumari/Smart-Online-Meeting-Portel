'use client';

interface BottomLeftInfoProps {
  timer: number;
  meetingCode: string;
  userName: string;
  meetingTimeRemaining: number | null;
  purpose?: string;
}

export default function BottomLeftInfo({ timer, meetingCode, userName, meetingTimeRemaining, purpose }: BottomLeftInfoProps) {
  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const paddedMinutes = String(minutes).padStart(2, '0');
    const paddedSeconds = String(seconds).padStart(2, '0');

    if (hours > 0) {
      return `${String(hours).padStart(2, '0')}:${paddedMinutes}:${paddedSeconds}`;
    }
    return `${paddedMinutes}:${paddedSeconds}`;
  };

  return (
    <div className="fixed bottom-6 left-6 z-50 pointer-events-auto">
      <div className="bg-black/70 backdrop-blur-md text-white rounded-lg px-4 py-3 shadow-2xl border border-gray-800/50 text-sm space-y-2">
        <div>
          <p className="font-semibold">{userName}</p>
          {purpose && <p className="text-gray-300 text-xs">{purpose}</p>}
        </div>
        <div className="flex items-center gap-3 font-mono text-xs">
          {meetingTimeRemaining !== null ? (
            <span className="text-yellow-400 animate-pulse">Ends in: {formatTime(meetingTimeRemaining)}</span>
          ) : (
            <span>{formatTime(timer)}</span>
          )}
          <div className="w-px h-4 bg-gray-500" />
          <span>{meetingCode}</span>
        </div>
      </div>
    </div>
  );
}