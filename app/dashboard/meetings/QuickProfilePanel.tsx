'use client';

interface QuickProfilePanelProps {
  userName: string;
  userEmail: string;
}

export default function QuickProfilePanel({ userName, userEmail }: QuickProfilePanelProps) {
  return (
    <div className="absolute top-full right-0 mt-2 w-72 bg-[#202124] border border-gray-700 rounded-xl shadow-2xl p-4 z-50 text-gray-200 animate-in fade-in zoom-in-95">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center font-bold text-white text-lg">
          {userName.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-white truncate">{userName}</p>
          <p className="text-sm text-gray-400 truncate">{userEmail}</p>
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-700">
        <p className="text-xs text-gray-500">This is your account for the meeting.</p>
      </div>
    </div>
  );
}