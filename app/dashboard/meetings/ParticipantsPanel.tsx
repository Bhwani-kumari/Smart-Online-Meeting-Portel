'use client';
import { X, UserPlus, Search, Mic, MicOff, MoreVertical, Bot, Ban, LogOut, ShieldCheck, Video, VideoOff, Shield } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface ParticipantsPanelProps {
  showParticipants: boolean;
  setShowParticipants: (show: boolean) => void;
  participants: string[];
  userNames: { [key: string]: string };
  currentUserId: string;
  onAddPeople?: () => void;
  onAddDemoParticipant?: () => void;
  isAdmin?: boolean;
  onRemoveParticipant?: (id: string) => void;
  onBlockParticipant?: (id: string) => void;
  blockedUsers?: { id: string; name: string }[];
  onUnblockParticipant?: (name: string) => void;
  mutedParticipants?: Set<string>;
  onToggleMuteParticipant?: (id: string) => void;
  cameraMutedParticipants?: Set<string>;
  onToggleCameraParticipant?: (id: string) => void;
}

export default function ParticipantsPanel({
  showParticipants,
  setShowParticipants,
  participants,
  userNames,
  currentUserId,
  onAddPeople,
  onAddDemoParticipant,
  isAdmin = false,
  onRemoveParticipant,
  onBlockParticipant,
  blockedUsers = [],
  onUnblockParticipant,
  mutedParticipants = new Set(),
  onToggleMuteParticipant,
  cameraMutedParticipants = new Set(),
  onToggleCameraParticipant
}: ParticipantsPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const uniqueParticipants = Array.from(new Set(participants));
  const filteredParticipants = uniqueParticipants.filter(p => {
    // Fix: Hide 'local-user' duplicate if real ID exists
    if (p === 'local-user' && currentUserId !== 'local-user') return false;

    const name = (userNames[p] || p.split('-')[0]).toLowerCase();
    return name.includes(searchTerm.toLowerCase());
  });

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
            setActiveMenuId(null);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!showParticipants) return null;

  return (
    <div 
      className="fixed right-0 top-0 h-full w-96 bg-[#202124] text-white shadow-2xl z-[60] flex flex-col animate-in slide-in-from-right duration-300 border-l border-gray-800"
    >
      {/* Header */}
      <div className="p-6 flex items-center justify-between">
        <h2 className="text-xl font-medium">People</h2>
        <button 
          onClick={() => setShowParticipants(false)}
          className="p-2 hover:bg-gray-700 rounded-full transition-colors"
        >
          <X size={24} className="text-gray-400" />
        </button>
      </div>

      {/* Actions */}
      <div className="px-6 pb-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search for people" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent border border-gray-600 rounded-lg py-3 pl-12 pr-4 text-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-all placeholder-gray-500"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
         <div className="px-6 py-2 text-xs font-medium text-gray-400 uppercase tracking-wider">
            In Meeting ({filteredParticipants.length})
         </div>
         
         <div className="px-4 pb-2">
            <h3 className="px-2 py-2 text-xs font-semibold text-gray-500 uppercase">Contributors</h3>
            <div className="space-y-1">
                {filteredParticipants.map(participant => {
                    const displayName = userNames[participant] || participant.split('-')[0];
                    const isYou = participant === currentUserId;
                    const isMutedByAdmin = mutedParticipants.has(participant);
                    const isCameraDisabledByAdmin = cameraMutedParticipants.has(participant);
                    const isHost = participant.includes('-host');
                    
                    return (
                        <div key={participant} className="relative flex items-center justify-between p-2 hover:bg-[#2c2c2e] rounded-xl group transition-colors cursor-pointer">
                            <div className="flex items-center gap-3 overflow-hidden">
                                <div className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-white text-sm shadow-sm ${isHost ? 'bg-indigo-600' : isYou ? 'bg-blue-600' : 'bg-emerald-600'}`}>
                                    {displayName.slice(0, 2).toUpperCase()}
                                </div>
                                <div className="flex flex-col truncate">
                                    <div className="flex items-center gap-2">
                                        <span className={`font-medium truncate text-sm ${isHost ? 'text-indigo-400' : ''}`}>{displayName}</span>
                                        {isYou && <span className="text-[10px] bg-gray-700 px-1.5 py-0.5 rounded text-gray-300">You</span>}
                                    </div>
                                    <span className="text-xs text-gray-500 truncate">{isHost ? 'Meeting host' : 'Participant'}</span>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-1">
                                {!isYou && (
                                    <>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); if(isAdmin && !isYou) onToggleMuteParticipant?.(participant); }}
                                            className={`p-2 rounded-full transition-all ${isMutedByAdmin ? 'bg-red-500/20 text-red-500' : isAdmin ? 'text-gray-400 hover:bg-gray-700' : 'text-gray-600 cursor-not-allowed'}`}
                                            disabled={!isAdmin}
                                            title={isAdmin ? (isMutedByAdmin ? "Unmute User" : "Mute User") : "Only host can mute"}
                                        >
                                            {isMutedByAdmin ? <MicOff size={16} /> : <Mic size={16} />}
                                        </button>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); if(isAdmin && !isYou) onToggleCameraParticipant?.(participant); }}
                                            className={`p-2 rounded-full transition-all ${isCameraDisabledByAdmin ? 'bg-red-500/20 text-red-500' : isAdmin ? 'text-gray-400 hover:bg-gray-700' : 'text-gray-600 cursor-not-allowed'}`}
                                            disabled={!isAdmin}
                                            title={isAdmin ? (isCameraDisabledByAdmin ? "Enable Camera" : "Disable Camera") : "Only host can control"}
                                        >
                                            {isCameraDisabledByAdmin ? <VideoOff size={16} /> : <Video size={16} />}
                                        </button>
                                    </>
                                )}

                                {!isYou && isAdmin && (
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === participant ? null : participant); }}
                                    className="p-1.5 hover:bg-gray-600 rounded-full"
                                  >
                                    <MoreVertical size={16} />
                                  </button>
                                )}
                            </div>

                            {activeMenuId === participant && (
                                <div ref={menuRef} className="absolute top-10 right-4 w-32 bg-[#1f1f1f] border border-gray-700 rounded-lg shadow-xl z-50 py-1 overflow-hidden animate-in fade-in zoom-in-95">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onRemoveParticipant?.(participant); setActiveMenuId(null); }}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 flex items-center gap-2"
                                    >
                                        <LogOut size={14} /> Remove
                                    </button>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onBlockParticipant?.(participant); setActiveMenuId(null); }}
                                        className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 flex items-center gap-2"
                                    >
                                        <Ban size={14} /> Block
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
            
            {/* Blocked Users Section (Admin Only) */}
            {isAdmin && blockedUsers.length > 0 && (
                <div className="mt-6 pt-4 border-t border-gray-700">
                    <h3 className="px-2 py-2 text-xs font-semibold text-red-400 uppercase flex items-center gap-2">
                        <Ban size={12} /> Blocked Users
                    </h3>
                    <div className="space-y-1">
                        {blockedUsers.map((user, idx) => (
                            <div key={`blocked-${idx}`} className="flex items-center justify-between p-2 hover:bg-[#2c2c2e] rounded-xl transition-colors">
                                <span className="text-sm text-gray-400 truncate pl-2">{user.name}</span>
                                <button 
                                    onClick={() => onUnblockParticipant?.(user.name)}
                                    className="p-1.5 text-gray-500 hover:text-green-400 hover:bg-gray-700 rounded-full transition-colors"
                                    title="Unblock User"
                                >
                                    <ShieldCheck size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
         </div>
      </div>
    </div>
  );
}
