'use client';
import { UserPlus, Shield } from 'lucide-react';

interface QuickParticipantsPopupProps {
  participantsCount: number;
  userNames: { [key: string]: string };
  currentUserId: string;
  onAddPeople: () => void;
  isAdmin: boolean;
  onViewEveryone: () => void;
  onOpenHostControls: () => void;
}

export default function QuickParticipantsPopup({
  participantsCount,
  userNames,
  currentUserId,
  onAddPeople,
  isAdmin,
  onViewEveryone,
  onOpenHostControls,
}: QuickParticipantsPopupProps) {
  const getInitials = (name: string) => {
    if (!name) return '?';
    return name.slice(0, 2).toUpperCase();
  };

  const currentUserDisplayName = userNames[currentUserId] || 'You';

  return (
    <div className="absolute top-14 right-0 w-[320px] bg-[#1f1f1f] rounded-2xl shadow-2xl z-50 text-white animate-in fade-in zoom-in-95 duration-200 flex flex-col border border-gray-800">
      <div className="p-4 flex items-center justify-between">
        <h2 className="text-lg font-medium">People</h2>
      </div>

      <div className="px-4 pb-4 space-y-3">
        <button 
          onClick={(e) => { e.stopPropagation(); onOpenHostControls(); }}
          className="w-full flex items-center justify-center gap-2 py-2 border border-gray-600 rounded-full font-medium hover:bg-gray-800 transition-colors text-sm"
        >
          <Shield size={18} />
          Host controls
        </button>
      </div>

      <div className="px-4 py-2">
        <div className="bg-[#282828] rounded-xl p-3 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center font-bold text-xs">
            {getInitials(currentUserDisplayName)}
          </div>
          <div className="flex flex-col">
             <p className="font-medium text-sm">{participantsCount} joined</p>
             <p className="text-xs text-gray-400">Just you</p>
          </div>
        </div>
      </div>

      <div className="p-3 mt-auto border-t border-gray-700">
        <button 
          onClick={(e) => { e.stopPropagation(); onViewEveryone(); }}
          className="w-full text-left text-blue-400 hover:underline flex items-center justify-between text-sm"
        >
          <span>View everyone in this call</span>
          <span>&rarr;</span>
        </button>
      </div>
    </div>
  );
}