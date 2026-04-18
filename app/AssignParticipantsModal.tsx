'use client';
import { 
  X, 
  Users, 
  UserCheck, 
  UserX, 
  CheckSquare, 
  ChevronRight,
  ArrowLeft,
  Loader2 
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface AssignParticipantsModalProps {
  showAssignModal: boolean;
  setShowAssignModal: (show: boolean) => void;
  participants: string[];
  currentUserId: string;
  selectedParticipants: string[];
  toggleParticipantSelection: (id: string) => void;
  assignSelectedToRoom: () => void;
  userNames: { [key: string]: string };
  getEmail: (id: string) => string;
  selectedRoomName: string | undefined;
}

export default function AssignParticipantsModal({
  showAssignModal,
  setShowAssignModal,
  participants,
  currentUserId,
  selectedParticipants,
  toggleParticipantSelection,
  assignSelectedToRoom,
  userNames,
  getEmail,
  selectedRoomName,
}: AssignParticipantsModalProps) {
  const [isAssigning, setIsAssigning] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        setShowAssignModal(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [setShowAssignModal]);

  const filteredParticipants = participants
    .filter(p => p !== currentUserId)
    .filter(p => {
      const name = (userNames[p] || p.split('-')[0]).toLowerCase();
      const email = getEmail(p)?.toLowerCase() || '';
      return name.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
    });

  const handleAssign = async () => {
    setIsAssigning(true);
    try {
      await assignSelectedToRoom();
      setShowAssignModal(false);
    } finally {
      setIsAssigning(false);
    }
  };

  const availableCount = participants.filter(p => p !== currentUserId).length;
  const selectedCount = selectedParticipants.length;

  if (!showAssignModal) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[60] p-6 animate-in fade-in zoom-in duration-300">
      <div 
        ref={modalRef}
        className="bg-white/95 backdrop-blur-2xl rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl border border-white/40 animate-in slide-in-from-bottom-4 duration-300 overflow-hidden"
      >
        {/* Header */}
        <div className="p-8 border-b border-gray-100/50 bg-gradient-to-r from-white via-white/80 to-emerald-50/50 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-gradient-to-br from-emerald-500 to-green-600 rounded-3xl shadow-2xl ring-4 ring-emerald-200/50">
                <Users className="w-8 h-8 text-white drop-shadow-lg" />
              </div>
              <div>
                <h3 className="font-black text-3xl bg-gradient-to-r from-gray-900 to-emerald-800 bg-clip-text text-transparent tracking-tight">
                  Assign Participants
                </h3>
                <div className="flex items-center gap-3 mt-2 text-sm">
                  <span className="text-gray-600 font-semibold">Target Room:</span>
                  <div className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white text-sm font-bold rounded-2xl shadow-lg animate-pulse">
                    {selectedRoomName || 'Select Room'}
                  </div>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setShowAssignModal(false)}
              className="p-3 hover:bg-gray-100/50 backdrop-blur-sm rounded-3xl transition-all duration-300 group hover:scale-110 hover:shadow-xl"
            >
              <X className="w-7 h-7 text-gray-700 group-hover:text-gray-900" />
            </button>
          </div>

          {/* Search & Stats */}
          <div className="flex items-center gap-4 p-2 mt-6">
            <div className="flex-1 relative">
              <Users className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={`Search ${availableCount} participants...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/50 backdrop-blur-sm border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/30 focus:border-emerald-500 shadow-inner transition-all duration-300 text-lg placeholder-gray-400"
              />
            </div>
            <div className="flex items-center gap-4 text-sm font-bold text-gray-700 bg-gray-50/50 px-6 py-3 rounded-2xl border">
              <span>Selected: <span className="text-emerald-600">{selectedCount}</span></span>
              <span>| Total: <span className="text-blue-600">{availableCount}</span></span>
            </div>
          </div>
        </div>

        {/* Participants List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {filteredParticipants.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center p-8 space-y-4">
              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center shadow-xl">
                <Users className="w-12 h-12 text-gray-400" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-gray-700">No participants found</h4>
                <p className="text-gray-500">{searchTerm ? 'Try a different search term.' : 'No other participants available.'}</p>
              </div>
            </div>
          ) : (
            filteredParticipants.map((participant) => {
              const isSelected = selectedParticipants.includes(participant);
              const displayName = userNames[participant] || participant.split('-')[0];
              const email = getEmail(participant) || 'No email';

              return (
                <div
                  key={participant}
                  className={`group relative overflow-hidden rounded-3xl p-6 border-2 shadow-lg hover:shadow-2xl transition-all duration-400 cursor-pointer hover:-translate-y-2 hover:border-emerald-400/70 bg-white/80 backdrop-blur-xl ${
                    isSelected
                      ? 'ring-4 ring-emerald-500/50 border-emerald-500 bg-gradient-to-r from-emerald-50/80 to-green-50/80 shadow-emerald-500/20'
                      : 'border-gray-200 hover:border-emerald-300'
                  }`}
                  onClick={() => toggleParticipantSelection(participant)}
                >
                  {/* Selection indicator overlay */}
                  <div className={`absolute inset-0 bg-emerald-500/10 rounded-3xl scale-0 opacity-0 transition-all duration-300 group-hover:scale-105 ${isSelected ? 'scale-105 opacity-100' : ''}`} />
                  
                  {/* Content */}
                  <div className="relative z-10 flex items-center gap-4">
                    {/* Checkbox */}
                    <div className={`flex-shrink-0 w-8 h-8 rounded-2xl border-3 shadow-lg transition-all duration-300 flex items-center justify-center group-hover:scale-110 hover:shadow-xl ${
                      isSelected
                        ? 'bg-gradient-to-r from-emerald-500 to-green-600 border-emerald-600 shadow-emerald-500/50'
                        : 'bg-white border-gray-300 hover:border-emerald-400 shadow-gray-200/50'
                    }`}>
                      {isSelected && (
                        <CheckSquare className="w-5 h-5 text-white drop-shadow-lg" />
                      )}
                    </div>

                    {/* Participant Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className={`font-bold text-xl ${isSelected ? 'text-emerald-800' : 'text-gray-900'} truncate`}>
                          {displayName}
                        </span>
                        {isSelected && (
                          <div className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full animate-bounce">
                            Selected
                          </div>
                        )}
                      </div>
                      
                      <p className="text-sm font-mono text-gray-600 bg-gray-100/50 px-3 py-1 rounded-xl w-fit truncate max-w-xs">
                        {email}
                      </p>
                    </div>

                    {/* Selection indicator */}
                    {isSelected && (
                      <div className="flex flex-col items-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-auto">
                        <ChevronRight className="w-5 h-5 text-emerald-500 animate-pulse" />
                        <UserCheck className="w-4 h-4 text-emerald-500" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-8 border-t border-gray-100/50 bg-gradient-to-t from-white/60 backdrop-blur-sm sticky bottom-0 z-10 space-y-3">
          {/* Quick Select */}
          <div className="flex gap-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-3xl border border-blue-200/50">
            <button
              onClick={() => {
                if (selectedCount === availableCount) {
                  // Deselect all
                  participants.filter(p => p !== currentUserId).forEach(p => toggleParticipantSelection(p));
                } else {
                  // Select all
                  participants.filter(p => p !== currentUserId).forEach(p => toggleParticipantSelection(p));
                }
              }}
              className="flex items-center gap-2 px-6 py-3 bg-white rounded-2xl font-semibold text-sm shadow-lg hover:shadow-xl hover:bg-blue-50 transition-all duration-300 border border-blue-200 hover:border-blue-300"
            >
              <CheckSquare className="w-4 h-4" />
              {selectedCount === availableCount ? 'Deselect All' : `Select All (${availableCount})`}
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              onClick={() => setShowAssignModal(false)}
              disabled={isAssigning}
              className="flex-1 py-5 px-8 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 font-bold rounded-3xl shadow-xl hover:shadow-2xl hover:from-gray-200 hover:to-gray-300 transition-all duration-300 hover:-translate-y-1 flex items-center justify-center gap-3 disabled:opacity-50"
            >
              <ArrowLeft className="w-5 h-5" />
              Cancel
            </button>
            <button
              onClick={handleAssign}
              disabled={selectedCount === 0 || isAssigning}
              className={`flex-1 flex items-center justify-center gap-3 py-5 px-8 rounded-3xl font-bold text-lg shadow-2xl transition-all duration-400 hover:shadow-3xl active:scale-95 focus:outline-none focus:ring-4 ${
                selectedCount === 0 || isAssigning
                  ? 'bg-gray-100 text-gray-500 cursor-not-allowed shadow-lg'
                  : 'bg-gradient-to-r from-emerald-600 to-green-700 text-white hover:from-emerald-700 hover:to-green-800 shadow-emerald-500/30 hover:-translate-y-1'
              }`}
            >
              {isAssigning ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Assigning...
                </>
              ) : (
                <>
                  <UserCheck className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  Assign {selectedCount > 0 && `(${selectedCount})`}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
