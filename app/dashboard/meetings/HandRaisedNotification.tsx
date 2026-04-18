'use client';

import { Hand } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface HandRaisedNotificationProps {
    handsRaised: { [userId: string]: boolean };
    userNames: { [userId:string]: string };
    currentUserId: string;
}

export default function HandRaisedNotification({ handsRaised, userNames, currentUserId }: HandRaisedNotificationProps) {
    const [showList, setShowList] = useState(false);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (listRef.current && !listRef.current.contains(event.target as Node)) {
                setShowList(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const raisedHandUsers = Object.entries(handsRaised)
        .filter(([, raised]) => raised)
        .map(([userId]) => ({
            id: userId,
            name: userNames[userId] || userId.split('-')[0]
        }));

    if (raisedHandUsers.length === 0) {
        return null;
    }

    return (
        <div className="fixed top-24 right-6 z-50 pointer-events-auto" ref={listRef}>
            <button 
                onClick={() => setShowList(prev => !prev)}
                className="bg-black/70 backdrop-blur-md text-white rounded-full px-4 py-2 flex items-center gap-2 shadow-lg border border-gray-800/50 animate-in fade-in slide-in-from-right-4 hover:bg-black/80"
            >
                <Hand size={16} className="text-yellow-400" />
                <span className="text-sm font-semibold">{raisedHandUsers.length}</span>
            </button>

            {showList && (
                <div className="absolute top-full right-0 mt-2 w-64 bg-[#202124] border border-gray-700 rounded-xl shadow-2xl py-2 z-50 text-gray-200 animate-in fade-in zoom-in-95">
                    <div className="px-4 py-2 border-b border-gray-700">
                        <h3 className="font-semibold text-white">Raised Hands</h3>
                    </div>
                    <div className="py-2 max-h-60 overflow-y-auto custom-scrollbar">
                        {raisedHandUsers.map(user => (
                            <div key={user.id} className="px-4 py-2 flex items-center gap-3 hover:bg-gray-700/50">
                                <Hand size={16} className="text-yellow-400 flex-shrink-0" />
                                <span className="text-sm font-medium truncate">
                                    {user.id === currentUserId ? 'You' : user.name}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}