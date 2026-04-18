'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import RoomCard from './RoomCard';
import ParticipantList from './ParticipantList';

interface BreakoutRoomsPanelProps {
    show: boolean;
    onClose: () => void;
    participants: string[];
    userNames: { [id: string]: string };
    breakoutRooms: any[]; // Replace 'any' with the correct type
    onCreateRoom: () => void;
    onDeleteRoom: (roomId: string) => void;
    onAssignParticipants: (roomId: string, participantIds: string[]) => void;
    isAdmin: boolean;
    currentUserId: string;
    handleAdminLiveJoin: (roomId: string, roomName: string) => void;
}

const BreakoutRoomsPanel: React.FC<BreakoutRoomsPanelProps> = ({
    show,
    onClose,
    participants,
    userNames,
    breakoutRooms,
    onCreateRoom,
    onDeleteRoom,
    onAssignParticipants,
    isAdmin,
    currentUserId,
    handleAdminLiveJoin
}) => {
    const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
    const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
    const [isAssigning, setIsAssigning] = useState(false);

    useEffect(() => {
        // Reset selected participants when the selected room changes
        setSelectedParticipants([]);
        setIsAssigning(false);
    }, [selectedRoomId]);

    if (!show) return null;

    const toggleParticipantSelection = (id: string) => {
        setSelectedParticipants((prev) =>
            prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
        );
    };

    const assignParticipantsToRoom = () => {
        if (selectedRoomId && selectedParticipants.length > 0) {
            onAssignParticipants(selectedRoomId, selectedParticipants);
            setSelectedParticipants([]);
            setSelectedRoomId(null);
        } else {
            alert("Please select a room and participants to assign.");
        }
    };

    return (
        <div className="fixed right-0 top-0 h-full w-[500px] bg-[#202124] text-white shadow-2xl z-[80] flex flex-col animate-in slide-in-from-right duration-300 border-l border-gray-800 overflow-y-auto">
            {/* Header */}
            <div className="p-6 flex items-center justify-between border-b border-gray-700">
                <h2 className="text-xl font-medium">Breakout Rooms</h2>
                <button onClick={onClose} className="p-2 hover:bg-gray-700 rounded-full transition-colors">
                    <X size={24} className="text-gray-400" />
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 p-4 space-y-4">
                {/* Create Room Button */}
                <button
                    onClick={onCreateRoom}
                    className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                >
                    Create Room
                </button>

                {/* Room List */}
                <div className="space-y-3">
                    {breakoutRooms.map((room) => (
                        <RoomCard
                            key={room.id}
                            room={room}
                            onSelect={() => setSelectedRoomId(room.id)}
                            onDelete={() => onDeleteRoom(room.id)}
                            isSelected={selectedRoomId === room.id}
                            onJoin={isAdmin ? () => handleAdminLiveJoin(room.id, room.name) : undefined}
                        />
                    ))}
                </div>

                {/* Assign Participants Section */}
                {selectedRoomId && !isAssigning && (
                    <div className="pt-4 mt-4">
                        <button
                            onClick={() => setIsAssigning(true)}
                            className="w-full py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
                        >
                            Assign Participants
                        </button>
                    </div>
                )}

                {selectedRoomId && isAssigning && (
                    <div className="border-t border-gray-700 pt-4">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="text-lg font-semibold">Assign Participants to Room</h3>
                            <button onClick={() => setIsAssigning(false)} className="text-sm text-gray-400 hover:text-white">Cancel</button>
                        </div>

                        {/* Participant List */}
                        <ParticipantList
                            participants={participants}
                            userNames={userNames}
                            selectedParticipants={selectedParticipants}
                            toggleParticipantSelection={toggleParticipantSelection}
                            currentUserId={currentUserId}
                        />

                        {/* Final Assign Button */}
                        <button
                            onClick={assignParticipantsToRoom}
                            className="w-full py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors mt-4 disabled:bg-gray-500 shadow-lg"
                            disabled={selectedParticipants.length === 0}
                        >
                            Assign {selectedParticipants.length > 0 ? `(${selectedParticipants.length})` : ''} to Room
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BreakoutRoomsPanel;