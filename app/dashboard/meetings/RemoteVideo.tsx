'use client';
import { useEffect, useRef, useState, memo } from 'react';
import { Maximize2, Minimize2, VolumeX, Hand } from 'lucide-react';

interface RemoteVideoProps {
  stream: MediaStream;
  name: string;
  onToggleMaximize?: () => void;
  isMaximized?: boolean;
  className?: string;
  isHandRaised?: boolean; // This is the persistent state
  isHighlighted?: boolean; // This is for the 5-second highlight
  recording?: boolean;
}

export default memo(function RemoteVideo({ stream, name, onToggleMaximize, isMaximized, className = '', isHandRaised = false, isHighlighted = false, recording = false }: RemoteVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [isAutoMuted, setIsAutoMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasVideoTrack, setHasVideoTrack] = useState(true); // Track if video is available

  useEffect(() => {
    const video = ref.current;
    if (!video || !stream) return;

    // 1. Initial Setup: Always muted for mobile autoplay
    video.srcObject = stream;
    video.muted = true;
    setIsAutoMuted(true);
    
    const checkVideoState = () => {
        const videoTracks = stream.getVideoTracks();
        setHasVideoTrack(videoTracks.length > 0 && videoTracks[0].enabled);
    };
    checkVideoState();

    // 2. Critical Mobile Attributes
    video.setAttribute('playsinline', 'true');
    video.setAttribute('webkit-playsinline', 'true');

    // 3. Instant Play Logic
    const attemptPlay = async () => {
      if (!video) return;
      try {
        await video.play();
        setIsPlaying(true);
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        console.warn(`Autoplay retry for ${name}`);
        // Ensure muted and try again
        if (!video.muted) video.muted = true;
        try { await video.play(); setIsPlaying(true); } catch (e) {}
      }
    };

    // 4. Force "Connecting..." to disappear immediately when we have data
    const handleStreamReady = () => {
        setIsPlaying(true);
        if (video.paused) attemptPlay();
    };
    video.addEventListener('loadedmetadata', handleStreamReady);
    video.addEventListener('loadeddata', handleStreamReady);
    video.addEventListener('canplay', handleStreamReady);
    video.addEventListener('playing', () => setIsPlaying(true));

    // 5. Track Events
    const handleTrackMute = () => setHasVideoTrack(false);
    const handleTrackUnmute = () => {
        setHasVideoTrack(true);
        attemptPlay();
    };

    stream.getVideoTracks().forEach(track => {
        track.addEventListener('mute', handleTrackMute);
        track.addEventListener('unmute', handleTrackUnmute);
        // Also listen for ended event
        track.addEventListener('ended', handleTrackMute);
    });

    // Global unlock for audio on mobile (First user interaction unmutes everything)
    const unlockAudio = () => {
        if (video && video.muted) {
            video.muted = false;
            setIsAutoMuted(false);
            // Play will be attempted by other handlers
        }
    };

    // Add listeners for any interaction to unlock audio
    document.addEventListener('click', unlockAudio);
    document.addEventListener('touchstart', unlockAudio);

    // 6. Safety Timeout: Remove spinner after 2 seconds regardless of state
    const safetyTimeout = setTimeout(() => {
        if (stream && stream.active && stream.getVideoTracks().length > 0) {
            setIsPlaying(true);
        }
    }, 2000);

    // 7. Stall Detector (Background Refresh)
    const stallInterval = setInterval(() => {
      if (video && !video.paused) {
        const videoTracks = stream.getVideoTracks();
        const shouldHaveVideo = videoTracks.length > 0 && videoTracks[0].enabled;
        const hasDimensions = video.videoWidth > 0 && video.videoHeight > 0;
        
        if (shouldHaveVideo && !hasDimensions && stream.active) {
           console.warn(`[Stall Detector] Video for ${name} is black (no dimensions). Forcing reload.`);
           // Do NOT set isPlaying(false) here to avoid flashing the spinner
           const currTime = video.currentTime;
           video.srcObject = null; 
           setTimeout(() => {
              if (video) {
                 video.srcObject = stream;
                 video.currentTime = currTime;
                 attemptPlay();
              }
           }, 200);
        }
      }
    }, 4000);

    // Initial play attempt
    attemptPlay();

    return () => {
        clearTimeout(safetyTimeout);
        clearInterval(stallInterval);
        video.removeEventListener('loadedmetadata', handleStreamReady);
        video.removeEventListener('loadeddata', handleStreamReady);
        video.removeEventListener('canplay', handleStreamReady);
        stream.getVideoTracks().forEach(track => {
            track.removeEventListener('mute', handleTrackMute);
            track.removeEventListener('unmute', handleTrackUnmute);
            track.removeEventListener('ended', handleTrackMute);
        });
        document.removeEventListener('click', unlockAudio);
        document.removeEventListener('touchstart', unlockAudio);
        // Release stream source
        if (video) video.srcObject = null;
      };
  }, [stream]); // Fix: Removed 'name' dependency so video doesn't reload when name updates

  return (
    <div className={`relative group ${isMaximized ? 'w-full h-full' : ''} ${className}`}>
      <video 
        ref={ref} 
        autoPlay 
        playsInline
        onPlaying={() => setIsPlaying(true)} // Use onPlaying as a signal
        onClick={onToggleMaximize}
        className={`rounded-xl bg-black shadow w-full ${isMaximized ? 'h-full object-contain' : (className.includes('h-') || className.includes('aspect-') ? 'h-full' : 'h-[340px]')} ${isMaximized ? '' : 'object-cover cursor-pointer'}`} 
        style={{ transform: 'translateZ(0)' }} // Force hardware acceleration to fix mobile/laptop black screen
      />
      
      {/* Show spinner only if we expect video but it's not playing yet */}
      {!isPlaying && hasVideoTrack && !recording && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 rounded-xl">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
            <p className="text-white text-sm mt-2 font-semibold">Connecting...</p>
          </div>
        </div>
      )}

      {/* Show "Camera Off" indicator if track is muted/disabled (Fixes Black Screen confusion) */}
      {!hasVideoTrack && !recording && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800 rounded-xl z-10">
            <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center mb-2">
                <span className="text-2xl font-bold text-gray-400">
                    {name ? name.charAt(0).toUpperCase() : '?'}
                </span>
            </div>
            <p className="text-gray-400 text-sm">Camera Off</p>
        </div>
      )}

      {!recording && (
        <div className={`absolute bottom-2 left-2 bg-black/50 text-white px-3 py-1.5 rounded-full text-sm flex items-center gap-2 transition-all duration-300 ${isHighlighted ? 'bg-green-600/80 shadow-lg' : ''}`}>
          {isHandRaised && <Hand size={14} className="text-yellow-400 animate-bounce" />}
          <span>{name || 'Guest'}</span>
        </div>
      )}

      {isAutoMuted && hasVideoTrack && (
        <button 
          onClick={(e) => { e.stopPropagation(); if(ref.current) { ref.current.muted = false; setIsAutoMuted(false); } }}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-600/80 text-white p-4 rounded-full hover:bg-red-700 transition-all z-20 animate-pulse"
          title="Click to unmute audio"
        >
          <VolumeX size={32} />
        </button>
      )}

      {onToggleMaximize && (
        <button 
          onClick={(e) => { e.stopPropagation(); onToggleMaximize(); }}
          className={`absolute top-2 right-2 bg-black/50 text-white p-1 rounded hover:bg-black/70 transition-opacity ${isMaximized ? 'z-10' : 'opacity-0 group-hover:opacity-100'}`}
        >
          {isMaximized ? <Minimize2 size={24} /> : <Maximize2 size={16} />}
        </button>
      )}
    </div>
  );
});