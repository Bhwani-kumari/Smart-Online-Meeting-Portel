'use client';
import { 
  X, 
  Monitor, 
  UserPlus, 
  Users, 
  Loader2, 
  MessageCircle,
  Eye
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface BreakoutRoom {
  id: string;
  name: string;
  link: string;
  participants: string[];
}

interface BreakoutRoomsModalProps {
  showBreakout: boolean;
  setShowBreakout: (show: boolean) => void;
  breakoutRooms: BreakoutRoom[];
  setBreakoutRooms: React.Dispatch<React.SetStateAction<BreakoutRoom[]>>;
  onCreateRoom: () => void;
  onDeleteRoom: (roomId: string) => void;
  selectedRoomId: string | null;
  setSelectedRoomId: (id: string | null) => void;
  currentRoomTitle: string;
  roomId: string;
  switchRoom: (roomId: string, roomName: string) => void;
  setShowAssignModal: (show: boolean) => void;
  handleForceJoin: (roomId: string, roomName: string) => void;
  handleAdminLiveJoin: (roomId: string, roomName: string) => void;
  userNames: { [key: string]: string };
  isAdmin?: boolean;
}

export default function BreakoutRoomsModal({
  showBreakout,
  setShowBreakout,
  breakoutRooms,
  setBreakoutRooms,
  onCreateRoom,
  onDeleteRoom,
  selectedRoomId,
  setSelectedRoomId,
  currentRoomTitle,
  roomId,
  switchRoom,
  setShowAssignModal,
  handleForceJoin,
  handleAdminLiveJoin,
  userNames,
  isAdmin = false,
}: BreakoutRoomsModalProps) {
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [copiedRoomId, setCopiedRoomId] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        setShowBreakout(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [setShowBreakout]);

  const createNewRoom = async () => {
    if (breakoutRooms.length >= 10 || isCreatingRoom) return;
    setIsCreatingRoom(true);
    try {
      onCreateRoom();
    } finally {
      setIsCreatingRoom(false);
    }
  };

  const handleCopyLink = async (roomId: string) => {
    const room = breakoutRooms.find(r => r.id === roomId);
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.link);
      setCopiedRoomId(roomId);
      setTimeout(() => setCopiedRoomId(null), 1500);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const visibleRooms = breakoutRooms;

  if (!showBreakout) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-[60] p-4 animate-in fade-in zoom-in duration-300">
      <div ref={modalRef} className="bg-white/95 backdrop-blur-2xl rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl border border-white/40 animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="p-8 border-b border-gray-100/50 bg-gradient-to-r from-white via-white/80 to-blue-50/50 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl shadow-2xl ring-4 ring-blue-200/50">
                <Monitor className="w-8 h-8 text-white drop-shadow-lg" />
              </div>
              <div>
                <h3 className="font-black text-3xl bg-gradient-to-r from-gray-900 to-blue-800 bg-clip-text text-transparent tracking-tight">
                  Breakout Rooms
                </h3>
                <div className="flex items-center gap-3 mt-2 text-sm">
                  <span className="text-gray-600 font-semibold">Current Room:</span>
                  <div className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm font-bold rounded-2xl shadow-lg animate-pulse">
                    {currentRoomTitle}
                  </div>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setShowBreakout(false)}
              className="p-3 hover:bg-gray-100/50 backdrop-blur-sm rounded-3xl transition-all duration-300 group hover:scale-110 hover:shadow-xl"
            >
              <X className="w-7 h-7 text-gray-700 group-hover:text-gray-900" />
            </button>
          </div>
          <div className="mt-6">
            <button
              onClick={createNewRoom}
              disabled={breakoutRooms.length >= 10 || isCreatingRoom}
              className="w-full h-14 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-semibold text-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center gap-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCreatingRoom ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Room...
                </>
              ) : (
                <>
                  <UserPlus className="w-5 h-5" />
                  Create New Room ({breakoutRooms.length}/10)
                </>
              )}
            </button>
          </div>
        </div>

        {/* Rooms List */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className={`grid gap-6 ${breakoutRooms.length > 2 ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {visibleRooms.map((room, roomIndex) => {
              const participantCount = room.participants.length;
              return (
                <div
                  key={room.id}
                  onClick={() => setSelectedRoomId(room.id)}
                  className={`group relative p-6 rounded-3xl border-2 shadow-lg hover:shadow-2xl transition-all duration-400 cursor-pointer hover:-translate-y-2 hover:border-blue-400/70 bg-white/80 backdrop-blur-xl ${
                    selectedRoomId === room.id
                      ? 'ring-4 ring-blue-500/50 border-blue-500 bg-gradient-to-r from-blue-50/80 to-indigo-50/80 shadow-blue-500/20'
                      : 'border-gray-200'
                  }`}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex flex-col gap-1">
                      <span className="inline-flex w-fit px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700 border border-indigo-200">
                        Room {roomIndex + 1}
                      </span>
                      <input
                        type="text"
                        value={room.name}
                        onChange={(e) => {
                          const newName = e.target.value;
                          setBreakoutRooms(prev => prev.map(r => r.id === room.id ? { ...r, name: newName } : r));
                        }}
                        className="font-bold text-xl bg-transparent outline-none w-full"
                      />
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteRoom(room.id);
                        if (selectedRoomId === room.id) setSelectedRoomId(null);
                      }}
                      className="p-1.5 hover:bg-red-100 rounded-lg opacity-0 group-hover:opacity-100"
                    >
                      <X className="w-4 h-4 text-red-500" />
                    </button>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-2xl text-gray-900">{participantCount}</span>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Users className="w-3 h-3" />
                        Participants
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <span className="text-xs text-gray-500 truncate max-w-[120px]">
                        {room.link.split('/').pop()}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyLink(room.id);
                        }}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          copiedRoomId === room.id
                            ? 'bg-green-500 text-white'
                            : 'bg-blue-500 text-white hover:bg-blue-600'
                        }`}
                      >
                        {copiedRoomId === room.id ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  {/* Participants List Preview */}
                  {room.participants.length > 0 && (
                    <div className="mb-4 px-1">
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto custom-scrollbar">
                        {room.participants.map(pid => (
                          <span key={pid} className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100 truncate max-w-[100px]">
                            {userNames[pid] || pid.split('-')[0]}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  {isAdmin && roomId !== room.id ? (
                    <div className="flex gap-2 pt-3 border-t">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          switchRoom(room.id, room.name);
                        }}
                        className="flex-1 h-10 bg-green-500 text-white rounded-lg font-medium text-sm hover:bg-green-600 shadow-sm transition-all flex items-center justify-center gap-2"
                      >
                        <Users className="w-4 h-4" />
                        Join
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const userConfirmed = window.confirm(
                            `Move all participants to "${room.name}"?\n\nThey will get a popup to confirm joining.`
                          );
                          if (userConfirmed) {
                            handleForceJoin(room.id, room.name);
                          }
                        }}
                        className="flex-1 h-10 bg-orange-500 text-white rounded-lg font-medium text-sm hover:bg-orange-600 shadow-sm transition-all flex items-center justify-center gap-2"
                      > <MessageCircle className="w-4 h-4 animate-pulse" />
                        Move All
                      </button>
                    </div>
                  ) : isAdmin && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleAdminLiveJoin(room.id, room.name); }}
                      className="w-full h-10 bg-green-500 text-white rounded-lg font-medium text-sm hover:bg-green-600 shadow-sm transition-all flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      Join Live
                    </button>
                  )}
                </div>
              );
            })}

          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-white/50 backdrop-blur-sm sticky bottom-0 -m-0 z-10 flex gap-3">
          <button
            onClick={() => {
              if (selectedRoomId) {
                setShowAssignModal(true);
              } else {
                alert('Please select a room first');
              }
            }}
            disabled={!selectedRoomId}
            className={`flex-1 h-12 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md ${
              !selectedRoomId
                ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                : 'bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow-md'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            Assign Participants
          </button>
          <button 
            onClick={() => setShowBreakout(false)}
            className="h-12 px-6 bg-gray-200 text-gray-800 font-semibold rounded-2xl hover:bg-gray-300 transition-all shadow-md"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
