import React from 'react';

interface ParticipantListProps {
    participants: string[];
    userNames: { [id: string]: string };
    selectedParticipants: string[];
    toggleParticipantSelection: (id: string) => void;
    currentUserId: string;
}

const ParticipantList: React.FC<ParticipantListProps> = ({
    participants,
    userNames,
    selectedParticipants,
    toggleParticipantSelection,
    currentUserId
}) => {
    return (
        <ul className="space-y-2">
            {participants.map((participantId) => (
                <li
                    key={participantId}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-700 transition-colors cursor-pointer"
                    onClick={() => toggleParticipantSelection(participantId)}
                >
                    <div className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            checked={selectedParticipants.includes(participantId)}
                            onChange={() => toggleParticipantSelection(participantId)}
                        />
                        <span>{userNames[participantId] || participantId}</span>
                    </div>
                    {participantId === currentUserId && <span className="text-sm text-gray-400">You</span>}
                </li>
            ))}
        </ul>
    );
};

export default ParticipantList;