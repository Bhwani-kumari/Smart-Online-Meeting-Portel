'use client';
import { useState, useEffect, useRef } from 'react';
import {
  Video, VideoOff, Mic, MicOff, Users, PhoneOff, ScreenShare, ScreenShareOff, Info, MessageSquare, LayoutGrid, Lock, ArrowLeft, Maximize2, Minimize2
} from 'lucide-react';
import EmojiReactionController from './EmojiReactionController';
import RaiseHandController from './RaiseHandController';

interface MeetingControlsProps {
  isMuted: boolean;
  toggleMute: () => void;
  cameraOn: boolean;
  toggleCamera: () => void;
  fullscreen: boolean;
  toggleFullscreen: () => void;
  screenSharing: boolean;
  toggleScreenShare: () => void;
  recording: boolean;
  toggleRecording: (mode?: 'individual' | 'meeting') => void;
  setRecordingMode: (mode: 'individual' | 'meeting') => void;
  recordingsCount: number;
  participantsCount: number;
  stopMeeting: () => void;
  openEdit: () => void;
  setShowChat: (show: boolean) => void;
  setShowRecordings: (show: boolean) => void;
  setShowParticipants: (show: boolean) => void;
  setShowBreakout: (show: boolean) => void;
  isBreakoutRoom: boolean;
  setShowMeetingTools: (show: boolean) => void;
  leaveBreakoutRoom: () => void;
  isAdmin?: boolean;
  // New Props
  onRaiseHand: () => void;
  isHandRaised: boolean;
  onReaction: (emoji: string) => void;
  showMeetingTools: boolean;
  onGridClick: () => void;
  onLockClick: () => void;
  setShowTranscripts: (show: boolean) => void;
  isMutedByAdmin?: boolean;
  isCameraMutedByAdmin?: boolean;
}

export default function MeetingControls({
  isMuted,
  toggleMute,
  cameraOn,
  toggleCamera,
  fullscreen,
  toggleFullscreen,
  screenSharing,
  toggleScreenShare,
  recording,
  toggleRecording,
  setRecordingMode,
  participantsCount,
  stopMeeting,
  openEdit,
  setShowChat,
  setShowRecordings,
  setShowParticipants,
  setShowBreakout,
  isBreakoutRoom,
  leaveBreakoutRoom,
  isAdmin = true,
  setShowMeetingTools,
  onRaiseHand,
  isHandRaised,
  onReaction,
  showMeetingTools,
  onGridClick,
  onLockClick,
  setShowTranscripts,
  isMutedByAdmin = false,
  isCameraMutedByAdmin = false
}: MeetingControlsProps) {
  
  const ButtonBase = ({ 
    onClick, 
    children, 
    active = true, 
    danger = false, 
    title = '',
    disabled = false
  }: { 
    onClick: () => void, 
    children: React.ReactNode, 
    active?: boolean, 
    danger?: boolean,
    title?: string,
    disabled?: boolean
  }) => (
    <button
      onClick={onClick}
      title={title}
      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg ${
        danger 
          ? 'bg-red-600 hover:bg-red-700 text-white' 
          : active 
            ? 'bg-gray-800 hover:bg-gray-700 text-white' 
            : disabled
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed opacity-50'
                : 'bg-red-500 hover:bg-red-600 text-white'
      } ${disabled ? 'pointer-events-none' : ''}`}
    >
      {children}
    </button>
  );

  return (
    <div className="fixed bottom-0 left-0 w-full flex justify-center pb-6 z-50 pointer-events-none">
      {/* Toolbar Container */}
      <div className="pointer-events-auto bg-black rounded-full px-6 py-4 flex items-center gap-4 shadow-2xl border border-gray-800">
        
        {isBreakoutRoom && isAdmin && (
          <>
            <button
              onClick={leaveBreakoutRoom}
              title="Return to Main Room"
              className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center gap-2 text-sm font-semibold"
            >
              <ArrowLeft size={16} />
              Main Room
            </button>
            <div className="w-px h-6 bg-gray-600" />
          </>
        )}

        {/* Participants */}
        <ButtonBase onClick={() => setShowParticipants(true)} title="Participants">
          <Users size={20} />
        </ButtonBase>

        {/* Microphone Toggle */}
        <ButtonBase 
          onClick={toggleMute} 
          active={!isMuted} 
          title={isMutedByAdmin ? "Muted by Host" : (isMuted ? "Unmute" : "Mute")}
          disabled={isMutedByAdmin}
        >
          {(isMuted || isMutedByAdmin) ? <MicOff size={20} /> : <Mic size={20} />}
        </ButtonBase>

        {/* Camera Toggle */}
        <ButtonBase 
          onClick={toggleCamera} 
          active={cameraOn && !isCameraMutedByAdmin} 
          title={isCameraMutedByAdmin ? "Disabled by Host" : (screenSharing ? "Camera disabled during screen share" : (cameraOn ? "Stop Camera" : "Start Camera"))}
          disabled={screenSharing || isCameraMutedByAdmin}
        >
          {cameraOn ? <Video size={20} /> : <VideoOff size={20} />}
        </ButtonBase>

        {/* Screen Share */}
        <ButtonBase 
          onClick={toggleScreenShare} 
          active={!screenSharing} 
          title={screenSharing ? "Stop Sharing" : "Share Screen"}
        >
          {screenSharing ? <ScreenShareOff size={20} /> : <ScreenShare size={20} />}
        </ButtonBase>

        {/* Emoji Reactions (New File) */}
        <EmojiReactionController onReaction={onReaction} />

        {/* Raise Hand (New File) */}
        <RaiseHandController isRaised={isHandRaised} onToggle={onRaiseHand} />

        {/* Fullscreen Toggle */}
        <ButtonBase 
          onClick={toggleFullscreen} 
          active={!fullscreen} 
          title={fullscreen ? "Exit Fullscreen" : "Fullscreen"}
        >
          {fullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
        </ButtonBase>

        {/* End Call (Red Button) */}
        <ButtonBase onClick={stopMeeting} danger title="End Call">
          <PhoneOff size={20} />
        </ButtonBase>
      </div>

      {/* Right Side Controls (Info, Chat, Grid, Lock) */}
      <div className="absolute right-6 bottom-6 pointer-events-auto bg-black rounded-full px-4 py-2 flex items-center gap-3 shadow-2xl border border-gray-800">
        <ButtonBase onClick={() => setShowChat(true)} title="Chat">
          <MessageSquare size={20} />
        </ButtonBase>
        <ButtonBase onClick={() => setShowMeetingTools(true)} title="Meeting tools">
          <LayoutGrid size={20} />
        </ButtonBase>
        {isAdmin && (
          <ButtonBase onClick={onLockClick} title="Lock Meeting">
            <Lock size={20} />
          </ButtonBase>
        )}
      </div>
    </div>
  );
}
