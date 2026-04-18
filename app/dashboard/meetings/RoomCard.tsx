import React from 'react';
import { Eye, Trash2, Users } from 'lucide-react';

interface RoomCardProps {
    room: any; // Replace 'any' with the correct type for your room object
    onSelect: () => void;
    onDelete: () => void;
    onJoin?: () => void;
    isSelected: boolean;
}

const RoomCard: React.FC<RoomCardProps> = ({ room, onSelect, onDelete, onJoin, isSelected }) => {
    return (
        <div
            className={`rounded-xl border p-4 flex items-center justify-between hover:bg-gray-700 transition-colors cursor-pointer ${isSelected ? 'border-blue-500 bg-gray-700' : 'border-gray-700'
                }`}
        >
            <div onClick={onSelect}>
                <h3 className="text-lg font-semibold">{room.name}</h3>
                <div className="flex items-center gap-1.5 text-gray-400 text-sm mt-1">
                    <Users size={14} />
                    <span>{room.participants.length} participants</span>
                </div>
            </div>
            <div className="flex gap-2">
                {onJoin && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onJoin();
                        }}
                        title="Join Room Live"
                        className="p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                    >
                        <Eye size={16} />
                    </button>
                )}
                <button
                    onClick={(e) => {
                        e.stopPropagation(); // Prevent selection when deleting
                        onDelete();
                    }}
                    title="Delete Room"
                    className="p-2 rounded-lg bg-red-600/80 text-white hover:bg-red-700 transition-colors"
                >
                    <Trash2 size={16} />
                </button>
            </div>
        </div>
    );
};

export default RoomCard;