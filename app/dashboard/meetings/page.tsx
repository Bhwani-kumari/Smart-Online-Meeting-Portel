'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from "next-auth/react";
import { Hand, X } from 'lucide-react';
import VideoGrid from './VideoGrid';
import MeetingControls from './MeetingControls';
import ParticipantsPanel from './ParticipantsPanel';
import ChatPanel from './ChatPanel';
import MeetingToolsPanel from './MeetingToolsPanel';
import BreakoutRoomsModal from './BreakoutRoomsModal';
import RecordingsPanel from './RecordingsPanel';
import TranscriptsPanel from './TranscriptsPanel';
import TranslationsPanel from './TranslationsPanel'; // New import
import ScoreStorePanel from './ScoreStorePanel';
import InvitePeopleModal from './InvitePeopleModal';
import TopRightUserInfo from './TopRightUserInfo';
import TopRightControls from './TopRightControls';
import BottomLeftInfo from './BottomLeftInfo';
import HostControlsPanel from './HostControlsPanel';
import PendingInviteModal from './PendingInviteModal';
import HandRaisedNotification from './HandRaisedNotification';
import AssignParticipantsModal from './AssignParticipantsModal';
import ParticipantsUploadModal from './ParticipantsUploadModal';
import EditProfileModal from './EditProfileModal';
import EmojiReactionDisplay from './EmojiReactionDisplay';
import { upsertDashboardParticipants } from '../lib/dashboardStore';

export default function MeetingPage() {
  const router = useRouter();
  const { data: session } = useSession();
  
  // User & Meeting State
  const [hasJoined, setHasJoined] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [purpose, setPurpose] = useState('');
  const [meetingId, setMeetingId] = useState(''); 
  const [shareableLink, setShareableLink] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [meetingPasswordInput, setMeetingPasswordInput] = useState('');
  const [meetingPassword, setMeetingPassword] = useState('');
  const [prefilledFromLink, setPrefilledFromLink] = useState(false);
  const [createdMeetingExists, setCreatedMeetingExists] = useState<boolean | null>(null);
  const [createdByEmail, setCreatedByEmail] = useState('');
  
  // Media State
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const micOnRef = useRef(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const individualRecorderRefs = useRef<Record<string, { recorder: MediaRecorder; chunks: Blob[] }>>({});
  const recognitionRef = useRef<any>(null);
  const isStoppingTranscriptionRef = useRef(false);
  const transcriptBufferRef = useRef<string>("");
  const individualBuffersRef = useRef<{ [userId: string]: string }>({});
  const chunksRef = useRef<Blob[]>([]);
  const recordingStartTimeRef = useRef<number | null>(null);

  // UI Panels State
  const [showParticipants, setShowParticipants] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [showBreakout, setShowBreakout] = useState(false);
  const [showTranslationsPanel, setShowTranslationsPanel] = useState(false); // New state
  const [showRecordings, setShowRecordings] = useState(false);
  const [showTranscripts, setShowTranscripts] = useState(false);
  const [showScoreStore, setShowScoreStore] = useState(false);
  const [scoreEntries, setScoreEntries] = useState<any[]>([]);
  const [scoreSessionActive, setScoreSessionActive] = useState(false);
  const [scoreSessionTopic, setScoreSessionTopic] = useState('');
  const [scoreStartedByTool, setScoreStartedByTool] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showHostControls, setShowHostControls] = useState(false);
  const [hostControls, setHostControls] = useState({
    allowChat: true,
    hostMustJoin: true, // Changed to true as a more restrictive default
    meetingAccess: 'trusted' as const, // Changed to 'trusted' as a more restrictive default
    allowAskToJoin: false,
    allowMic: false,
    allowVideo: false,
    allowAddonActivities: false,
    allowThirdPartyApps: false,
    allowSpeechTranslation: false,
    allowTimer: false,
    allowRecord: false,
    allowTranscribe: false,
    allowLiveStreaming: false,
    allowBreakoutRooms: false,
    allowPolls: false,
    allowQA: false,
    allowScreenShare: false,
    allowViewRecordings: false,
    allowViewTranslations: false,
    allowFullscreen: false,
  });
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  
  // Features State
  const [recording, setRecording] = useState(false);
  const [recordingMode, setRecordingMode] = useState<'individual' | 'meeting'>('meeting');
  const [screenSharing, setScreenSharing] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [recordings, setRecordings] = useState<any[]>([]);
  const [transcriptionActive, setTranscriptionActive] = useState(false);
  const [transcriptionMode, setTranscriptionMode] = useState<'group' | 'individual' | null>(null);
  const [transcriptionLanguage, setTranscriptionLanguage] = useState<'hi-IN' | 'en-IN'>('hi-IN');
  const [timer, setTimer] = useState(0);
  const [meetingTimeRemaining, setMeetingTimeRemaining] = useState<number | null>(null);
  const [meetingEndTime, setMeetingEndTime] = useState<number | null>(null);
  const meetingTimerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [participants, setParticipants] = useState<string[]>([]);
  const [userNames, setUserNames] = useState<any>({});
  const [breakoutRooms, setBreakoutRooms] = useState<any[]>([]); 
  const [allowedUsersToGoLive, setAllowedUsersToGoLive] = useState<string[]>([]);
  const [currentRoomId, setCurrentRoomId] = useState('main');
  const [currentRoomTitle, setCurrentRoomTitle] = useState('Main Room');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [pendingInvite, setPendingInvite] = useState<any>(null);
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [handsRaised, setHandsRaised] = useState<any>({});
  const [maximizedPeerId, setMaximizedPeerId] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<any[]>([]);
  const [reactions, setReactions] = useState<any[]>([]);
  const [liveCaption, setLiveCaption] = useState('');
  const [notificationToasts, setNotificationToasts] = useState<{id: string, message: string, emoji?: string}[]>([]);
  const [raisedHandsLog, setRaisedHandsLog] = useState<{name: string, time: string}[]>([]);
  const [showHandLog, setShowHandLog] = useState(false);

  // Speech Translation State
  const [speechTranslationActive, setSpeechTranslationActive] = useState(false);
  const [fromLanguage, setFromLanguage] = useState('en-US'); // Default to English
  const [toLanguage, setToLanguage] = useState('hi-IN'); // Default to Hindi
  const [liveTranslation, setLiveTranslation] = useState('');
  const translationRecognitionRef = useRef<any>(null);
  const translationBufferRef = useRef<string>(""); // Buffer for speech-to-text before translation
  const [savedTranslations, setSavedTranslations] = useState<any[]>([]); // To store saved translations
  
  const [blockedUsersList, setBlockedUsersList] = useState<{id: string, name: string}[]>([]);
  const blockedUsersRef = useRef<Set<string>>(new Set());
  // PeerJS State
  const [myPeerId, setMyPeerId] = useState('');
  const peerInstance = useRef<any>(null);
  const dataConnectionsRef = useRef<{ [peerId: string]: any }>({});
  const mediaConnectionsRef = useRef<{ [peerId: string]: any }>({});

  const [participantsMutedByAdmin, setParticipantsMutedByAdmin] = useState<Set<string>>(new Set());
  const [isMutedByAdmin, setIsMutedByAdmin] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  // Updated Logic: Use state for Admin check to ensure re-renders
  const [participantsCameraMutedByAdmin, setParticipantsCameraMutedByAdmin] = useState<Set<string>>(new Set());
  const [isCameraMutedByAdmin, setIsCameraMutedByAdmin] = useState(false);
  const [isActuallyHost, setIsActuallyHost] = useState(false);

  // State for Remote Streams (Modified to allow Demo Users)
  const [remoteStreams, setRemoteStreams] = useState<any[]>([]);
  const normalizedSessionEmail = session?.user?.email?.trim().toLowerCase() || '';
  const canAccessHostControls = Boolean(normalizedSessionEmail);

  const broadcastToPeers = useCallback((message: any) => {
    Object.values(dataConnectionsRef.current).forEach(conn => {
        if (conn && conn.open) {
            try {
                conn.send(message);
            } catch (err) {
                console.error("Failed to send message to peer", err);
            }
        }
    });
  }, []);

  useEffect(() => {
    if (session?.user) {
      setCurrentUser(session.user);
      if (!prefilledFromLink) {
        setUserName(session.user.name || session.user.email || 'Guest');
        setUserEmail(session.user.email || '');
      }
    }

    // Load existing transcripts
    try {
      const storedData = localStorage.getItem('meeting_transcripts');
      if (storedData) {
        const parsed = JSON.parse(storedData);
        const formatted = parsed.map((t: any) => ({
          ...t,
          timestamp: new Date(t.createdAt)
        }));
        setTranscripts(formatted);
      }
    } catch (e) {
      console.error("Error loading transcripts", e);
    }

    // Load existing translations
    try {
      const storedData = localStorage.getItem('saved_translations');
      if (storedData) {
        const parsed = JSON.parse(storedData);
        setSavedTranslations(parsed);
      }
    } catch (e) {
      console.error("Error loading translations", e);
    }

    // Load existing score history
    try {
      const storedScores = localStorage.getItem('meeting_score_store');
      if (storedScores) {
        setScoreEntries(JSON.parse(storedScores));
      }
    } catch (e) {
      console.error("Error loading score store", e);
    }

    // Generate Unique Meeting ID logic
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const idFromUrl = params.get('id');

      if (idFromUrl) {
        setMeetingId(idFromUrl);
        setShareableLink(window.location.href);
      } else {
        // Generate random unique ID (e.g., abc-123-xyz)
        const segment = () => Math.random().toString(36).substr(2, 3);
        const newId = `${segment()}${segment()}-${segment()}${segment()}-${segment()}${segment()}`;
        setMeetingId(newId);
        const newUrl = `${window.location.origin}${window.location.pathname}?id=${newId}`;
        window.history.replaceState(null, '', `?id=${newId}`);
        setShareableLink(newUrl);
      }
    }
  }, [session, prefilledFromLink]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('meeting_score_store', JSON.stringify(scoreEntries));
    }
  }, [scoreEntries]);

  useEffect(() => {
    micOnRef.current = micOn;
    if (!micOn && transcriptionActive) {
      setLiveCaption('');
    }
  }, [micOn, transcriptionActive]);

  // Fetch meeting purpose from database
  useEffect(() => {
    if (meetingId && meetingId.startsWith('mtg-')) {
      // This means it's a created meeting link (has format: mtg-xxx-xxx or similar)
      const fetchMeetingPurpose = async () => {
        try {
          console.log('🔍 Fetching Purpose for Meeting:', meetingId);
          const response = await fetch(`/api/meeting/create?meetingId=${meetingId}`);
          if (response.ok) {
            const data = await response.json();
            if (data.meeting?.purpose) {
              console.log('✅ Purpose Found:', data.meeting.purpose);
              setPurpose(data.meeting.purpose);
            }
          }
        } catch (err) {
          console.log('Meeting details fetch skipped:', err);
        }
      };
      
      fetchMeetingPurpose();
    }
  }, [meetingId]);

  useEffect(() => {
    if (!(meetingId && meetingId.startsWith('mtg-'))) {
      setMeetingPassword('');
      setMeetingPasswordInput('');
      setPrefilledFromLink(false);
      setCreatedMeetingExists(null);
      setCreatedByEmail('');
      return;
    }

    const fetchMeetingDetails = async () => {
      try {
        const response = await fetch(`/api/meeting/create?meetingId=${meetingId}`);
        if (!response.ok) {
          setCreatedMeetingExists(false);
          setPrefilledFromLink(false);
          setMeetingPassword('');
          return;
        }

        const data = await response.json();
        const meeting = data.meeting;

        if (meeting?.purpose) setPurpose(meeting.purpose);
        if (meeting?.adminName) setUserName(meeting.adminName);
        if (meeting?.adminEmail) setUserEmail(meeting.adminEmail);
        setCreatedByEmail(meeting?.adminEmail || '');
        setMeetingPassword(meeting?.meetingPassword || '');
        setPrefilledFromLink(Boolean(meeting?.adminName || meeting?.adminEmail || meeting?.purpose));
        setCreatedMeetingExists(true);
      } catch (error) {
        console.log('Meeting detail prefill skipped:', error);
        setCreatedMeetingExists(false);
        setCreatedByEmail('');
      }
    };

    fetchMeetingDetails();
  }, [meetingId]);

  // Handle Recording Logic
  useEffect(() => {
    if (recording) {
      if (localStream) {
        try {
          recordingStartTimeRef.current = Date.now();

          const participantStreams: Array<{ id: string; name: string; stream: MediaStream }> = [];

          const localAudioTrack = localStream.getAudioTracks()[0];
          if (localAudioTrack) {
            participantStreams.push({
              id: myPeerId || 'local-user',
              name: userName || 'You',
              stream: new MediaStream([localAudioTrack])
            });
          }

          remoteStreams.forEach(remoteStream => {
            const remoteTracks = remoteStream.stream.getAudioTracks();
            if (remoteTracks.length > 0) {
              participantStreams.push({
                id: remoteStream.id,
                name: userNames[remoteStream.id] || `Participant ${remoteStream.id}`,
                stream: new MediaStream([remoteTracks[0]])
              });
            }
          });

          const existingRecorderIds = new Set(Object.keys(individualRecorderRefs.current));
          const streamsToRecord = participantStreams.filter(({ id }) => !existingRecorderIds.has(id));

          streamsToRecord.forEach(({ id, name, stream }) => {
            const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            const chunks: Blob[] = [];
            individualRecorderRefs.current[id] = { recorder, chunks };

            recorder.ondataavailable = (event) => {
              if (event.data.size > 0) {
                chunks.push(event.data);
              }
            };

            recorder.onstop = async () => {
              const blob = new Blob(chunks, { type: 'audio/webm' });
              const timestamp = new Date();

              const localRecEntry = {
                id: `rec-${id}-${Date.now()}`,
                email: `${name} (Individual)`,
                blob,
                timestamp
              };
              setRecordings(prev => [localRecEntry, ...prev]);

              try {
                const reader = new FileReader();
                reader.onload = async (e) => {
                  const base64Data = e.target?.result as string;
                  const recordingName = `Individual Recording - ${name} - ${timestamp.toLocaleString()}`;

                  try {
                    const response = await fetch('/api/meeting/recordings', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        meetingId,
                        recordingName,
                        recordingType: 'individual',
                        recordedBy: name,
                        duration: Math.round((Date.now() - (recordingStartTimeRef.current || Date.now())) / 1000),
                        recordingData: base64Data,
                        recordedAt: timestamp.toISOString(),
                        participantId: id
                      })
                    });

                    if (response.ok) {
                      const result = await response.json();
                      console.log('✅ Recording saved to MongoDB:', result.recordingId);
                      addToast('✅ Recording saved to server', '📁');
                      if (result.transcript) {
                        addToast('📝 Whisper transcript created', '✅');
                      } else {
                        addToast('🔊 Recording saved, transcription may not be available yet', 'ℹ️');
                      }
                    } else {
                      console.error('⚠️ Recording save failed:', response.statusText);
                      addToast('Recording save failed', '❌');
                    }
                  } catch (err) {
                    console.error('❌ Recording API error:', err);
                    addToast('Recording API error', '❌');
                  }
                };
                reader.readAsDataURL(blob);
              } catch (err) {
                console.error("Failed to prepare recording for server:", err);
              }
            };

            recorder.start(1000);
          });

          if (streamsToRecord.length > 0) {
            console.log('🎙️ Individual audio recording started for', streamsToRecord.map(p => p.name).join(', '));
          }

          if (recordingMode !== 'individual') {
            if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
              // Create AudioContext to combine all audio streams
              const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
              const destination = audioCtx.createMediaStreamDestination();

              const localAudioTracks = localStream.getAudioTracks();
              if (localAudioTracks.length > 0) {
                const localAudioSource = audioCtx.createMediaStreamSource(new MediaStream([localAudioTracks[0]]));
                localAudioSource.connect(destination);
              }

              remoteStreams.forEach(remoteStream => {
                const remoteTracks = remoteStream.stream.getAudioTracks();
                if (remoteTracks.length > 0) {
                  const remoteAudioSource = audioCtx.createMediaStreamSource(new MediaStream([remoteTracks[0]]));
                  remoteAudioSource.connect(destination);
                }
              });

              const audioOnlyStream = destination.stream;
              const recorder = new MediaRecorder(audioOnlyStream, { mimeType: 'audio/webm' });
              mediaRecorderRef.current = recorder;
              chunksRef.current = [];

              recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                  chunksRef.current.push(event.data);
                }
              };

              recorder.onstop = async () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const timestamp = new Date();
                const localRecEntry = {
                  id: `rec-${Date.now()}`,
                  email: `${userName} (Group Session)`,
                  blob,
                  timestamp
                };
                setRecordings(prev => [localRecEntry, ...prev]);

                try {
                  const reader = new FileReader();
                  reader.onload = async (e) => {
                    const base64Data = e.target?.result as string;
                    try {
                      const response = await fetch('/api/meeting/recordings', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          meetingId,
                          recordingName: `Group Recording - ${userName} - ${timestamp.toLocaleString()}`,
                          recordingType: 'meeting',
                          recordedBy: userName,
                          duration: Math.round((Date.now() - (recordingStartTimeRef.current || Date.now())) / 1000),
                          recordingData: base64Data,
                          recordedAt: timestamp.toISOString()
                        })
                      });

                      if (response.ok) {
                        const result = await response.json();
                        console.log('✅ Recording saved to MongoDB:', result.recordingId);
                        addToast('✅ Recording saved to server', '📁');
                        if (result.transcript) {
                          addToast('📝 Whisper transcript created', '✅');
                        } else {
                          addToast('🔊 Recording saved, transcription may not be available yet', 'ℹ️');
                        }
                      } else {
                        console.error('⚠️ Recording save failed:', response.statusText);
                        addToast('Recording save failed', '❌');
                      }
                    } catch (err) {
                      console.error('❌ Recording API error:', err);
                      addToast('Recording API error', '❌');
                    }
                  };
                  reader.readAsDataURL(blob);
                } catch (err) {
                  console.error("Failed to prepare recording for server:", err);
                }
              };

              recorder.start(1000); // Collect 1s chunks
              console.log('�️ Audio recording started - All participants audio being recorded');
            }
          }
        } catch (err) {
          console.error("Failed to start recording:", err);
          setRecording(false);
        }
      }
    } else {
      if (recordingMode === 'individual') {
        Object.values(individualRecorderRefs.current).forEach(({ recorder }) => {
          if (recorder && recorder.state !== 'inactive') {
            recorder.stop();
          }
        });
        individualRecorderRefs.current = {};
      } else if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    }
  }, [recording, localStream, remoteStreams, recordingMode, userName, meetingId, userNames, myPeerId]);

  // Attendance Tracking - Majboot logic dashboard data sync ke liye
  useEffect(() => {
    if (hasJoined && meetingId && (userName || userEmail)) {
      const trackAttendance = async (action: 'join' | 'leave') => {
        const payload = {
          meetingId,
          userName,
          userEmail,
          purpose: purpose || 'General Meeting',
          timestamp: new Date().toISOString(),
          action
        };

        try {
          if (action === 'join') {
            await fetch('/api/meeting/attendance', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
          } else {
            // keepalive use karne se browser tab close hone par bhi request poori karta hai
            await fetch('/api/meeting/attendance', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
              keepalive: true
            });
          }
        } catch (err) { console.error("Tracking Error:", err); }
      };

      trackAttendance('join');
      
      const handleUnload = () => { trackAttendance('leave'); };
      window.addEventListener('beforeunload', handleUnload);

      return () => { 
          window.removeEventListener('beforeunload', handleUnload);
          trackAttendance('leave'); 
      };
    }
  }, [hasJoined, meetingId, userName, userEmail, purpose]);

  const addToast = (message: string, emoji?: string) => {
    const id = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setNotificationToasts(prev => [...prev, { id, message, emoji }]);
    setTimeout(() => {
      setNotificationToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const clearTranscriptionDisplay = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error("Error stopping recognition:", err);
      }
      recognitionRef.current = null;
    }
    setTranscriptionActive(false);
    setTranscriptionMode(null);
    setLiveCaption('');
    transcriptBufferRef.current = "";
    individualBuffersRef.current = {};
  }, []);

  // Speech Translation Logic
  useEffect(() => {
    if (speechTranslationActive) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert("Speech Recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.");
        setSpeechTranslationActive(false);
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = fromLanguage === 'auto' ? 'en-US' : fromLanguage; // Use a default if auto, actual auto-detection is complex

      recognition.onstart = () => {
        console.log("Speech translation recognition started.");
        translationBufferRef.current = "";
        setLiveTranslation("");
      };

      recognition.onresult = async (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (finalTranscript) {
          translationBufferRef.current += finalTranscript + " ";
          const translated = await mockTranslate(finalTranscript, fromLanguage, toLanguage);
          setLiveTranslation(translated);
          // Broadcast live translation to others
          broadcastToPeers({ type: 'live_translation_update', payload: translated });
        } else if (interimTranscript) {
          // Optionally show interim results, but for translation, final is better
          // const translated = await mockTranslate(interimTranscript, fromLanguage, toLanguage);
          // setLiveTranslation(translated);
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Translation Error:", event.error);
        if (event.error === 'network') {
          alert("Speech translation network error. Please check your internet connection.");
        } else if (event.error === 'not-allowed') {
          alert("Speech translation permission denied. Please allow microphone access.");
        }
        // Attempt to restart if it's not a permanent error
        if (event.error !== 'not-allowed' && event.error !== 'service-not-allowed') {
          recognition.stop();
        }
      };

      recognition.onend = () => {
        console.log("Speech translation recognition ended.");
        if (speechTranslationActive && translationRecognitionRef.current) {
          // Restart recognition if still active
          try {
            translationRecognitionRef.current.start();
          } catch (err) {
            console.error("Error restarting speech translation:", err);
          }
        }
      };

      try {
        recognition.start();
        translationRecognitionRef.current = recognition;
      } catch (err) {
        console.error("Failed to start speech translation:", err);
        setSpeechTranslationActive(false);
      }
    } else {
      if (translationRecognitionRef.current) {
        translationRecognitionRef.current.stop();
        translationRecognitionRef.current = null;
      }
      setLiveTranslation("");
      translationBufferRef.current = "";
    }

    return () => {
      if (translationRecognitionRef.current) {
        translationRecognitionRef.current.stop();
        translationRecognitionRef.current = null;
      }
    };
  }, [speechTranslationActive, fromLanguage, toLanguage, broadcastToPeers]);

  // Mock Translation Function (Replace with actual API call)
  const mockTranslate = async (text: string, fromLang: string, toLang: string): Promise<string> => {
    console.log(`Translating "${text}" from ${fromLang} to ${toLang}`);
    // In a real app, this would be an API call to Google Translate, DeepL, etc.
    // For now, a simple mock:
    if (toLang === 'hi-IN' && fromLang === 'en-US') {
      if (text.toLowerCase().includes('hello')) return 'नमस्ते';
      if (text.toLowerCase().includes('how are you')) return 'आप कैसे हैं?';
      if (text.toLowerCase().includes('thank you')) return 'धन्यवाद';
    } else if (toLang === 'en-US' && fromLang === 'hi-IN') {
      if (text.toLowerCase().includes('नमस्ते')) return 'Hello';
      if (text.toLowerCase().includes('आप कैसे हैं')) return 'How are you?';
      if (text.toLowerCase().includes('धन्यवाद')) return 'Thank you';
    }
    return `[Translated to ${toLang}]: ${text}`; // Fallback
  };

  const saveTranslation = useCallback(async () => {
    if (!translationBufferRef.current) {
      alert("No translation to save.");
      return;
    }
    const newTranslation = {
      id: Date.now().toString(),
      meetingId: meetingId,
      title: `Speech Translation - ${new Date().toLocaleString()}`,
      content: translationBufferRef.current,
      fromLanguage: fromLanguage,
      toLanguage: toLanguage,
      createdAt: new Date().toISOString()
    };

    try {
      // REPLACEMENT: Save to MongoDB via API
      await fetch('/api/dashboard/save-translation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTranslation)
      });
      setSavedTranslations(prev => [newTranslation, ...prev]);
      alert("Translation saved successfully!");
    } catch (err) {
      console.error("Failed to save translation:", err);
      alert("Failed to save translation.");
    }
  }, [meetingId, fromLanguage, toLanguage]);

  const stopTranscription = useCallback(async () => {
    if (!transcriptionActive || isStoppingTranscriptionRef.current) {
      return;
    }

    isStoppingTranscriptionRef.current = true;

    if (isActuallyHost) {
      broadcastToPeers({ type: 'stop_transcription' });
    }

    if (recognitionRef.current) {
      const currentRecognition = recognitionRef.current;
      currentRecognition.onend = null;
      try {
        currentRecognition.stop();
      } catch (err) {
        console.warn('Error stopping recognition:', err);
      }
      recognitionRef.current = null;
    }

    const endTime = new Date();
    const currentMode = transcriptionMode || 'group';
    const startTime = recordingStartTimeRef.current || endTime.getTime();

    const formatTranscriptContent = (type: string, startTimeMs: number, endTimeDate: Date, text: string) => {
      const start = new Date(startTimeMs);
      return `-------------------------------------------
MEETING TRANSCRIPT (${type.toUpperCase()})
-------------------------------------------
Meeting ID: ${meetingId}
Date: ${endTimeDate.toLocaleDateString()}
Start Time: ${start.toLocaleTimeString()}
End Time: ${endTimeDate.toLocaleTimeString()}
Generated By: ${userName}
-------------------------------------------

${text || "[No speech detected during this session]"}

-------------------------------------------
END OF TRANSCRIPT
-------------------------------------------`;
    };

    try {
      if (currentMode === 'group') {
        const content = formatTranscriptContent('Group', startTime, endTime, transcriptBufferRef.current);

        const entry = {
          id: `group-${Date.now()}`,
          content,
          timestamp: endTime,
          createdAt: endTime.toISOString()
        };

        const translationEntry = {
          id: entry.id,
          content,
          fromLanguage: 'Speech',
          toLanguage: 'Group Transcript',
          createdAt: endTime.toISOString()
        };
        setSavedTranslations(prev => [translationEntry, ...prev]);

        const transcriptEntry = { ...entry, content };
        setTranscripts(prev => [transcriptEntry, ...prev]);

        const existing = JSON.parse(localStorage.getItem('saved_translations') || '[]');
        localStorage.setItem('saved_translations', JSON.stringify([translationEntry, ...existing]));

        const existingTranscripts = JSON.parse(localStorage.getItem('meeting_transcripts') || '[]');
        localStorage.setItem('meeting_transcripts', JSON.stringify([transcriptEntry, ...existingTranscripts]));

        await fetch('/api/meeting/transcriptions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            meetingId,
            transcriptionName: `Group Transcript - ${endTime.toLocaleString()}`,
            transcriptionType: 'group',
            transcriptionContent: content,
            transcribedBy: 'System',
            duration: 0
          })
        });

        alert(`Group Transcription saved to "Translations Store" & "Transcripts" panels.`);
      } else {
        const userIds = Object.keys(individualBuffersRef.current);

        if (userIds.length === 0) {
          console.log('No individual speech data captured.');
        }

        for (const uid of userIds) {
          const participantName = userNames[uid] || uid;
          const content = formatTranscriptContent(`Individual - ${participantName}`, startTime, endTime, individualBuffersRef.current[uid]);

          const entry = {
            id: `ind-${uid}-${Date.now()}`,
            content,
            timestamp: endTime,
            createdAt: endTime.toISOString()
          };

          const translationEntry = {
            id: entry.id,
            content,
            fromLanguage: 'Speech',
            toLanguage: `Transcript (${participantName})`,
            createdAt: endTime.toISOString()
          };
          setSavedTranslations(prev => [translationEntry, ...prev]);

          const transcriptEntry = { ...entry, content };
          setTranscripts(prev => [transcriptEntry, ...prev]);

          const existing = JSON.parse(localStorage.getItem('saved_translations') || '[]');
          localStorage.setItem('saved_translations', JSON.stringify([translationEntry, ...existing]));

          const existingTranscripts = JSON.parse(localStorage.getItem('meeting_transcripts') || '[]');
          localStorage.setItem('meeting_transcripts', JSON.stringify([transcriptEntry, ...existingTranscripts]));

          await fetch('/api/meeting/transcriptions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              meetingId,
              transcriptionName: `Personal Transcript - ${participantName}`,
              transcriptionType: 'individual',
              transcriptionContent: content,
              transcribedBy: participantName,
              duration: 0
            })
          });

          setTranscripts(prev => [entry, ...prev]);
        }

        alert(`Individual Transcriptions saved! Har member ka apna alag page ban gaya hai.`);
      }
    } catch (err) {
      console.error('Failed to save transcript:', err);
    } finally {
      setTranscriptionActive(false);
      setTranscriptionMode(null);
      transcriptBufferRef.current = '';
      individualBuffersRef.current = {};
      setLiveCaption('');
      isStoppingTranscriptionRef.current = false;
    }
  }, [broadcastToPeers, isActuallyHost, transcriptionActive, transcriptionMode, meetingId, userName, userNames, setSavedTranslations, setTranscripts, setTranscriptionActive, setTranscriptionMode, setLiveCaption]);

  const handleTranscribeToggle = useCallback(async (mode: 'group' | 'individual') => {
    if (transcriptionActive) {
      await stopTranscription();
      return;
    }

    if (isActuallyHost) {
      broadcastToPeers({ type: 'start_transcription', payload: { mode } });
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = transcriptionLanguage;

    recognition.onstart = () => {
      const startTime = new Date();
      recordingStartTimeRef.current = startTime.getTime();
      const currentName = userName || 'Guest';

      if (mode === 'group' && transcriptBufferRef.current === '') {
        transcriptBufferRef.current = `--- Group Session Started at ${startTime.toLocaleTimeString()} ---\n\n`;
      }
    };

    recognition.onresult = (event: any) => {
      if (!micOnRef.current) {
        return;
      }
      let interimContent = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const result = event.results[i];
        if (result && result[0]) {
          const transcriptText = result[0].transcript;
          if (typeof transcriptText === 'undefined' || transcriptText === null) continue;

          if (result.isFinal) {
            const currentName = userName || 'Guest';
            const time = new Date().toLocaleTimeString('en-US', {
              hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
            });
            const line = `[${time}] ${currentName}: ${transcriptText.trim()}\n\n`;

            if (mode === 'group') {
              transcriptBufferRef.current += line;
            } else {
              const myId = myPeerId || 'local-user';
              if (!individualBuffersRef.current[myId]) individualBuffersRef.current[myId] = '';
              individualBuffersRef.current[myId] += line;
            }

            setLiveCaption(`${currentName}: ${transcriptText}`);
            broadcastToPeers({ type: 'transcript_chunk', payload: { line, userId: myPeerId || 'local-user', userName: currentName, mode, text: transcriptText } });
          } else {
            interimContent += transcriptText;
          }
        }
      }
      if (interimContent) setLiveCaption(interimContent);
    };

    recognition.onerror = (event: any) => {
      if (event.error === 'no-speech') {
        console.log('No speech detected, recognition will restart automatically.');
        return;
      }
      console.error('Speech Recognition Error:', event.error);
    };

    recognition.onend = () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (err) {
          console.error('Error restarting transcription:', err);
        }
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setTranscriptionActive(true);
      setTranscriptionMode(mode);
      if (isActuallyHost) alert('Live transcription started. Speak into your microphone.');
    } catch (err) {
      console.error('Failed to start transcription:', err);
    }
  }, [broadcastToPeers, isActuallyHost, transcriptionActive, transcriptionLanguage, userName, setTranscriptionActive, setTranscriptionMode]);

  const computeScoreEntries = useCallback((topic: string, rawTranscript?: string) => {
    const rawText = rawTranscript?.trim() || transcriptBufferRef.current.trim() || Object.values(individualBuffersRef.current).join('\n\n').trim();
    const normalizedTopic = topic.trim().toLowerCase();
    const keywords = normalizedTopic.split(/\W+/).filter(Boolean);
    const allSpeakers = new Set<string>();
    const speakerData: Record<string, { words: number; matches: number; spoken: string }> = {};

    const addSpeakerLine = (name: string, sentence: string) => {
      const words = sentence.split(/\s+/).filter(Boolean).length;
      const sentenceLower = sentence.toLowerCase();
      const matches = keywords.reduce((sum, keyword) => {
        const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\b`, 'gi');
        const count = (sentenceLower.match(regex) || []).length;
        return sum + count;
      }, 0);

      if (!speakerData[name]) {
        speakerData[name] = { words: 0, matches: 0, spoken: '' };
      }
      speakerData[name].words += words;
      speakerData[name].matches += matches;
      speakerData[name].spoken += sentence.trim() ? `${sentence.trim()} ` : '';
      allSpeakers.add(name);
    };

    rawText.split(/\n+/).forEach((line) => {
      const match = line.match(/^\[.*?\]\s*(.+?):\s*(.*)$/);
      if (match) {
        addSpeakerLine(match[1].trim(), match[2].trim());
      } else {
        const cleaned = line.trim();
        if (cleaned) addSpeakerLine('Unknown', cleaned);
      }
    });

    participants.forEach((id) => {
      allSpeakers.add(userNames[id] || id);
    });
    if (userName) allSpeakers.add(userName);

    return Array.from(allSpeakers).map((name) => {
      const data = speakerData[name] || { words: 0, matches: 0, spoken: '' };
      const baseScore = data.words > 0 ? Math.round((data.matches / data.words) * 100) : 0;
      const score = Math.min(100, Math.round(Math.max(baseScore, data.matches * 10)));

      return {
        id: `${name.replace(/\s+/g, '-')}-${Date.now()}`,
        participantName: name,
        topic,
        relevanceScore: score,
        matchedWords: data.matches,
        totalWords: data.words,
        details: data.spoken.trim(),
        timestamp: new Date().toISOString(),
      };
    });
  }, [participants, userName, userNames]);

  const handleStartScoreSession = useCallback((topic: string) => {
    setScoreSessionTopic(topic);
    setScoreSessionActive(true);

    if (!transcriptionActive) {
      handleTranscribeToggle('group');
      setScoreStartedByTool(true);
    } else {
      setScoreStartedByTool(false);
      addToast(`Score session started for "${topic}"`, '🎯');
    }
  }, [handleTranscribeToggle, transcriptionActive, addToast]);

  const handleStopScoreSession = useCallback(async () => {
    const currentText = transcriptBufferRef.current.trim() ||
      Object.values(individualBuffersRef.current).join('\n\n').trim();

    if (!scoreSessionTopic.trim()) {
      addToast('Score topic is missing.', '⚠️');
      return;
    }

    if (!currentText) {
      addToast('No transcript data available for scoring.', '⚠️');
      setScoreSessionActive(false);
      setScoreSessionTopic('');
      if (scoreStartedByTool && transcriptionActive) {
        handleTranscribeToggle(transcriptionMode || 'group');
      }
      return;
    }

    try {
      const response = await fetch('/api/meeting/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: scoreSessionTopic, transcript: currentText }),
      });

      const data = await response.json();
      if (response.ok && data.scores?.length) {
        const entries = data.scores.map((entry: any) => ({
          id: `${entry.participantName.replace(/\s+/g, '-')}-${Date.now()}`,
          participantName: entry.participantName,
          topic: scoreSessionTopic,
          relevanceScore: entry.relevanceScore,
          matchedWords: entry.matchedWords,
          totalWords: entry.totalWords,
          details: entry.details,
          timestamp: new Date().toISOString(),
        }));

        setScoreEntries((prev) => [...entries, ...prev]);
        addToast(`Score saved for topic "${scoreSessionTopic}"`, '🏆');
      } else {
        addToast(data.error || 'Failed to compute score.', '⚠️');
      }
    } catch (error) {
      console.error('Score API error:', error);
      addToast('Score API failed, using local score fallback.', '⚠️');
      const entries = computeScoreEntries(scoreSessionTopic, currentText);
      if (entries.length > 0) {
        setScoreEntries((prev) => [...entries, ...prev]);
        addToast(`Score saved locally for topic "${scoreSessionTopic}"`, '🏆');
      }
    }

    setScoreSessionActive(false);
    setScoreSessionTopic('');

    if (scoreStartedByTool && transcriptionActive) {
      handleTranscribeToggle(transcriptionMode || 'group');
    }
  }, [computeScoreEntries, scoreSessionTopic, transcriptionActive, scoreStartedByTool, handleTranscribeToggle, transcriptionMode, addToast]);

  const stopMeeting = useCallback(() => {
    if (transcriptionActive) {
      handleTranscribeToggle('group');
    }
    if (localStream) localStream.getTracks().forEach(track => track.stop());
    setHasJoined(false);
    setTranscriptionActive(false);
    
    // Destroy Peer Connection
    if (peerInstance.current) {
      peerInstance.current.destroy();
      peerInstance.current = null;
    }
    setRemoteStreams([]); // Clear remote streams
  }, [transcriptionActive, localStream, handleTranscribeToggle]);

  // Meeting Timer Countdown
  useEffect(() => {
    if (meetingTimerIntervalRef.current) {
      clearInterval(meetingTimerIntervalRef.current);
    }

    if (meetingEndTime) {
      meetingTimerIntervalRef.current = setInterval(() => {
        const remaining = Math.max(0, Math.round((meetingEndTime - Date.now()) / 1000));
        setMeetingTimeRemaining(remaining);

        if (remaining <= 0) {
          if (meetingTimerIntervalRef.current) {
            clearInterval(meetingTimerIntervalRef.current);
          }
          alert("The meeting time has ended.");
          stopMeeting();
          setMeetingEndTime(null);
        }
      }, 1000);
    } else {
      setMeetingTimeRemaining(null);
    }

    return () => { if (meetingTimerIntervalRef.current) clearInterval(meetingTimerIntervalRef.current); };
  }, [meetingEndTime, stopMeeting]);

  const startCamera = async (): Promise<MediaStream | null> => {
    try {
      console.log('📷 Starting camera...');
      
      // Strategy: Try with relaxed constraints first, then fallback to even more relaxed
      let stream: MediaStream | null = null;
      let lastError: any = null;

      // Attempt 1: Preferred constraints
      try {
        const constraints: MediaStreamConstraints = {
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          },
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
        };
        
        stream = await Promise.race([
          navigator.mediaDevices.getUserMedia(constraints),
          new Promise<never>((_, reject) => 
            setTimeout(() => reject(new Error('getUserMedia timeout')), 15000)
          )
        ]);
      } catch (e) {
        lastError = e;
        console.warn('⚠️ Preferred constraints failed, trying minimal constraints...', e);
        
        // Attempt 2: Minimal constraints (video true, audio true)
        try {
          const minimalConstraints: MediaStreamConstraints = {
            video: true,
            audio: true
          };
          
          stream = await Promise.race([
            navigator.mediaDevices.getUserMedia(minimalConstraints),
            new Promise<never>((_, reject) => 
              setTimeout(() => reject(new Error('getUserMedia timeout')), 15000)
            )
          ]);
        } catch (e2) {
          lastError = e2;
          console.warn('⚠️ Minimal constraints failed too...', e2);
          throw lastError;
        }
      }

      if (!stream) {
        throw new Error("Failed to obtain media stream");
      }
      
      console.log('✅ Camera permission granted. Stream tracks:', stream.getTracks().length);
      
      // Verify stream has valid tracks
      if (stream.getTracks().length === 0) {
        throw new Error("getUserMedia returned stream with no tracks");
      }

      // Ensure tracks are enabled explicitly to prevent black frames
      stream.getVideoTracks().forEach(t => {
        t.enabled = true;
        console.log('📹 Video track enabled:', t.getSettings());
      });
      stream.getAudioTracks().forEach(t => {
        t.enabled = true;
        console.log('🎤 Audio track enabled');
      });

      setLocalStream(stream);
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // Ensure video plays
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(e => {
            if (e.name !== 'AbortError') {
              console.warn("Initial video play failed:", e.message);
            }
          });
        }
      }
      console.log('✅ Camera started successfully');
      return stream;
    } catch (err: any) {
      console.error("❌ Error accessing media devices.", err);
      if (err.name === 'NotAllowedError') {
        alert("Permission denied. Please allow camera and microphone access to join the meeting.");
      } else if (err.name === 'NotFoundError') {
        alert("No camera or microphone found.");
      } else if (err.message?.includes('timeout')) {
        alert("Timeout accessing camera/microphone. Please check your device permissions and try again.");
      } else {
        alert("Failed to access media devices: " + err.message);
      }
      return null;
    }
  };

  // Helper to force name broadcast
  const broadcastMyName = () => {
      if (userName && myPeerId) {
         broadcastToPeers({ type: 'update_name', payload: { id: myPeerId, name: userName } });
      }
  };

  const joinMeeting = async () => {
    if (isJoining) return;
    if (userName.trim() && userEmail.trim()) {
      // Basic email validation
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)) {
        alert('Please enter a valid email address (Gmail)');
        return;
      }

      if (meetingId.startsWith('mtg-') && createdMeetingExists === false) {
        alert('This meeting link has been deleted by the host');
        return;
      }

      if (meetingPassword && meetingPasswordInput.trim() !== meetingPassword) {
        alert('Please enter the correct meeting password');
        return;
      }

      setIsJoining(true);
      // Wait for camera to start before connecting
      const stream = await startCamera();
      
      if (!stream) {
        setIsJoining(false);
        return;
      }

      setHasJoined(true); // Set hasJoined to true after successful camera start
      setParticipants(prev => {
        if (prev.includes('local-user')) return prev;
        return [...prev, 'local-user'];
      });
      setUserNames(prev => ({ ...prev, 'local-user': userName }));
      
      // Initialize Real Video Calling via PeerJS
      initializePeerConnection(stream);
    } else {
      alert('Please enter both your name and email to join');
    }
  };

  const handleSendMessage = (msg: string | { text: string; attachment?: any }) => {
    const messageObject = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId: myPeerId || 'local-user',
        timestamp: new Date().toISOString(),
        ...(typeof msg === 'string' ? { text: msg } : msg)
    };

    setMessages(prev => [...prev, messageObject]);
    broadcastToPeers({ type: 'chat_message', payload: messageObject });
  };

  const handleEditMessage = (messageId: string, newText: string) => {
    setMessages(prev => prev.map(m => 
        m.id === messageId ? { ...m, text: newText, isEdited: true } : m
    ));
    broadcastToPeers({ type: 'edit_message', payload: { messageId, newText } });
  };

  const handleDeleteMessage = (messageId: string) => {
    setMessages(prev => prev.filter(m => m.id !== messageId));
    broadcastToPeers({ type: 'delete_message', payload: { messageId } });
  };

  const handleSendPoll = (question: string, options: string[]) => {
    const optionsText = options.map((opt, index) => `${index + 1}. ${opt}`).join('\n');
    const pollMessage = `Poll\n\nQuestion: ${question}\n\nOptions:\n${optionsText}`;
    handleSendMessage(pollMessage);
  };

  const handleAskQuestion = (question: string) => {
    const qaMessage = `Q&A Question\n\n${question}`;
    handleSendMessage(qaMessage);
  };

  // Function to initialize PeerJS
  const initializePeerConnection = async (stream: MediaStream) => {
    try {
      // Dynamically import PeerJS (Next.js server-side fix)
      const { default: Peer } = await import('peerjs');
      
      // Create a unique ID for the Host based on Meeting ID
      const hostId = `mtg-${meetingId}-host`;

      // CONFIGURATION: STUN + TURN servers for all networks (including hotspot/corporate)
      const peerConfig = {
        secure: true, // Fix for Ngrok/HTTPS
        config: {
          iceServers: [
            // STUN servers (free, for direct P2P)
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
            { urls: 'stun:stun2.l.google.com:19302' },
            { urls: 'stun:stun3.l.google.com:19302' },
            { urls: 'stun:stun4.l.google.com:19302' },
            { urls: 'stun:global.stun.twilio.com:3478' },
            { urls: 'stun:stun.services.mozilla.com' },
            { urls: 'stun:stun.ekiga.net' },
            { urls: 'stun:stun.voipstunt.com' }
          ],
          iceTransportPolicy: 'all',
          iceCandidatePoolSize: 10,
          bundlePolicy: 'max-bundle'
        }
      };

      // HELPER: Handle Incoming/Outgoing Data Connections (Name Exchange)
      const handleDataConnection = (conn: any) => {
          // Block Check
          if (conn.metadata?.name && blockedUsersRef.current.has(conn.metadata.name)) {
             conn.close();
             return;
          }

          dataConnectionsRef.current[conn.peer] = conn; // Store connection
          conn.on('close', () => {
              console.log(`Connection with ${conn.peer} closed`);
              delete dataConnectionsRef.current[conn.peer];
              setParticipants(prev => prev.filter(p => p !== conn.peer));
              setRemoteStreams(prev => prev.filter(s => s.id !== conn.peer));
              setUserNames(prev => {
                  const newNames = { ...prev };
                  delete newNames[conn.peer];
                  return newNames;
              });
          });

          // 1. Read Name from Metadata (Fastest)
          if (conn.metadata?.name) {
              setUserNames(prev => ({ ...prev, [conn.peer]: conn.metadata.name }));
              setParticipants(prev => {
                  if (!prev.includes(conn.peer)) {
                      // FIX: When host receives new guest connection, call them back
                      // and sync participant list
                      setTimeout(() => {
                          if (stream && !mediaConnectionsRef.current[conn.peer]) {
                              try {
                                  const callToGuest = peerInstance.current.call(conn.peer, stream, {
                                      metadata: { name: userName }
                                  });
                                  mediaConnectionsRef.current[conn.peer] = callToGuest;
                                  callToGuest.on('close', () => delete mediaConnectionsRef.current[conn.peer]);
                                  callToGuest.on('stream', (guestStream: MediaStream) => {
                                      setRemoteStreams(prev => {
                                          const index = prev.findIndex(p => p.id === conn.peer);
                                          if (index !== -1) {
                                              const newStreams = [...prev];
                                              newStreams[index] = { id: conn.peer, stream: guestStream };
                                              return newStreams;
                                          }
                                          return [...prev, { id: conn.peer, stream: guestStream }];
                                      });
                                  });
                              } catch (err) {
                                  console.error(`Error calling back guest ${conn.peer}:`, err);
                              }
                          }
                      }, 100);
                      
                      return [...prev, conn.peer];
                  }
                  return prev;
              });
          }

          // 2. Listen for Name Message (Backup)
          conn.on('data', (data: any) => {
              // RELAY LOGIC: If I am the Host, rebroadcast data to other participants
              // This ensures Guest A's actions are seen by Guest B, C, etc.
              if (peerInstance.current?.id === hostId) {
                  const relayTypes = [
                    'chat_message',
                    'reaction',
                    'hand_toggle',
                    'edit_message',
                    'delete_message',
                    'sync_breakout_rooms',
                    'update_name',
                    'transcript_chunk'
                  ];
                  if (relayTypes.includes(data?.type)) {
                      Object.values(dataConnectionsRef.current).forEach((otherConn: any) => {
                          if (otherConn.peer !== conn.peer && otherConn.open) {
                              otherConn.send(data);
                          }
                      });
                  }
              }

              switch (data?.type) {
                case 'breakout_invite':
                    if (data.roomId && data.roomName) {
                        if (data.isAutoJoin) {
                            // Auto-join without showing modal
                            switchRoom(data.roomId, data.roomName);
                            console.log(`Auto-joined ${data.roomName}`);
                        } else {
                            // Show invite modal for user to accept/reject
                            setPendingInvite({ roomId: data.roomId, roomName: data.roomName });
                        }
                    }
                    break;
                case 'chat_message':
                    if (data.payload) {
                        setMessages(prev => prev.find(m => m.id === data.payload.id) ? prev : [...prev, data.payload]);
                    }
                    break;
                case 'edit_message':
                    if (data.payload) {
                        setMessages(prev => prev.map(m => m.id === data.payload.messageId ? { ...m, text: data.payload.newText, isEdited: true } : m));
                    }
                    break;
                case 'delete_message':
                    if (data.payload) {
                        setMessages(prev => prev.filter(m => m.id !== data.payload.messageId));
                    }
                    break;
                case 'update_name':
                    if (data.payload?.id && data.payload?.name) {
                        setUserNames(prev => ({ ...prev, [data.payload.id]: data.payload.name }));
                        setParticipants(prev => prev.includes(data.payload.id) ? prev : [...prev, data.payload.id]);
                    }
                    break;
                case 'set_timer':
                    if (data.payload?.endTime) {
                        setMeetingEndTime(data.payload.endTime);
                    }
                    break;
                case 'cancel_timer':
                    setMeetingEndTime(null);
                    break;
                case 'sync_breakout_rooms':
                    if (data.payload) {
                        setBreakoutRooms(data.payload);
                    }
                    break;
        case 'transcript_chunk':
            if (data.payload) {
                const { line, userId, mode } = data.payload;
                if (mode === 'group') {
                    transcriptBufferRef.current += line;
                } else if (mode === 'individual') {
                    if (!individualBuffersRef.current[userId]) individualBuffersRef.current[userId] = "";
                    individualBuffersRef.current[userId] += line;
                }
                if (data.payload.text) {
                    const displayName = data.payload.userName || userNames[userId] || 'Participant';
                    setLiveCaption(`${displayName}: ${data.payload.text}`);
                }
            }
            break;
        case 'start_transcription':
            if (data.payload?.mode && !transcriptionActive) {
                handleTranscribeToggle(data.payload.mode);
            }
            break;
        case 'stop_transcription':
            if (transcriptionActive) {
                stopTranscription();
            } else {
                clearTranscriptionDisplay();
            }
            break;
                case 'admin_camera_control':
                    if (typeof data.payload?.cameraOn === 'boolean') {
                        const shouldBeOn = data.payload.cameraOn;
                        setIsCameraMutedByAdmin(!shouldBeOn);
                        
                        // वास्तव में कैमरा ट्रैक को बंद या चालू करना
                        if (localStream) {
                            localStream.getVideoTracks().forEach(t => t.enabled = shouldBeOn);
                        }
                        setCameraOn(shouldBeOn);

                        if (!shouldBeOn) {
                            addToast('Host disabled your camera', '🚫');
                        } else {
                            addToast('Host enabled your camera', '✅');
                        }
                    }
                    break;
                case 'host_controls_update':
                    if (data.payload) {
                        setHostControls(prev => ({ ...prev, ...data.payload }));
                    }
                    break;
                case 'kicked':
                    alert("You have been removed from the meeting.");
                    stopMeeting();
                    break;
                case 'blocked':
                    alert("You have been blocked by the host.");
                    stopMeeting();
                    break;
                case 'admin_mute_control':
                    if (typeof data.payload?.muted === 'boolean') {
                        const mustMute = data.payload.muted;
                        setIsMutedByAdmin(mustMute);
                        
                        // वास्तव में माइक ट्रैक को बंद या चालू करना
                        if (localStream) {
                            localStream.getAudioTracks().forEach(t => t.enabled = !mustMute);
                        }
                        const newMicOn = !mustMute;
                        micOnRef.current = newMicOn;
                        setMicOn(newMicOn);
                        if (!newMicOn && transcriptionActive) {
                          setLiveCaption('');
                        }
                        
                        if (mustMute) {
                            addToast('Host muted your microphone', '🔇');
                        } else {
                            addToast('Host unmuted your microphone', '🎤');
                        }
                    }
                    break;
                case 'hand_toggle':
                    if (data.payload) {
                        setHandsRaised(prev => ({ ...prev, [data.payload.userId]: data.payload.isRaised }));
                        if (data.payload.isRaised) {
                            addToast(`${data.payload.name} raised hand`);
                            const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                            setRaisedHandsLog(prev => [{ name: data.payload.name, time }, ...prev]);
                        }
                    }
                    break;
                case 'reaction':
                    if (data.payload) {
                        addToast(`${data.payload.name} sent ${data.payload.emoji}`, data.payload.emoji);
                        // Trigger visual effect
                        setReactions(prev => [...prev, {
                            id: Date.now(),
                            emoji: data.payload.emoji,
                            x: Math.random()
                        }]);
                    }
                    break;
                case 'sync_participants':
                    // FIX: When new participant joins, they receive list of all existing participants
                    if (data.payload?.participants && stream) {
                        console.log('Received participant list:', data.payload.participants);
                        // Update names from payload
                        if (data.payload.userNames) {
                            setUserNames(prev => ({ ...prev, ...data.payload.userNames }));
                        }
                        // Sync current host controls settings
                        if (data.payload.hostControls) {
                            setHostControls(data.payload.hostControls);
                        }
                        // Auto-start transcription if already active in meeting
                        if (data.payload.transcriptionActive && !transcriptionActive) {
                            handleTranscribeToggle(data.payload.transcriptionMode || 'group');
                        }

                        // Call each existing participant to get their video
                        const existingParticipants = data.payload.participants.filter((p: string) => p !== myPeerId);
                        for (const peerId of existingParticipants) {
                            if (!mediaConnectionsRef.current[peerId] && peerId !== myPeerId) {
                                try {
                                    const call = peerInstance.current.call(peerId, stream, {
                                        metadata: { name: userName }
                                    });
                                    mediaConnectionsRef.current[peerId] = call;
                                    call.on('close', () => delete mediaConnectionsRef.current[peerId]);
                                    call.on('stream', (remoteStream: MediaStream) => {
                                        setRemoteStreams(prev => {
                                            const index = prev.findIndex(p => p.id === peerId);
                                            if (index !== -1) {
                                                const newStreams = [...prev];
                                                newStreams[index] = { id: peerId, stream: remoteStream };
                                                return newStreams;
                                            }
                                            return [...prev, { id: peerId, stream: remoteStream }];
                                        });
                                        setParticipants(prev => {
                                            if (!prev.includes(peerId)) return [...prev, peerId];
                                            return prev;
                                        });
                                    });
                                } catch (err) {
                                    console.error(`Error calling ${peerId}:`, err);
                                }
                            }
                        }
                    }
                    break;
                default: // Fallback for original name-only messages
                    if (data?.name) {
                        setUserNames(prev => ({ ...prev, [conn.peer]: data.name }));
                        setParticipants(prev => !prev.includes(conn.peer) ? [...prev, conn.peer] : prev);
                    }
              }
          });

          // 3. Send Our Name & Sync Participants (Host broadcasts all online participants)
          const sendNameAndSync = () => {
              const currentPeerId = myPeerId || peerInstance.current?.id || 'local-user';
              // Always send a typed name update so other guests can learn this peer's display name
              conn.send({ type: 'update_name', payload: { id: currentPeerId, name: userName } });
              // Host: Send list of all participants to new joiner
              const allParticipants = Object.keys(mediaConnectionsRef.current).concat(Object.keys(dataConnectionsRef.current));
              const uniqueParticipants = Array.from(new Set(allParticipants)).filter(p => p !== conn.peer && p !== currentPeerId);
              const syncedNames = { ...userNames, [currentPeerId]: userName };
              conn.send({ 
                  type: 'sync_participants', 
                  payload: { 
                      participants: [currentPeerId, ...uniqueParticipants],
                      userNames: syncedNames,
                      hostControls: hostControls,
                      transcriptionActive: transcriptionActive,
                      transcriptionMode: transcriptionMode
                  } 
              });
          };
          if (conn.open) sendNameAndSync();
          else conn.on('open', sendNameAndSync);
      };

      // HELPER: Handle Incoming Calls (Video)
      const handleIncomingCall = (call: any) => {
          // Block Check
          if (call.metadata?.name && blockedUsersRef.current.has(call.metadata.name)) {
             call.close();
             return;
          }

          console.log(`📞 Incoming call from ${call.peer} (${call.metadata?.name})`);
          mediaConnectionsRef.current[call.peer] = call;
          call.on('close', () => {
              console.log(`❌ Call closed with ${call.peer}`);
              setRemoteStreams(prev => prev.filter(s => s.id !== call.peer));
              // Optionally cleanup participants if data connection isn't handling it
              if (!dataConnectionsRef.current[call.peer]) {
                setParticipants(prev => prev.filter(p => p !== call.peer));
                setUserNames(prev => {
                  const newNames = { ...prev };
                  delete newNames[call.peer];
                  return newNames;
                });
              }
              delete mediaConnectionsRef.current[call.peer];
          });
          
          // Add error handler for ICE/connection issues
          call.on('error', (err: any) => {
              console.error(`❌ Call error from ${call.peer}:`, err);
          });
          
          if (call.metadata?.name) {
              setUserNames(prev => ({ ...prev, [call.peer]: call.metadata.name }));
          }
          
          // FIX: Ensure stream is ready before answering
          if (!stream || stream.getTracks().length === 0) {
              console.warn("⏳ Stream not ready for incoming call. Retrying...");
              // Wait a moment and try again
              setTimeout(() => {
                  if (stream && stream.getTracks().length > 0) {
                      console.log(`✅ Stream ready, answering call from ${call.peer}`);
                      try {
                          call.answer(stream);
                      } catch (err) {
                          console.error("Error answering call (retry):", err);
                      }
                  } else {
                      console.warn(`⚠️ Still no stream, answering without it for ${call.peer}`);
                      try {
                          call.answer(); // Answer even without stream
                      } catch (err) {
                          console.error("Error answering call (no stream):", err);
                      }
                  }
              }, 2000); // Increased wait time for mobile devices to initialize camera
              return;
          }
          
          try {
              console.log(`✅ Answering call from ${call.peer}`);
              call.answer(stream);
          } catch (err) {
              console.error("Error answering call:", err);
          }
          
          call.on('stream', (remoteStream: MediaStream) => {
            console.log(`🎥 Received stream from ${call.peer}, tracks:`, remoteStream.getTracks().length);
            setRemoteStreams(prev => {
              const index = prev.findIndex(p => p.id === call.peer);
              if (index !== -1) {
                const newStreams = [...prev];
                newStreams[index] = { id: call.peer, stream: remoteStream };
                return newStreams;
              }
              return [...prev, { id: call.peer, stream: remoteStream }];
            });
            setParticipants(prev => {
              if (!prev.includes(call.peer)) return [...prev, call.peer];
              return prev;
            });
          });
      };
      
      // Try to become the Host
      // @ts-ignore
      const peer = new Peer(hostId, peerConfig);
      
      // Handle disconnection from signaling server
      peer.on('disconnected', () => {
        console.warn('Peer (Host) disconnected from signaling server. Attempting reconnect...');
        try {
          peer.reconnect();
        } catch (err) {
          console.error('Failed to reconnect:', err);
        }
      });

      peer.on('open', (id) => {
        console.log('You are the Host with ID:', id);
        setMyPeerId(id);
        setIsActuallyHost(true);
        
        // Persist Host Data
        void upsertDashboardParticipants([{
            userId: id,
            name: userName,
            email: userEmail,
            lastSeenAt: new Date().toISOString()
        }]);

        setParticipants(prev => {
            const clean = prev.filter(p => p !== 'local-user');
            if (clean.includes(id)) return clean;
            return [...clean, id];
        });
        setUserNames(prev => {
            const newNames = {...prev};
            delete newNames['local-user'];
            newNames[id] = userName;
            return newNames;
        });
        peerInstance.current = peer;
        
        peer.on('call', handleIncomingCall);
        peer.on('connection', handleDataConnection);
        
        // Broadcast our display name to all connected peers immediately
        broadcastMyName();
      });

      // If Host ID is taken, become a Guest and call the Host
      peer.on('error', (err: any) => {
        const message = err?.message || '';
        const isServerLost = err?.type === 'server-error' || err?.type === 'socket-error' || /lost connection to server/i.test(message);
        if (isServerLost) {
          console.warn('PeerJS signaling server connection lost. Retrying...');
          addToast('Meeting server disconnected, retrying...', '⚠️');
          setTimeout(() => {
            try {
              peer.reconnect();
            } catch (reconnectErr) {
              console.error('Peer reconnect failed:', reconnectErr);
            }
          }, 1500);
          return;
        }

        if (err.type === 'unavailable-id') {
          console.log('Host exists. Joining as Guest...');
          // @ts-ignore
          const guestPeer = new Peer(undefined, peerConfig); // Random ID for guest with STUN config
          
          // Handle guest disconnection from signaling server
          guestPeer.on('disconnected', () => {
            console.warn('Peer (Guest) disconnected from signaling server. Attempting reconnect...');
            addToast('Guest lost connection to meeting server, retrying...', '⚠️');
            try {
              guestPeer.reconnect();
            } catch (err) {
              console.error('Failed to reconnect guest:', err);
            }
          });

          // Handle guest errors explicitly to prevent crash
          guestPeer.on('error', (err: any) => {
            const message = err?.message || '';
            const isServerLost = err?.type === 'server-error' || err?.type === 'socket-error' || /lost connection to server/i.test(message);
            if (isServerLost) {
              console.warn('Guest PeerJS signaling server connection lost. Retrying...');
              addToast('Guest lost connection to meeting server, retrying...', '⚠️');
              try {
                guestPeer.reconnect();
              } catch (reconnectErr) {
                console.error('Guest reconnect failed:', reconnectErr);
              }
              return;
            }
            console.error("Guest Peer Error:", err);
          });

          guestPeer.on('open', () => {
             console.log(`✅ Guest peer ID: ${guestPeer.id}`);
             setMyPeerId(guestPeer.id);
             
             // Persist Guest Data
             void upsertDashboardParticipants([{
                userId: guestPeer.id,
                name: userName,
                email: userEmail,
                lastSeenAt: new Date().toISOString()
             }]);

             setParticipants(prev => {
                const clean = prev.filter(p => p !== 'local-user');
                if (clean.includes(guestPeer.id)) return clean;
                return [...clean, guestPeer.id];
             });
             setUserNames(prev => {
                const newNames = {...prev};
                delete newNames['local-user'];
                newNames[guestPeer.id] = userName;
                return newNames;
             });
             peerInstance.current = guestPeer;
             
             // FIX: Add retry logic to call host with exponential backoff
             let callAttempt = 0;
             const maxAttempts = 5;
             const callHostWithRetry = () => {
               if (callAttempt >= maxAttempts) {
                 console.error(`❌ Failed to call host after ${maxAttempts} attempts`);
                 return;
               }
               
               callAttempt++;
               console.log(`📞 Guest calling host (attempt ${callAttempt}/${maxAttempts})...`);
               
               // 1. Call the Host (Video) - Send Name in Metadata
               if (stream && stream.getTracks().length > 0) {
                 const call = guestPeer.call(hostId, stream, {
                     metadata: { name: userName }
                 });
                 mediaConnectionsRef.current[hostId] = call;
                 console.log(`📞 Guest calling host, stream tracks:`, stream.getTracks().length);
                 
                 call.on('close', () => {
                   console.log('Call with host closed');
                   delete mediaConnectionsRef.current[hostId];
                 });
                 
                 call.on('error', (err: any) => {
                   console.error(`❌ Call error to host:`, err);
                   // Retry if call fails
                   setTimeout(callHostWithRetry, Math.min(1000 * Math.pow(2, callAttempt - 1), 5000));
                 });
                 
                 call.on('stream', (hostStream) => {
                    console.log(`🎥 Guest received host stream from ${hostId}`);
                    setRemoteStreams(prev => {
                      const index = prev.findIndex(p => p.id === hostId);
                      if (index !== -1) {
                          const newStreams = [...prev];
                          newStreams[index] = { id: hostId, stream: hostStream };
                          return newStreams;
                      }
                      return [...prev, { id: hostId, stream: hostStream }];
                    });
                    // FIX: Add Host to Participants List
                    setParticipants(prev => {
                      if (!prev.includes(hostId)) return [...prev, hostId];
                      return prev;
                    });
                 });
               } else {
                 console.warn('⏳ Guest stream not ready, retrying...');
                 // Stream not ready yet, retry
                 setTimeout(callHostWithRetry, Math.min(500 * Math.pow(2, callAttempt - 1), 3000));
               }
             };
             
             // Start calling host with retry
             callHostWithRetry();
             
             // 2. Connect to Host (Name Exchange)
             const conn = guestPeer.connect(hostId, {
                 metadata: { name: userName }
             });
             handleDataConnection(conn);
             
             // FIX: Listen for incoming calls from host and OTHER guests
             guestPeer.on('call', handleIncomingCall);
             guestPeer.on('connection', handleDataConnection);
          });
        } else {
          console.error("PeerJS Error:", err);
        }
      });

      // Handle visibility change for mobile devices to prevent video freezing
      const handleVisibilityChange = () => {
        if (document.visibilityState === 'visible' && localStream) {
             // Refresh tracks state when app comes to foreground
             localStream.getVideoTracks().forEach(t => t.enabled = cameraOn);
             localStream.getAudioTracks().forEach(t => t.enabled = micOn);
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);

    } catch (error) {
      console.error("PeerJS failed to load:", error);
    }
  };

  const stopScreenShare = useCallback(async () => {
    if (!cameraStream) return;
    
    const cameraVideoTrack = cameraStream.getVideoTracks()[0];
    if (cameraVideoTrack) {
      // Ensure camera is turned ON when screen share stops
      cameraVideoTrack.enabled = true;
      setCameraOn(true);

      // Update all peer connections to show camera again
      for (const peerId in mediaConnectionsRef.current) {
        const call = mediaConnectionsRef.current[peerId];
        const sender = call?.peerConnection?.getSenders().find((s: any) => s.track?.kind === 'video');
        if (sender) {
          await sender.replaceTrack(cameraVideoTrack).catch((e: any) => console.error(`Error replacing track for ${peerId}:`, e));
        }
      }
    }

    // Stop the actual screen share tracks and restore camera stream locally
    setLocalStream(prev => {
      if (prev && prev !== cameraStream) {
        prev.getTracks().forEach(track => {
          if (track.kind === 'video') track.stop();
        });
      }
      return cameraStream;
    });
    setScreenSharing(false);
  }, [cameraStream]);

  const toggleScreenShare = async () => {
    if (screenSharing) {
      await stopScreenShare();
    } else {
      if (!cameraStream) return;
      try {
        const screenMediaStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
        const screenVideoTrack = screenMediaStream.getVideoTracks()[0];

        // Auto-stop handler for the browser's "Stop Sharing" button
        screenVideoTrack.onended = () => {
          stopScreenShare();
        };

        for (const peerId in mediaConnectionsRef.current) {
          const call = mediaConnectionsRef.current[peerId];
          const sender = call?.peerConnection?.getSenders().find((s: any) => s.track?.kind === 'video');
          if (sender && screenVideoTrack) {
            await sender.replaceTrack(screenVideoTrack).catch((e: any) => console.error(`Error replacing track for ${peerId}:`, e));
          }
        }

        const newPreviewStream = new MediaStream([screenVideoTrack]);
        const micAudioTrack = cameraStream.getAudioTracks()[0];
        if (micAudioTrack) newPreviewStream.addTrack(micAudioTrack);

        setLocalStream(newPreviewStream);
        setScreenSharing(true);
      } catch (err: any) {
        if (err.name !== 'NotAllowedError') console.error("Could not start screen share:", err);
      }
    }
  };

  const handleToggleMuteParticipant = useCallback((participantId: string) => {
    const isCurrentlyMuted = participantsMutedByAdmin.has(participantId);
    const newSet = new Set(participantsMutedByAdmin);
    const shouldMute = !isCurrentlyMuted;

    if (shouldMute) newSet.add(participantId);
    else newSet.delete(participantId);
    setParticipantsMutedByAdmin(newSet);

    // Send Command to User
    const conn = dataConnectionsRef.current[participantId];
    if (conn && conn.open) {
        conn.send({ type: 'admin_mute_control', payload: { muted: shouldMute } });
    } else {
        console.warn(`Could not send mute command to ${participantId}, connection not open.`);
    }
  }, [participantsMutedByAdmin]);

  const handleToggleCameraParticipant = useCallback((participantId: string) => {
    const isCurrentlyDisabled = participantsCameraMutedByAdmin.has(participantId);
    const newSet = new Set(participantsCameraMutedByAdmin);
    const shouldDisable = !isCurrentlyDisabled;

    if (shouldDisable) newSet.add(participantId);
    else newSet.delete(participantId);
    
    setParticipantsCameraMutedByAdmin(newSet);

    // Send Command to User
    const conn = dataConnectionsRef.current[participantId];
    if (conn && conn.open) {
        // cameraOn should be true if we are UN-disabling it
        conn.send({ type: 'admin_camera_control', payload: { cameraOn: !shouldDisable } });
    } else {
        console.error(`Data connection not open for participant: ${participantId}`);
    }
  }, [participantsCameraMutedByAdmin]);

  const toggleMute = () => {
    if (localStream) {
      if (isMutedByAdmin) {
        alert("You have been muted by the host and cannot unmute yourself.");
        return;
      }
      const isMuting = micOn; // about to be muted
      localStream.getAudioTracks().forEach(track => track.enabled = !isMuting);
      const newMicOn = !isMuting;
      micOnRef.current = newMicOn;
      setMicOn(newMicOn);
      if (!newMicOn && transcriptionActive) {
        setLiveCaption('');
      }
    }
  };

  const toggleCamera = () => {
    // स्क्रीन शेयरिंग के दौरान कैमरा टॉगल को रोकें ताकि स्क्रीन ब्लैक न हो
    if (screenSharing) return;
    if (isCameraMutedByAdmin && !cameraOn) {
        alert("Your camera is disabled by the host.");
        return;
    }

    if (localStream) {
      localStream.getVideoTracks().forEach(track => track.enabled = !cameraOn);
      setCameraOn(!cameraOn);
    }
  };

  const handleReaction = (emoji: string) => {
    const newReaction = {
      id: Date.now(),
      emoji: emoji, 
      x: Math.random()
    };
    setReactions(prev => [...prev, newReaction]);
    
    // Broadcast reaction
    const myId = myPeerId || 'local-user';
    broadcastToPeers({
        type: 'reaction',
        payload: { userId: myId, name: userName, emoji }
    });
    
    // Local notification
    addToast(`You sent ${emoji}`, emoji);

    setTimeout(() => {
      setReactions(prev => prev.filter(r => r.id !== newReaction.id));
    }, 3000);
  };

  // Email sending handlers using the API Route
  const handleSendInvite = async (email: string) => {
    try {
      const response = await fetch('/api/send-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emails: [email],
          meetingLink: shareableLink,
          senderName: userName || 'A Host'
        })
      });
      
      if (!response.ok) {
         let errorMessage = 'Failed to send email';
         try {
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
              const errorData = await response.json();
              errorMessage = errorData.error || errorMessage;
            }
         } catch {
            errorMessage = `Server Error (${response.status}): ${response.statusText}`;
         }
         throw new Error(errorMessage);
      }
      alert(`Invitation successfully sent to ${email}`);
    } catch (error: any) {
      console.error(error);
      alert(`Failed to send invitation: ${error.message}`);
    }
  };

  const handleSendBulkInvites = async (emails: string[]) => {
    try {
      const response = await fetch('/api/send-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emails: emails,
          meetingLink: shareableLink,
          senderName: userName || 'A Host'
        })
      });

      if (!response.ok) {
        let errorMessage = 'Failed to send emails';
        try {
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
              const errorData = await response.json();
              errorMessage = errorData.error || errorMessage;
            }
        } catch {
            errorMessage = `Server Error (${response.status}): ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
      alert(`Invitations successfully sent to ${emails.length} participants.`);
    } catch (error: any) {
      console.error(error);
      alert(`Failed to send bulk invitations: ${error.message}`);
    }
  };

  const goLiveInBreakoutRoom = (roomId: string) => {
    if (!myPeerId) return;
    const adminPeerId = myPeerId;

    const updatedRooms = breakoutRooms.map(room => {
        if (room.id === roomId) {
            // Avoid duplicates
            if (room.participants.includes(adminPeerId)) return room;
            return { ...room, participants: [...room.participants, adminPeerId] };
        }
        return room;
    });

    setBreakoutRooms(updatedRooms);
    broadcastToPeers({ type: 'sync_breakout_rooms', payload: updatedRooms });
  };

  const goOfflineInBreakoutRoom = (roomId: string) => {
      if (!myPeerId) return;
      const adminPeerId = myPeerId;

      const updatedRooms = breakoutRooms.map(room => {
          if (room.id === roomId) {
              return { ...room, participants: room.participants.filter(pId => pId !== adminPeerId) };
          }
          return room;
      });
      setBreakoutRooms(updatedRooms);
      broadcastToPeers({ type: 'sync_breakout_rooms', payload: updatedRooms });
  };

  const handleAdminLiveJoin = (roomId: string, roomName: string) => {
    switchRoom(roomId, roomName);
    alert(`Joined ${roomName} as Admin.`);
  };

  const switchRoom = (roomId: string, roomName: string) => {
    setCurrentRoomId(roomId);
    setCurrentRoomTitle(roomName);
  };

  const leaveBreakoutRoom = () => {
    if (currentRoomId !== 'main') {
        // Go offline from the current breakout room before leaving
        goOfflineInBreakoutRoom(currentRoomId);
    }
    setAllowedUsersToGoLive([]); // Reset the allowed users
    switchRoom('main', 'Main Room');
  };

  const handleCreateRoom = () => {
    if (breakoutRooms.length >= 10) {
      alert("Maximum of 10 breakout rooms can be created.");
      return;
    }
    const newRoomId = `br-${Date.now()}`;
    const newRoom = {
      id: newRoomId,
      name: `Breakout Room ${breakoutRooms.length + 1}`,
      link: `${window.location.origin}/meeting/${meetingId}?breakout=${newRoomId}`,
      participants: [],
    };
    setBreakoutRooms(prev => [...prev, newRoom]);
  };

  // Function to add a Fake User for Testing Breakout Rooms
  const addDemoParticipant = () => {
    const id = `demo-${Date.now()}`;
    const names = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Anjali', 'Rohan'];
    const name = names[Math.floor(Math.random() * names.length)] + " (Demo)";
    
    setParticipants(prev => [...prev, id]);
    setUserNames(prev => ({ ...prev, [id]: name }));
    
    // Create a fake video stream using Canvas
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    
    // Animation loop for the fake stream
    const draw = () => {
      if (ctx) {
        ctx.fillStyle = '#1f2937'; // Gray background
        ctx.fillRect(0, 0, 640, 480);
        
        // Draw a moving circle
        ctx.beginPath();
        ctx.arc(320 + Math.sin(Date.now() / 500) * 100, 240, 50, 0, 2 * Math.PI);
        ctx.fillStyle = '#' + Math.floor(Math.random()*16777215).toString(16);
        ctx.fill();

        ctx.fillStyle = 'white';
        ctx.font = '40px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(name, 320, 240);
      }
      requestAnimationFrame(draw);
    };
    draw();

    const stream = canvas.captureStream(30);
    // Add mock audio track
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const dest = audioCtx.createMediaStreamDestination();
    stream.addTrack(dest.stream.getAudioTracks()[0]);

    setRemoteStreams(prev => [...prev, { id, stream }]);
  };

  const handleDeleteRoom = (roomId: string) => {
    setBreakoutRooms(prev => prev.filter(room => room.id !== roomId));
  };

  const handleForceJoin = (roomId: string, roomName: string) => {
    // In a real app, this would emit an event to all other participants.
    // Send invite to all participants except the current user (admin).
    participants.forEach(participantId => {
        if (participantId !== 'local-user') {
            const conn = dataConnectionsRef.current[participantId];
            if (conn && conn.open) {
                try {
                    conn.send({
                        type: 'breakout_invite',
                        roomId: roomId,
                        roomName: roomName
                    });
                } catch (err) {
                    console.error(`Failed to send force-join invite to ${participantId}`, err);
                }
            }
        }
    });
    alert(`An invitation to join "${roomName}" has been sent to all participants.`);
  };

  const handleMakeLiveUser = (userId: string, roomId: string, roomName: string) => {
    // Send invite to a specific user to go live in the breakout room
    if (userId === 'local-user') return;
    
    const conn = dataConnectionsRef.current[userId];
    if (conn && conn.open) {
        try {
            conn.send({
                type: 'breakout_invite',
                roomId: roomId,
                roomName: roomName,
                isAutoJoin: true // Flag to auto-accept
            });
            console.log(`Sent live invite to ${userId} for ${roomName}`);
        } catch (err) {
            console.error(`Failed to send live invite to ${userId}`, err);
        }
    } else {
        console.warn(`No open connection to ${userId}`);
    }
  };

  const toggleParticipantSelection = (participantId: string) => {
    setSelectedParticipants(prev =>
      prev.includes(participantId)
          ? prev.filter(id => id !== participantId)
          : [...prev, participantId]
    );
  };



  const assignSelectedToRoom = () => {
    if (!selectedRoomId) return;
    const room = breakoutRooms.find(r => r.id === selectedRoomId);
    if (!room) return;
    const roomName = room.name;

    // Update breakout rooms state to include participants
    setBreakoutRooms(prev => prev.map(r => {
        if (r.id === selectedRoomId) {
             const newParticipants = Array.from(new Set([...r.participants, ...selectedParticipants]));
             return { ...r, participants: newParticipants };
        }
        return r;
    }));

    // Notify Users by sending a data message
    selectedParticipants.forEach(participantId => {
        if (participantId === 'local-user') {
            // If assigning self, show modal directly
            setPendingInvite({ roomId: selectedRoomId, roomName: roomName || "Breakout Room" });
        } else {
            // For others, send a message via data connection
            const conn = dataConnectionsRef.current[participantId];
            if (conn && conn.open) {
                try {
                    conn.send({ type: 'breakout_invite', roomId: selectedRoomId, roomName: roomName || "Breakout Room" });
                } catch (err) {
                    console.error(`Failed to send breakout invite to ${participantId}`, err);
                }
            }
        }
    });
    alert(`Assigned ${selectedParticipants.length} participant(s) to ${roomName}. Invitations sent.`);

    setShowAssignModal(false);
    setSelectedParticipants([]);
  };

  // Handler for assigning from the Side Panel (BreakoutRoomsPanel)
  const handleAssignParticipants = (roomId: string, participantIds: string[]) => {
    const room = breakoutRooms.find(r => r.id === roomId);
    if (!room) return;
    const roomName = room.name;

    setBreakoutRooms(prev => prev.map(r => {
      if (r.id === roomId) {
        const newParticipants = Array.from(new Set([...r.participants, ...participantIds]));
        return { ...r, participants: newParticipants };
      }
      return r;
    }));

    // Notify assigned participants
    participantIds.forEach(participantId => {
        if (participantId === 'local-user') {
            setPendingInvite({ roomId, roomName });
        } else {
            const conn = dataConnectionsRef.current[participantId];
            if (conn && conn.open) {
                try {
                    conn.send({ type: 'breakout_invite', roomId, roomName });
                } catch (err) {
                    console.error(`Failed to send breakout invite to ${participantId}`, err);
                }
            }
        }
    });

    alert(`Assigned ${participantIds.length} participant(s) to ${roomName}.`);
  };

  const handleRemoveParticipant = (participantId: string) => {
    const conn = dataConnectionsRef.current[participantId]; // Get data connection
    if (conn && conn.open) {
        conn.send({ type: 'kicked' });
    }

    // Slight delay to ensure message sends before closing connection
    setTimeout(() => {
        if (dataConnectionsRef.current[participantId]) { // Check if connection still exists
            dataConnectionsRef.current[participantId].close();
            delete dataConnectionsRef.current[participantId];
        }
        if (mediaConnectionsRef.current[participantId]) {
            mediaConnectionsRef.current[participantId].close();
            delete mediaConnectionsRef.current[participantId];
        }
        
        setParticipants(prev => prev.filter(p => p !== participantId));
        setRemoteStreams(prev => prev.filter(s => s.id !== participantId));
        setUserNames(prev => {
            const newNames = { ...prev };
            delete newNames[participantId];
            return newNames;
        });
    }, 500);
  };

  const handleBlockParticipant = (participantId: string) => {
      const nameToBlock = userNames[participantId];
      if (nameToBlock) {
          blockedUsersRef.current.add(nameToBlock); // Add to blocked users ref
          setBlockedUsersList(prev => [...prev, { id: participantId, name: nameToBlock }]);
      }
      
      const conn = dataConnectionsRef.current[participantId];
      if (conn && conn.open) {
          conn.send({ type: 'blocked' });
      }

      // Reuse removal cleanup logic with delay
      setTimeout(() => {
          if (dataConnectionsRef.current[participantId]) { // Check if connection still exists
              dataConnectionsRef.current[participantId].close();
              delete dataConnectionsRef.current[participantId];
          }
          if (mediaConnectionsRef.current[participantId]) {
              mediaConnectionsRef.current[participantId].close();
              delete mediaConnectionsRef.current[participantId];
          }
          
          setParticipants(prev => prev.filter(p => p !== participantId));
          setRemoteStreams(prev => prev.filter(s => s.id !== participantId));
          setUserNames(prev => {
              const newNames = { ...prev };
              delete newNames[participantId];
              return newNames;
          });
      }, 500);

      alert(`Participant ${nameToBlock || ''} has been blocked and cannot rejoin.`);
  };

  const handleUnblockParticipant = (name: string) => {
    blockedUsersRef.current.delete(name);
    setBlockedUsersList(prev => prev.filter(u => u.name !== name));
  };

  if (!hasJoined) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-md space-y-6 border border-gray-700">
          <h2 className="text-3xl font-bold text-white text-center">Join Meeting</h2>
          
          <div className="space-y-4">
            <div>
              <label className="text-gray-400 text-sm mb-1 block">Your Name</label>
              <input 
                type="text" 
                value={userName}
                onChange={(e) => !currentUser && !prefilledFromLink && setUserName(e.target.value)}
                readOnly={!!currentUser || prefilledFromLink}
                className={`w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${(currentUser || prefilledFromLink) ? 'opacity-60 cursor-not-allowed' : ''}`}
                placeholder="Enter your name"
                suppressHydrationWarning
              />
            </div>
            
            <div>
              <label className="text-gray-400 text-sm mb-1 block">Meeting Purpose</label>
              <input 
                type="text" 
                value={purpose}
                onChange={(e) => !prefilledFromLink && setPurpose(e.target.value)}
                readOnly={prefilledFromLink}
                className={`w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${prefilledFromLink ? 'opacity-60 cursor-not-allowed' : ''}`}
                placeholder="e.g. Classes, Project Sync"
                suppressHydrationWarning
              />
            </div>
            
            <div>
              <label className="text-gray-400 text-sm mb-1 block">Your Email</label>
              <input 
                type="email" 
                value={userEmail}
                onChange={(e) => !currentUser && !prefilledFromLink && setUserEmail(e.target.value)}
                readOnly={!!currentUser || prefilledFromLink}
                className={`w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${(currentUser || prefilledFromLink) ? 'opacity-60 cursor-not-allowed' : ''}`}
                placeholder="Enter your email"
                suppressHydrationWarning
              />
            </div>

            {meetingPassword && (
              <div>
                <label className="text-gray-400 text-sm mb-1 block">Meeting Password</label>
                <input
                  type="password"
                  value={meetingPasswordInput}
                  onChange={(e) => setMeetingPasswordInput(e.target.value)}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter meeting password"
                  suppressHydrationWarning
                />
              </div>
            )}

            {meetingId.startsWith('mtg-') && createdMeetingExists === false && (
              <p className="text-sm text-red-400">
                This meeting link was deleted by the host, so it can no longer be used.
              </p>
            )}
            
            <button 
              onClick={joinMeeting}
              disabled={isJoining || (meetingId.startsWith('mtg-') && createdMeetingExists === false)}
              className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-all transform hover:scale-[1.02] ${isJoining ? 'opacity-70 cursor-wait' : ''}`}
              suppressHydrationWarning
            >
              {isJoining ? 'Joining...' : 'Join Now'}
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`relative bg-gray-900 min-h-screen overflow-hidden text-white flex flex-col ${fullscreen ? 'fixed inset-0 z-[100]' : ''}`}>
      
      <TopRightUserInfo 
        userName={userName}
        userEmail={userEmail || currentUser?.email || 'user@example.com'}
        participantsCount={participants.length}
        userNames={userNames}
        currentUserId={myPeerId || 'local-user'}
        onAddPeople={() => setShowInviteModal(true)}
        isAdmin={!!session && canAccessHostControls}
        onOpenHostControls={() => {
          if (!canAccessHostControls) {
            alert('Host controls sirf home page login wale Gmail se open hoga.');
            return;
          }
          setShowHostControls(true);
        }}
      />

      {((transcriptionActive && liveCaption) || (speechTranslationActive && liveTranslation)) && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-black/60 backdrop-blur-md px-6 py-4 rounded-xl max-w-3xl text-center shadow-lg pointer-events-none">
          <p className="text-white text-lg font-medium leading-relaxed">{transcriptionActive ? liveCaption : liveTranslation}</p>
        </div>
      )}

      <div className="flex-1 p-4 flex items-center justify-center relative">
        <VideoGrid 
            videoContainerRef={videoContainerRef}
            maximizedPeerId={maximizedPeerId}
            screenSharing={screenSharing}
            videoRef={videoRef}
            setMaximizedPeerId={setMaximizedPeerId}
            remoteStreams={remoteStreams}
            userNames={userNames}
            currentUserId={myPeerId || 'local-user'}
            roomId={currentRoomId}
            mainRoomId="main"
            breakoutRooms={breakoutRooms}
            currentRoomTitle={currentRoomTitle}
            fullscreen={fullscreen}
            localStream={localStream}
            participants={participants}
            adminPeerId={myPeerId}
            onGoLive={goLiveInBreakoutRoom}
            isAdmin={isActuallyHost}
            recording={recording}
            onMakeLiveUser={handleMakeLiveUser}
            allowedUsersToGoLive={allowedUsersToGoLive}
            setAllowedUsersToGoLive={setAllowedUsersToGoLive}
            onJoinBreakoutRoom={(id) => {
                const room = breakoutRooms.find(r => r.id === id);
                if (room) handleAdminLiveJoin(room.id, room.name);
            }}
        />
      </div>

      {/* Status Indicators at Top (Recording & Transcription) */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-3 pointer-events-none">
        {recording && (
          <div className="pointer-events-auto">
            <button
              onClick={() => setRecording(false)}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full flex items-center gap-3 shadow-2xl border border-red-500/50 transition-all transform hover:scale-105 animate-in fade-in slide-in-from-top-4"
            >
              <div className="w-3 h-3 bg-white rounded-full animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
              <span className="text-sm font-black tracking-widest">REC</span>
              <div className="w-px h-4 bg-white/30" />
              <span className="text-xs font-bold uppercase">Stop</span>
            </button>
          </div>
        )}

        {transcriptionActive && isActuallyHost && (
          <div className="pointer-events-auto flex flex-col items-center gap-2">
            <button
              onClick={() => handleTranscribeToggle(transcriptionMode || 'group')}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full flex items-center gap-3 shadow-2xl border border-red-500/50 transition-all transform hover:scale-105 animate-in fade-in slide-in-from-top-4"
            >
              <div className="w-3 h-3 bg-white rounded-full animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
              <span className="text-sm font-black tracking-widest uppercase">Transcribing</span>
              <div className="w-px h-4 bg-white/30" />
              <span className="text-xs font-bold uppercase">Stop</span>
            </button>
            <div className="bg-black/70 text-white rounded-full px-3 py-1 text-xs flex items-center gap-2 shadow-lg">
              <span>Language:</span>
              <select
                value={transcriptionLanguage}
                onChange={(event) => setTranscriptionLanguage(event.target.value as 'hi-IN' | 'en-IN')}
                className="bg-white text-black rounded px-2 py-1 text-xs"
              >
                <option value="hi-IN">Hindi / Hinglish</option>
                <option value="en-IN">English</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <BottomLeftInfo 
        timer={timer} 
        meetingCode={meetingId} 
        userName={userName} 
        meetingTimeRemaining={meetingTimeRemaining}
        purpose={purpose}
      />

      <MeetingControls 
        isMuted={!micOn}
        toggleMute={toggleMute}
        cameraOn={cameraOn}
        toggleCamera={toggleCamera}
        fullscreen={fullscreen}
        toggleFullscreen={() => setFullscreen(!fullscreen)}
        screenSharing={screenSharing}
        toggleScreenShare={toggleScreenShare}
        recording={recording}
        toggleRecording={(mode) => { if(mode) setRecordingMode(mode); setRecording(!recording); }}
        setRecordingMode={setRecordingMode}
        recordingsCount={recordings.length}
        participantsCount={participants.length}
        stopMeeting={stopMeeting}
        openEdit={() => setShowEditProfile(true)}
        setShowChat={setShowChat}
        setShowRecordings={setShowRecordings}
        setShowParticipants={setShowParticipants}
        setShowBreakout={setShowBreakout}
        isBreakoutRoom={currentRoomId !== 'main'}
        setShowMeetingTools={setShowTools}
        leaveBreakoutRoom={leaveBreakoutRoom} // Pass leaveBreakoutRoom
        isAdmin={isActuallyHost}
        onRaiseHand={() => {
            setIsHandRaised(!isHandRaised);
            
            const newState = !isHandRaised;
            const myId = myPeerId || 'local-user';
            
            setHandsRaised({ ...handsRaised, [myId]: newState });
            
            // Broadcast to peers
            broadcastToPeers({ 
                type: 'hand_toggle', 
                payload: { userId: myId, name: userName, isRaised: newState } 
            });

            if (newState) {
                addToast('You raised your hand');
                const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                setRaisedHandsLog(prev => [{ name: userName, time }, ...prev]);
            }
        }}
        isHandRaised={isHandRaised}
        onReaction={handleReaction}
        showMeetingTools={showTools}
        onGridClick={() => {}}
        onLockClick={() => {
          if (!canAccessHostControls) {
            alert('Host controls sirf home page login wale Gmail se open hoga.');
            return;
          }
          setShowHostControls(true);
        }}
        setShowTranscripts={setShowTranscripts}
        isMutedByAdmin={isMutedByAdmin}
        isCameraMutedByAdmin={isCameraMutedByAdmin}
      />

      {/* --- Modals and Panels --- */}
      <EmojiReactionDisplay reactions={reactions} />
      
      <ParticipantsPanel 
        showParticipants={showParticipants}
        setShowParticipants={setShowParticipants}
        participants={participants}
        userNames={userNames}
        currentUserId={myPeerId || 'local-user'}
        onAddPeople={() => setShowInviteModal(true)}
        onAddDemoParticipant={addDemoParticipant}
        isAdmin={isActuallyHost}
        onRemoveParticipant={handleRemoveParticipant}
        onBlockParticipant={handleBlockParticipant}
        blockedUsers={blockedUsersList}
        onUnblockParticipant={handleUnblockParticipant}
        mutedParticipants={participantsMutedByAdmin}
        onToggleMuteParticipant={handleToggleMuteParticipant}
        cameraMutedParticipants={participantsCameraMutedByAdmin}
        onToggleCameraParticipant={handleToggleCameraParticipant}
      />

      <ChatPanel 
        showChat={showChat}
        setShowChat={setShowChat}
        messages={messages}
        userNames={userNames}
        currentUserId={myPeerId || 'local-user'}
        onSendMessage={handleSendMessage}
        onEditMessage={handleEditMessage}
        onDeleteMessage={handleDeleteMessage}
        chatAllowed={hostControls.allowChat}
      />

      <MeetingToolsPanel 
        show={showTools}
        onClose={() => setShowTools(false)}
        participants={participants}
        userNames={userNames}
        breakoutRooms={breakoutRooms} // Pass breakoutRooms
        onCreateRoom={handleCreateRoom}
        onDeleteRoom={handleDeleteRoom}
        onAssignParticipants={handleAssignParticipants}
        isAdmin={isActuallyHost}
        currentUserId={myPeerId || 'local-user'}
        recording={recording}
        onToggleRecording={(mode) => { if(mode) setRecordingMode(mode); setRecording(!recording); }}
        onSetMeetingTimer={(minutes) => {
            const endTime = Date.now() + minutes * 60 * 1000;
            setMeetingEndTime(endTime);
            broadcastToPeers({ type: 'set_timer', payload: { endTime } });
            alert(`Meeting timer set for ${minutes} minutes.`);
        }}
        onCancelMeetingTimer={() => {
            setMeetingEndTime(null);
            broadcastToPeers({ type: 'cancel_timer' });
            alert('Meeting timer cancelled.');
        }}
        onSendPoll={handleSendPoll}
        onAskQuestion={handleAskQuestion}
        transcriptionActive={transcriptionActive}
        transcriptionMode={transcriptionMode}
        onToggleTranscribe={handleTranscribeToggle}
        onShowTranslationsPanel={() => setShowTranslationsPanel(true)} // New prop
        speechTranslationActive={speechTranslationActive} // New prop
        fromLanguage={fromLanguage} // New prop
        toLanguage={toLanguage} // New prop
        onToggleSpeechTranslation={(active, from, to) => { // New prop
          setSpeechTranslationActive(active); setFromLanguage(from); setToLanguage(to); broadcastToPeers({ type: 'set_speech_translation_settings', payload: { active, from, to } }); }}
        handleAdminLiveJoin={handleAdminLiveJoin}
        meetingTimeRemaining={meetingTimeRemaining}
        setShowRecordings={setShowRecordings}
        setShowTranscripts={setShowTranscripts}
        onStartScoreSession={handleStartScoreSession}
        onStopScoreSession={handleStopScoreSession}
        onShowScoreStore={() => setShowScoreStore(true)}
        scoreSessionActive={scoreSessionActive}
        scoreSessionTopic={scoreSessionTopic}
        disabledTools={hostControls}
      />

      <BreakoutRoomsModal 
        showBreakout={showBreakout}
        setShowBreakout={setShowBreakout}
        breakoutRooms={breakoutRooms}
        setBreakoutRooms={setBreakoutRooms}
        onCreateRoom={handleCreateRoom}
        onDeleteRoom={handleDeleteRoom}
        selectedRoomId={selectedRoomId}
        setSelectedRoomId={setSelectedRoomId}
        currentRoomTitle={currentRoomTitle}
        roomId={currentRoomId}
        switchRoom={switchRoom}
        setShowAssignModal={setShowAssignModal}
        handleForceJoin={handleForceJoin}
        handleAdminLiveJoin={handleAdminLiveJoin} // Pass handleAdminLiveJoin
        userNames={userNames}
        isAdmin={isActuallyHost}
      />

      <AssignParticipantsModal
        showAssignModal={showAssignModal}
        setShowAssignModal={setShowAssignModal}
        participants={participants}
        currentUserId={myPeerId || 'local-user'}
        selectedParticipants={selectedParticipants}
        toggleParticipantSelection={toggleParticipantSelection}
        assignSelectedToRoom={assignSelectedToRoom}
        userNames={userNames}
        getEmail={(id) => "dummy-email@example.com"}
        selectedRoomName={breakoutRooms.find(r => r.id === selectedRoomId)?.name}
      />

      <RecordingsPanel 
        showRecordings={showRecordings}
        setShowRecordings={setShowRecordings}
        recordings={recordings}
      />

      <ScoreStorePanel
        showScoreStore={showScoreStore}
        setShowScoreStore={setShowScoreStore}
        scoreEntries={scoreEntries}
      />

      <TranslationsPanel // New panel
        show={showTranslationsPanel}
        onClose={() => setShowTranslationsPanel(false)}
        translations={savedTranslations}
      />

      <TranscriptsPanel 
        show={showTranscripts}
        onClose={() => setShowTranscripts(false)}
        transcripts={transcripts}
      />

      <InvitePeopleModal 
        show={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        onSendInvite={handleSendInvite}
        onSendBulkInvites={handleSendBulkInvites}
        meetingLink={shareableLink}
      />

      <HostControlsPanel 
        show={showHostControls}
        onClose={() => setShowHostControls(false)}
        controls={hostControls}
        onControlChange={(key, value) => {
          setHostControls(prev => ({
            ...prev,
            [key]: value
          }));
            // Broadcast control change to all peers
            broadcastToPeers({ type: 'host_controls_update', payload: { [key]: value } });
        }}
        meetingId={meetingId}
        meetingLink={shareableLink}
        allowedHostEmail={createdByEmail}
        loggedInEmail={session?.user?.email || ''}
        onCopyLink={() => {
          if (shareableLink) {
            navigator.clipboard.writeText(shareableLink);
            alert('Meeting link copied to clipboard!');
          }
        }}
        participants={participants}
        userNames={userNames}
        mutedParticipants={participantsMutedByAdmin}
        cameraMutedParticipants={participantsCameraMutedByAdmin}
        onToggleMuteParticipant={handleToggleMuteParticipant}
        onToggleCameraParticipant={handleToggleCameraParticipant}
        currentUserId={myPeerId || 'local-user'}
      />

      <PendingInviteModal 
        pendingInvite={pendingInvite}
        setPendingInvite={(invite) => setPendingInvite(invite)}
        switchRoom={switchRoom}
      />

      <HandRaisedNotification 
        handsRaised={handsRaised}
        userNames={userNames}
        currentUserId={myPeerId || 'local-user'}
      />

      <EditProfileModal 
        showEdit={showEditProfile}
        setShowEdit={setShowEditProfile}
        userName={userName}
        userEmail={currentUser?.email || ''}
        onSubmit={(name, email) => {
          setUserName(name);
          // You might want to update currentUser as well
        }}
      />

      {/* Notification Toasts */}
      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2 pointer-events-none">
        {notificationToasts.map((toast) => (
            <div key={toast.id} className="bg-gray-900/90 backdrop-blur-md text-white px-4 py-2 rounded-full shadow-lg border border-gray-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-4 zoom-in-95">
                {toast.emoji ? (
                    <span className="text-lg">{toast.emoji}</span>
                ) : (
                    <Hand size={16} className="text-yellow-400" />
                )}
                <span className="text-sm font-medium">{toast.message}</span>
            </div>
        ))}
      </div>

    </div>
  );
}
