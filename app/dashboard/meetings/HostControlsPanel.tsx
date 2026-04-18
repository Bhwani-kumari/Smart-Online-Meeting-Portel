'use client';
import { X, MoreVertical, Copy, Share2, Mail, MessageCircle, Mic, MicOff, Video, VideoOff } from 'lucide-react';
import { useState, useEffect } from 'react';
import HostControlsAuth from './HostControlsAuth';

interface HostControlsState {
  allowChat: boolean;
  hostMustJoin: boolean;
  meetingAccess: 'open' | 'trusted';
  allowAskToJoin: boolean;
  allowMic: boolean;
  allowVideo: boolean;
  allowAddonActivities: boolean;
  allowThirdPartyApps: boolean;
  // New tool permissions
  allowSpeechTranslation: boolean;
  allowTimer: boolean;
  allowRecord: boolean;
  allowTranscribe: boolean;
  allowLiveStreaming: boolean;
  allowBreakoutRooms: boolean;
  allowPolls: boolean;
  allowQA: boolean;
  allowScreenShare: boolean;
  allowViewRecordings: boolean;
  allowViewTranslations: boolean;
  allowFullscreen: boolean;
}

interface HostControlsPanelProps {
  show: boolean;
  onClose: () => void;
  controls: HostControlsState;
  onControlChange: (key: keyof HostControlsState, value: boolean | string) => void;
  meetingId?: string;
  meetingLink?: string;
  allowedHostEmail?: string;
  loggedInEmail?: string;
  onCopyLink?: () => void;
  participants?: string[];
  userNames?: { [key: string]: string };
  mutedParticipants?: Set<string>;
  cameraMutedParticipants?: Set<string>;
  onToggleMuteParticipant?: (id: string) => void;
  onToggleCameraParticipant?: (id: string) => void;
  currentUserId?: string;
}

const ToggleSwitch = ({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) => (
  <button
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
      checked ? 'bg-blue-500' : 'bg-gray-600'
    }`}
  >
    <span
      aria-hidden="true"
      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

const RadioButton = ({ label, description, name, value, checked, onChange }: { label: string, description: string, name: string, value: string, checked: boolean, onChange: (value: string) => void }) => (
    <label className="flex items-start cursor-pointer p-3 rounded-lg hover:bg-gray-800/50" onClick={() => onChange(value)}>
      <div className="mt-1 flex items-center">
        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${checked ? 'border-blue-500 bg-blue-500' : 'border-gray-500'}`}>
          {checked && <div className="w-2 h-2 bg-white rounded-full"></div>}
        </div>
      </div>
      <div className="ml-4">
        <p className="font-medium">{label}</p>
        <p className="text-xs text-gray-400">{description}</p>
      </div>
    </label>
  );

export default function HostControlsPanel({ 
  show, 
  onClose, 
  controls, 
  onControlChange, 
  meetingId,
  meetingLink, 
  allowedHostEmail,
  loggedInEmail,
  onCopyLink,
  participants = [],
  userNames = {},
  mutedParticipants = new Set(),
  cameraMutedParticipants = new Set(),
  onToggleMuteParticipant,
  onToggleCameraParticipant,
  currentUserId
}: HostControlsPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authenticatedEmail, setAuthenticatedEmail] = useState('');
  const [allowLinkSharing, setAllowLinkSharing] = useState(true);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showLinkMenu, setShowLinkMenu] = useState(false);
  const [currentLink, setCurrentLink] = useState(meetingLink);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentLink(window.location.href);
    } else {
      setCurrentLink(meetingLink);
    }
  }, [meetingLink]);

  // Check for existing session authentication on mount
  useEffect(() => {
    if (show) {
      const authStorageKey = `hostControlsAuth:${meetingId || 'default'}:${allowedHostEmail || 'nohost'}`;
      const savedAuth = sessionStorage.getItem(authStorageKey);
      if (savedAuth) {
        try {
          const { email } = JSON.parse(savedAuth);
          setAuthenticatedEmail(email);
          setIsAuthenticated(true);
        } catch (err) {
          console.error('Failed to restore auth:', err);
          sessionStorage.removeItem(authStorageKey);
        }
      } else {
        setAuthenticatedEmail('');
        setIsAuthenticated(false);
      }
    }
  }, [show, meetingId, allowedHostEmail]);

  if (!show) return null;

  // Show auth form first
  if (!isAuthenticated) {
    return (
      <HostControlsAuth 
        onClose={onClose} 
        allowedHostEmail={allowedHostEmail}
        loggedInEmail={loggedInEmail}
        onAuthenticated={(email) => {
          setAuthenticatedEmail(email);
          setIsAuthenticated(true);
          const authStorageKey = `hostControlsAuth:${meetingId || 'default'}:${allowedHostEmail || 'nohost'}`;
          sessionStorage.setItem(authStorageKey, JSON.stringify({ email }));
        }} 
      />
    );
  }

  // After auth, show the actual controls panel
  const handleClose = () => {
    // Don't clear session auth, just close the panel
    // Authentication persists for the meeting session
    onClose();
  };

  return (
    <div className="fixed right-0 top-0 h-full w-[400px] bg-[#202124] text-white shadow-2xl z-[70] flex flex-col animate-in slide-in-from-right duration-300 border-l border-gray-800">
      <div className="p-6 flex items-center justify-between border-b border-gray-700">
        <div>
          <h2 className="text-xl font-medium">Host controls</h2>
          <p className="text-xs text-gray-400 mt-1">Authenticated as: {authenticatedEmail}</p>
        </div>
        <button onClick={handleClose} className="p-2 hover:bg-gray-700 rounded-full transition-colors">
          <X size={24} className="text-gray-400" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
        <p className="text-sm text-gray-400">
          Use these host settings to keep control of your meeting. Only hosts have access to these controls.
        </p>

        {/* SECTION 1: CHAT MODERATION */}
        <div className="border-t border-gray-700 pt-6">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Chat Moderation</h3>
          <div className="flex items-start justify-between">
            <div className="flex-1 pr-4">
              <p className="font-medium">Let participants send messages</p>
              <p className="text-xs text-gray-400 mt-1">When on, everyone in the call can send messages.</p>
            </div>
            <ToggleSwitch checked={controls.allowChat} onChange={(val) => onControlChange('allowChat', val)} />
          </div>
        </div>

        {/* SECTION 2: MEETING ACCESS */}
        <div className="border-t border-gray-700 pt-6">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-2">Meeting Access</h3>
          <p className="text-xs text-gray-400 mb-4">These settings also apply to future instances of this meeting</p>
          
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 pr-4">
              <p className="font-medium">Host must join before anyone else</p>
            </div>
            <ToggleSwitch checked={controls.hostMustJoin} onChange={(val) => onControlChange('hostMustJoin', val)} />
          </div>

          <p className="font-medium mb-3">Meeting access type</p>
          <div className="space-y-1">
            <RadioButton 
                label="Open"
                description="No one has to ask to join. Anyone can dial in."
                name="meeting-access"
                value="open"
                checked={controls.meetingAccess === 'open'}
                onChange={(val) => onControlChange('meetingAccess', val)}
            />
            <RadioButton 
                label="Trusted"
                description="People can join without asking if they’re invited using their Google Account."
                name="meeting-access"
                value="trusted"
                checked={controls.meetingAccess === 'trusted'}
                onChange={(val) => onControlChange('meetingAccess', val)}
            />
          </div>
          
          <div className="flex items-start mt-4 p-3 rounded-lg hover:bg-gray-800/50 cursor-pointer">
            <div className="flex items-center h-5">
                <input 
                    id="ask-to-join" 
                    type="checkbox" 
                    className="focus:ring-blue-500 h-4 w-4 text-blue-600 bg-gray-700 border-gray-600 rounded cursor-pointer" 
                    checked={controls.allowAskToJoin} 
                    onChange={(e) => onControlChange('allowAskToJoin', e.target.checked)} 
                />
            </div>
            <div className="ml-3 text-sm">
                <label htmlFor="ask-to-join" className="font-medium text-gray-300 cursor-pointer">Anyone with the meeting link can ask to join</label>
            </div>
          </div>
        </div>

        {/* SECTION 3: PARTICIPANT PERMISSIONS */}
        <div className="border-t border-gray-700 pt-6">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Participant Permissions</h3>
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 pr-4">
              <p className="font-medium">Turn on their microphone</p>
            </div>
            <ToggleSwitch checked={controls.allowMic} onChange={(val) => onControlChange('allowMic', val)} />
          </div>
          <div className="flex items-start justify-between">
            <div className="flex-1 pr-4">
              <p className="font-medium">Turn on their video</p>
            </div>
            <ToggleSwitch checked={controls.allowVideo} onChange={(val) => onControlChange('allowVideo', val)} />
          </div>
          <p className="text-xs text-gray-400 mt-4">
            Turning these off might remove people using an outdated Meet app or non-Google meeting hardware. They can rejoin when it's turned on again.
          </p>
        </div>

        {/* SECTION 4: MEETING ACTIVITIES */}
        <div className="border-t border-gray-700 pt-6">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Meeting Activities</h3>
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 pr-4">
              <p className="font-medium">Let contributors share add-on activities</p>
            </div>
            <ToggleSwitch checked={controls.allowAddonActivities} onChange={(val) => onControlChange('allowAddonActivities', val)} />
          </div>
          <div className="flex items-start justify-between">
            <div className="flex-1 pr-4">
              <p className="font-medium">Allow third-party apps to collect audio and video</p>
            </div>
            <ToggleSwitch checked={controls.allowThirdPartyApps} onChange={(val) => onControlChange('allowThirdPartyApps', val)} />
          </div>
          <p className="text-xs text-gray-400 mt-4">
            When off, third-party apps cannot access meeting audio and video when requested by users.
          </p>
        </div>

        {/* SECTION 5: MEETING TOOLS */}
        <div className="border-t border-gray-700 pt-6">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Meeting Tools</h3>
          
          <div className="space-y-4">
            {/* Speech Translation */}
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                <p className="font-medium">Speech Translation</p>
                <p className="text-xs text-gray-400 mt-1">Allow translation of speech</p>
              </div>
              <ToggleSwitch checked={controls.allowSpeechTranslation} onChange={(val) => onControlChange('allowSpeechTranslation', val)} />
            </div>

            {/* Timer */}
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                <p className="font-medium">Timer</p>
                <p className="text-xs text-gray-400 mt-1">Allow setting meeting timer</p>
              </div>
              <ToggleSwitch checked={controls.allowTimer} onChange={(val) => onControlChange('allowTimer', val)} />
            </div>

            {/* Record */}
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                <p className="font-medium">Recording</p>
                <p className="text-xs text-gray-400 mt-1">Allow recording the meeting</p>
              </div>
              <ToggleSwitch checked={controls.allowRecord} onChange={(val) => onControlChange('allowRecord', val)} />
            </div>

            {/* Transcribe */}
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                <p className="font-medium">Transcription</p>
                <p className="text-xs text-gray-400 mt-1">Allow transcribing the meeting</p>
              </div>
              <ToggleSwitch checked={controls.allowTranscribe} onChange={(val) => onControlChange('allowTranscribe', val)} />
            </div>

            {/* Live Streaming */}
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                <p className="font-medium">Live Streaming</p>
                <p className="text-xs text-gray-400 mt-1">Allow streaming to view-only users</p>
              </div>
              <ToggleSwitch checked={controls.allowLiveStreaming} onChange={(val) => onControlChange('allowLiveStreaming', val)} />
            </div>

            {/* Breakout Rooms */}
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                <p className="font-medium">Breakout Rooms</p>
                <p className="text-xs text-gray-400 mt-1">Allow creating breakout rooms</p>
              </div>
              <ToggleSwitch checked={controls.allowBreakoutRooms} onChange={(val) => onControlChange('allowBreakoutRooms', val)} />
            </div>

            {/* Polls */}
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                <p className="font-medium">Polls</p>
                <p className="text-xs text-gray-400 mt-1">Allow sending polls to participants</p>
              </div>
              <ToggleSwitch checked={controls.allowPolls} onChange={(val) => onControlChange('allowPolls', val)} />
            </div>

            {/* Q&A */}
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                <p className="font-medium">Q&A</p>
                <p className="text-xs text-gray-400 mt-1">Allow asking and answering questions</p>
              </div>
              <ToggleSwitch checked={controls.allowQA} onChange={(val) => onControlChange('allowQA', val)} />
            </div>

            {/* Screen Share */}
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                <p className="font-medium">Screen Sharing</p>
                <p className="text-xs text-gray-400 mt-1">Allow sharing screen with others</p>
              </div>
              <ToggleSwitch checked={controls.allowScreenShare} onChange={(val) => onControlChange('allowScreenShare', val)} />
            </div>

            {/* Recording Store */}
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                <p className="font-medium">Recordings Store</p>
                <p className="text-xs text-gray-400 mt-1">Allow viewing saved recordings</p>
              </div>
              <ToggleSwitch checked={controls.allowViewRecordings} onChange={(val) => onControlChange('allowViewRecordings', val)} />
            </div>

            {/* Translations Store */}
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                <p className="font-medium">Translations Store</p>
                <p className="text-xs text-gray-400 mt-1">Allow viewing saved translations</p>
              </div>
              <ToggleSwitch checked={controls.allowViewTranslations} onChange={(val) => onControlChange('allowViewTranslations', val)} />
            </div>

            {/* Fullscreen */}
            <div className="flex items-start justify-between">
              <div className="flex-1 pr-4">
                <p className="font-medium">Fullscreen</p>
                <p className="text-xs text-gray-400 mt-1">Allow expanding to full screen</p>
              </div>
              <ToggleSwitch checked={controls.allowFullscreen} onChange={(val) => onControlChange('allowFullscreen', val)} />
            </div>
          </div>
        </div>

        {/* SECTION 6: MEETING LINK MANAGEMENT */}
        <div className="border-t border-gray-700 pt-6">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Meeting Link</h3>
          
          {currentLink ? (
            <div className="space-y-4">
              {/* Link Display with Menu */}
              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
                <p className="text-xs text-gray-400 mb-2">Current Meeting Link</p>
                <p className="text-sm font-mono text-blue-400 break-all mb-4">{currentLink}</p>
                
                {/* Action Buttons */}
                <div className="flex gap-2">
                  {/* Share Button with Dropdown */}
                  <div className="flex-1 relative">
                    <button
                      onClick={() => setShowShareMenu(!showShareMenu)}
                      className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg transition duration-200 text-sm"
                    >
                      <Share2 size={16} />
                      Share
                    </button>

                    {/* Share Dropdown Menu */}
                    {showShareMenu && (
                      <div className="absolute left-0 top-full mt-2 w-48 bg-gray-700 border border-gray-600 rounded-lg shadow-lg z-50">
                        {/* WhatsApp */}
                        <button
                          onClick={() => {
                            if (currentLink) {
                              const text = `Join my meeting: ${currentLink}`;
                              const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
                              window.open(whatsappUrl, '_blank');
                              setShowShareMenu(false);
                            }
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-600 text-white transition duration-200 text-sm border-b border-gray-600"
                        >
                          <MessageCircle size={16} className="text-green-400" />
                          Share on WhatsApp
                        </button>

                        {/* Gmail */}
                        <button
                          onClick={() => {
                            if (currentLink) {
                              const subject = encodeURIComponent('Join My Meeting');
                              const body = encodeURIComponent(`Please join my meeting using this link:\n\n${currentLink}`);
                              const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`;
                              window.open(gmailUrl, '_blank');
                              setShowShareMenu(false);
                            }
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-600 text-white transition duration-200 text-sm"
                        >
                          <Mail size={16} className="text-red-400" />
                          Share on Gmail
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Three Dots Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setShowLinkMenu(!showLinkMenu)}
                      className="bg-gray-700 hover:bg-gray-600 text-white font-medium py-2 px-3 rounded-lg transition duration-200"
                    >
                      <MoreVertical size={18} />
                    </button>

                    {/* Dropdown Menu */}
                    {showLinkMenu && (
                      <div className="absolute right-0 mt-2 w-48 bg-gray-700 border border-gray-600 rounded-lg shadow-lg z-50">
                        {/* Copy Link Option */}
                        <button
                          onClick={async () => {
                            if (allowLinkSharing) {
                              try {
                                await navigator.clipboard.writeText(currentLink || '');
                                alert('Meeting link copied to clipboard!');
                              } catch (err) {
                                console.error('Failed to copy link:', err);
                              }
                              setShowLinkMenu(false);
                            }
                          }}
                          disabled={!allowLinkSharing}
                          className={`w-full flex items-center gap-3 px-4 py-3 transition duration-200 text-sm ${
                            allowLinkSharing
                              ? 'hover:bg-gray-600 text-white cursor-pointer'
                              : 'text-gray-500 cursor-not-allowed opacity-50'
                          }`}
                        >
                          <Copy size={16} />
                          Copy Link
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start p-3 rounded-lg hover:bg-gray-800/50 cursor-pointer">
                  <div className="flex items-center h-5 mt-0.5">
                    <input 
                      id="allow-link-sharing" 
                      type="checkbox" 
                      checked={allowLinkSharing}
                      onChange={(e) => setAllowLinkSharing(e.target.checked)}
                      className="focus:ring-blue-500 h-4 w-4 text-blue-600 bg-gray-700 border-gray-600 rounded cursor-pointer" 
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor="allow-link-sharing" className="font-medium text-gray-300 cursor-pointer">Allow link sharing</label>
                    <p className="text-xs text-gray-400 mt-1">Participants can share this link with others</p>
                  </div>
                </div>

                <div className="flex items-start p-3 rounded-lg hover:bg-gray-800/50 cursor-pointer">
                  <div className="flex items-center h-5 mt-0.5">
                    <input 
                      id="require-approval" 
                      type="checkbox" 
                      className="focus:ring-blue-500 h-4 w-4 text-blue-600 bg-gray-700 border-gray-600 rounded cursor-pointer" 
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor="require-approval" className="font-medium text-gray-300 cursor-pointer">Require approval to join</label>
                    <p className="text-xs text-gray-400 mt-1">New participants must ask permission to join</p>
                  </div>
                </div>

                <div className="flex items-start p-3 rounded-lg hover:bg-gray-800/50 cursor-pointer">
                  <div className="flex items-center h-5 mt-0.5">
                    <input 
                      id="link-active" 
                      type="checkbox" 
                      defaultChecked 
                      className="focus:ring-blue-500 h-4 w-4 text-blue-600 bg-gray-700 border-gray-600 rounded cursor-pointer" 
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor="link-active" className="font-medium text-gray-300 cursor-pointer">Link is active</label>
                    <p className="text-xs text-gray-400 mt-1">Uncheck to disable the meeting link</p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-900/20 border border-blue-800/50 rounded-lg p-3 mt-4">
                <p className="text-xs text-blue-300">
                  ℹ️ <strong>Tip:</strong> You can revoke access anytime by disabling the link. People who already joined won't be affected.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700 text-center">
              <p className="text-gray-400 text-sm">No meeting link available</p>
            </div>
          )}
        </div>

        {/* PARTICIPANT CONTROLS */}
        {participants && participants.length > 0 && (
          <div className="border-t border-gray-700 pt-6">
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Participant Controls</h3>
            <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar">
              {participants.map(participantId => {
                if (participantId === currentUserId) return null; // Skip yourself
                
                const displayName = userNames?.[participantId] || `Participant ${participantId.slice(0, 4)}`;
                const isMuted = mutedParticipants?.has(participantId);
                const isCameraDisabled = cameraMutedParticipants?.has(participantId);
                
                return (
                  <div key={participantId} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition-colors">
                    <span className="text-sm font-medium text-white truncate flex-1">{displayName}</span>
                    <div className="flex items-center gap-2 ml-2">
                      <button
                        onClick={() => onToggleMuteParticipant?.(participantId)}
                        className={`p-2 rounded-full transition-all ${
                          isMuted
                            ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30'
                            : 'text-gray-400 hover:bg-gray-700'
                        }`}
                        title={isMuted ? 'Unmute' : 'Mute'}
                      >
                        {isMuted ? <MicOff size={16} /> : <Mic size={16} />}
                      </button>
                      <button
                        onClick={() => onToggleCameraParticipant?.(participantId)}
                        className={`p-2 rounded-full transition-all ${
                          isCameraDisabled
                            ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30'
                            : 'text-gray-400 hover:bg-gray-700'
                        }`}
                        title={isCameraDisabled ? 'Enable Camera' : 'Disable Camera'}
                      >
                        {isCameraDisabled ? <VideoOff size={16} /> : <Video size={16} />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
