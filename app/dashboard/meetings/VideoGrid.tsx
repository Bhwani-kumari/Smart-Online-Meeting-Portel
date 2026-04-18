'use client';
import { useRef, useEffect, useState } from 'react';
import { ScreenShare, Maximize2, Minimize2, Monitor, Users, User, ChevronDown } from 'lucide-react';
import RemoteVideo from './RemoteVideo';

interface VideoGridProps {
    videoContainerRef: React.RefObject<HTMLDivElement>;
    maximizedPeerId: string | null;
    screenSharing: boolean;
    videoRef: React.RefObject<HTMLVideoElement>;
    setMaximizedPeerId: (id: string | null) => void;
    remoteStreams: { id: string; stream: MediaStream }[];
    userNames: { [key: string]: string };
    currentUserId: string;
    roomId: string;
    mainRoomId: string;
    breakoutRooms: { id: string; name: string; link: string; participants: string[] }[];
    currentRoomTitle: string;
    fullscreen: boolean;
    localStream?: MediaStream | null;
    participants: string[];
    isAdmin?: boolean;
    onJoinBreakoutRoom?: (roomId: string) => void;
    onGoLive?: (roomId: string) => void;
    onMakeLiveUser?: (userId: string, roomId: string, roomName: string) => void;
    allowedUsersToGoLive?: string[];
    setAllowedUsersToGoLive?: (users: string[]) => void;
    adminPeerId?: string;
    recording?: boolean;
}

export default function VideoGrid({
    videoContainerRef,
    maximizedPeerId,
    screenSharing,
    videoRef,
    setMaximizedPeerId,
    remoteStreams,
    userNames,
    currentUserId,
    roomId,
    mainRoomId,
    breakoutRooms,
    currentRoomTitle,
    fullscreen,
    localStream,
    participants = [],
    isAdmin = false,
    onJoinBreakoutRoom,
    onGoLive,
    onMakeLiveUser,
    allowedUsersToGoLive = [],
    setAllowedUsersToGoLive,
    adminPeerId,
    recording = false
}: VideoGridProps) {
    const [showManageUsers, setShowManageUsers] = useState(false);
    useEffect(() => {
        const video = videoRef.current;
        if (video && localStream && localStream.getTracks().length > 0) {
            // जब भी लेआउट बदले, स्ट्रीम को दोबारा वीडियो प्लेयर से जोड़ें
            if (video.srcObject !== localStream) {
                video.srcObject = localStream;
            }
            // सुनिश्चित करें कि वीडियो चल रहा है (कभी-कभी DOM बदलने पर यह रुक जाता है)
            if (video.paused) {
                const playPromise = video.play();
                if (playPromise !== undefined) {
                    playPromise.catch(e => {
                        // Ignore AbortError - happens when element is removed from DOM during playback
                        if (e.name === 'AbortError') {
                            return;
                        }
                        console.error("Local video play failed:", e);
                    });
                }
            }
        }
    }, [localStream, maximizedPeerId, fullscreen, screenSharing]);

    // Calculate participants who are in the room but don't have a video stream yet
    const remoteStreamIds = new Set(remoteStreams.map(r => r.id));
    const uniqueParticipants = Array.from(new Set(participants));

    // Helper function to identify if a participant ID is the local user (You)
    // It checks for currentUserId, the 'local-user' placeholder, and the host-specific pattern
    const isLocal = (id: string) => id === currentUserId || id === 'local-user' || (isAdmin && id.includes('-host'));

    const pendingParticipants = uniqueParticipants.filter(p => 
        !isLocal(p) &&
        !remoteStreamIds.has(p) &&
        (roomId === mainRoomId 
            ? !breakoutRooms.some(r => r.participants.includes(p)) 
            : breakoutRooms.find(r => r.id === roomId)?.participants.includes(p))
    );

    const breakoutRoomTiles = (isAdmin && roomId === mainRoomId) ? breakoutRooms : [];
    const totalTiles = 1 + remoteStreams.length + pendingParticipants.length + breakoutRoomTiles.length;
    const gridCols = totalTiles === 1 ? 'grid-cols-1' :
                     totalTiles === 2 ? 'grid-cols-1 sm:grid-cols-2' :
                     totalTiles <= 4 ? 'grid-cols-2' :
                     totalTiles <= 9 ? 'grid-cols-2 md:grid-cols-3' :
                     'grid-cols-2 md:grid-cols-3 lg:grid-cols-4';

    const isLiveInThisRoom = breakoutRooms.find(r => r.id === roomId)?.participants.includes(adminPeerId || '');

    return (
        <div className={`mx-auto space-y-8 ${fullscreen ? 'w-full h-full max-w-none p-4 bg-gray-900 overflow-y-auto' : 'max-w-6xl'}`} ref={videoContainerRef}>
            <div className={fullscreen ? 'h-full flex flex-col' : ''}>
                {!fullscreen && (
                    <div className="flex items-center gap-2 mb-4 px-2">
                        <h3 className="text-left text-gray-200 font-bold text-xl">{currentRoomTitle}</h3>
                        <span className="bg-green-900/50 text-green-300 text-xs px-2 py-1 rounded-full border border-green-800">
                            Live Audio/Video
                        </span>
                    </div>
                )}

                {isAdmin && roomId !== mainRoomId && (
                    <div className="w-full bg-blue-900/50 border border-blue-700 rounded-xl p-4 mb-4 animate-in fade-in">
                        <div className="flex items-center justify-center gap-4 flex-wrap">
                            {!isLiveInThisRoom && (
                                <button 
                                    onClick={() => onGoLive?.(roomId)} 
                                    className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-500 transition-all shadow-lg text-lg"
                                >
                                    Join {currentRoomTitle}
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {maximizedPeerId ? (
                    <div className={`flex flex-col gap-4 ${fullscreen ? 'h-full' : ''}`}>
                        <div className={`w-full relative ${fullscreen ? 'flex-1 min-h-0' : ''}`}>
                            {maximizedPeerId === 'local' ? (
                                <div className={`relative w-full ${fullscreen ? 'h-full' : 'h-[70vh]'}`}>
                                    <video 
                                        key={localStream?.id || 'local-video'}
                                        ref={videoRef} 
                                        autoPlay 
                                        playsInline 
                                        muted 
                                        className={`rounded-xl bg-black shadow w-full h-full ${screenSharing || fullscreen ? 'object-contain' : 'object-cover'}`} 
                                    />
                                    {!recording && <span className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-sm">You</span>}
                                    <button onClick={() => setMaximizedPeerId(null)} className="absolute top-4 right-4 bg-black/50 p-2 rounded-full text-white hover:bg-black/70 z-10">
                                        <Minimize2 size={24} />
                                    </button>
                                </div>
                            ) : (
                                remoteStreams.filter(p => p.id === maximizedPeerId).map(peer => (
                                    <div key={peer.id} className={`relative w-full ${fullscreen ? 'h-full' : 'h-[70vh]'}`}>
                                        <RemoteVideo stream={peer.stream} name={userNames[peer.id] || peer.id.split('-')[0]} isMaximized={true} onToggleMaximize={() => setMaximizedPeerId(null)} recording={recording} />
                                    </div> 
                                ))
                            )}
                        </div>

                        <div className="flex gap-4 overflow-x-auto pb-2">
                            {maximizedPeerId !== 'local' && (
                                <div className="relative min-w-[200px] w-[200px] h-[150px]">
                                    <video 
                                        key={localStream?.id || 'local-min'}
                                        ref={videoRef} 
                                        autoPlay 
                                        playsInline 
                                        muted 
                                        onClick={() => setMaximizedPeerId('local')} 
                                        className={`rounded-xl bg-black shadow w-full h-full cursor-pointer hover:ring-2 hover:ring-blue-500 ${screenSharing ? 'object-contain' : 'object-cover'}`} 
                                    />
                                    {!localStream && (
                                      <div className="absolute inset-0 bg-gray-800 rounded-xl flex flex-col items-center justify-center gap-1">
                                        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                                          <User className="w-4 h-4 text-gray-400" />
                                        </div>
                                        <p className="text-white text-xs font-semibold">You</p>
                                      </div>
                                    )}
                                    {screenSharing && <div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-none"><ScreenShare size={32} className="text-blue-400"/></div>}
                                    {!recording && <span className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-sm">You</span>}
                                </div>
                            )}
                            {remoteStreams.filter(p => p.id !== maximizedPeerId && (
                                !isLocal(p.id) && roomId === mainRoomId 
                                    ? !breakoutRooms.some(r => r.participants.includes(p.id)) 
                                    : breakoutRooms.find(r => r.id === roomId)?.participants.includes(p.id)
                            )).map(peer => (
                                <div key={peer.id} className="relative min-w-[200px] w-[200px] h-[150px] bg-gray-800 rounded-xl">
                                    <RemoteVideo stream={peer.stream} name={userNames[peer.id] || peer.id.split('-')[0]} onToggleMaximize={() => setMaximizedPeerId(peer.id)} className="h-full" recording={recording} />
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className={`grid gap-4 ${gridCols} ${fullscreen ? 'h-full content-center' : ''}`}>
                        <div className="relative group">
                            <video 
                                key={localStream?.id || 'local-grid'}
                                ref={videoRef} 
                                autoPlay 
                                playsInline 
                                muted 
                                onClick={() => setMaximizedPeerId('local')} 
                                className={`rounded-xl bg-black shadow w-full ${fullscreen ? 'h-full' : 'aspect-video'} cursor-pointer ${screenSharing ? 'object-contain' : 'object-cover'}`} 
                            />
                            {!localStream && (
                              <div className="absolute inset-0 bg-gray-800 rounded-xl flex flex-col items-center justify-center gap-2">
                                <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center">
                                  <User className="w-6 h-6 text-gray-400" />
                                </div>
                                <p className="text-white font-semibold">You</p>
                                <p className="text-xs text-gray-400">Loading video...</p>
                              </div>
                            )}
                            {screenSharing && (
                                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                    <ScreenShare size={48} className="text-blue-400 mb-2" />
                                    <p className="text-white font-semibold">You are sharing your screen</p>
                                </div>
                            )}
                            {!recording && <span className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-sm">You</span>}
                            <button onClick={(e) => { e.stopPropagation(); setMaximizedPeerId('local'); }} className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70">
                                <Maximize2 size={16} />
                            </button>
                        </div>
                        {remoteStreams.filter(peer =>
                            !isLocal(peer.id) &&
                            (roomId === mainRoomId
                                ? !breakoutRooms.some(r => r.participants.includes(peer.id))
                                : breakoutRooms.find(r => r.id === roomId)?.participants.includes(peer.id))
                        ).map(peer => (
                            <RemoteVideo key={peer.id} stream={peer.stream} name={userNames[peer.id] || `Participant ${peer.id.slice(0,4)}`} onToggleMaximize={() => setMaximizedPeerId(peer.id)} className={fullscreen ? 'h-full' : 'aspect-video'} recording={recording} />
                        ))}

                        {/* Breakout Room Tiles (Admin Overview) */}
                        {isAdmin && roomId === mainRoomId && breakoutRooms.map(room => (
                            <div 
                                key={room.id} 
                                onClick={() => onJoinBreakoutRoom?.(room.id)}
                                className={`relative group bg-gray-800 rounded-xl flex flex-col items-center justify-center border border-gray-700 shadow-lg ${fullscreen ? 'h-full' : 'aspect-video'} cursor-pointer hover:bg-gray-750 hover:border-blue-500 transition-all`}
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-xl" />
                                <div className="z-10 text-center space-y-2">
                                    <div className="w-12 h-12 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto text-blue-400 mb-2">
                                        <Users size={24} />
                                    </div>
                                    <h3 className="text-white font-bold text-lg">{room.name}</h3>
                                    <span className="inline-block px-3 py-1 bg-black/40 rounded-full text-xs text-gray-300">
                                        {room.participants.length} Active
                                    </span>
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl backdrop-blur-sm">
                                    <button className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-full transform scale-90 group-hover:scale-100 transition-transform">
                                        Join Live
                                    </button>
                                </div>
                            </div>
                        ))}
                        
                        {/* Pending Participants (Connecting...) */}
                        {pendingParticipants.map(id => (
                             <div key={id} className={`relative group bg-gray-800 rounded-xl flex items-center justify-center border border-gray-700 shadow-lg ${fullscreen ? 'h-full' : 'aspect-video'}`}>
                                <div className="flex flex-col items-center gap-3 animate-pulse">
                                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center shadow-inner">
                                        <User className="w-10 h-10 text-gray-400" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-white font-bold text-lg">{userNames[id] || 'Participant'}</p>
                                        <p className="text-emerald-400 text-xs font-medium flex items-center justify-center gap-1 mt-1">
                                            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                                            Connecting...
                                        </p>
                                    </div>
                                </div>
                             </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
} 