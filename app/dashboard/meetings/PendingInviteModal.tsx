'use client';

import { PartyPopper, LogIn, X } from 'lucide-react';
import { useEffect } from 'react';

interface PendingInvite {
    roomId: string;
    roomName: string;
}

interface PendingInviteModalProps {
    pendingInvite: PendingInvite | null;
    setPendingInvite: (invite: PendingInvite | null) => void;
    switchRoom: (roomId: string, roomName: string) => void;
}

export default function PendingInviteModal({
    pendingInvite,
    setPendingInvite,
    switchRoom,
}: PendingInviteModalProps) {
    
    // Play notification sound when invite arrives
    useEffect(() => {
        if (pendingInvite) {
            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
            audio.play().catch(err => console.error("Audio play failed", err));
        }
    }, [pendingInvite]);

    if (!pendingInvite) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
            <div className="bg-white rounded-3xl p-8 w-full max-w-md text-center space-y-6 shadow-2xl border border-gray-200 animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto shadow-lg border-4 border-white animate-bounce">
                    <PartyPopper className="w-10 h-10 text-white" />
                </div>
                <h3 className="font-black text-2xl text-gray-800">Breakout Room Invite</h3>
                <p className="text-gray-600 text-lg">
                    You have been invited to join: <br/>
                    <strong className="text-blue-600 text-xl">{pendingInvite.roomName}</strong>
                </p>
                <div className="flex gap-4 justify-center pt-4">
                    <button
                        onClick={() => setPendingInvite(null)}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-4 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-2xl font-bold text-lg transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-1"
                    >
                        <X className="w-6 h-6" /> Stay Here
                    </button>
                    <button
                        onClick={() => {
                            switchRoom(pendingInvite.roomId, pendingInvite.roomName);
                            setPendingInvite(null);
                        }}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold text-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1"
                    >
                        <LogIn className="w-6 h-6" /> Join Room
                    </button>
                </div>
            </div>
        </div>
    );
}