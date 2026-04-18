'use client';

import React, { useEffect, useRef, useState } from 'react';

const VideoGrid: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let localStream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (!isMounted) {
          mediaStream.getTracks().forEach(track => track.stop());
          return;
        }
        localStream = mediaStream;
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          // Force play when metadata is loaded to fix black screen
          videoRef.current.onloadedmetadata = async () => {
            try {
              await videoRef.current?.play();
            } catch (e) { console.error("Play error:", e); }
          };
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        // Fallback: Try video only if audio fails (e.g. permission denied or no mic)
        try {
          const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (!isMounted) {
            mediaStream.getTracks().forEach(track => track.stop());
            return;
          }
          localStream = mediaStream;
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
            videoRef.current.onloadedmetadata = async () => {
              try {
                await videoRef.current?.play();
              } catch (e) { console.error("Play error:", e); }
            };
          }
        } catch (err2) {
          console.error("Error accessing camera (video only):", err2);
          setError("Camera access failed. Please check permissions.");
        }
      }
    };

    startCamera();

    return () => {
      isMounted = false;
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      if (videoRef.current) {
        // Clean up the srcObject when the component unmounts
        videoRef.current.srcObject = null;
      }
    };
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 h-full">
      {/* Local User Video */}
      <div className="bg-gray-800 rounded-xl aspect-video flex items-center justify-center relative overflow-hidden shadow-lg border-2 border-green-500">
        {error ? (
          <div className="text-red-400 text-center p-4">
            <p>{error}</p>
          </div>
        ) : (
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline 
            className="w-full h-full object-cover transform scale-x-[-1]" 
          />
        )}
        <div className="absolute bottom-3 left-4 text-white text-sm font-medium flex items-center gap-2 bg-black/50 px-2 py-1 rounded-lg backdrop-blur-sm">
           <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
           You (Me)
        </div>
      </div>

      {/* Placeholder for video tiles */}
      {[2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="bg-gray-800 rounded-xl aspect-video flex items-center justify-center relative overflow-hidden shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          <span className="text-gray-500 font-medium">Participant {i}</span>
          <div className="absolute bottom-3 left-4 text-white text-sm font-medium flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-gray-500"></div>
             User {i}
          </div>
        </div>
      ))}
    </div>
  );
};

export default VideoGrid;