'use client';
import { useState, useRef, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import {
  Video, VideoOff, Mic, MicOff, Film,
  Maximize2, Minimize2, Settings, MessageSquare,
  Edit, X, Monitor, Link, ChevronUp, ChevronDown,
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface OfferPayload {
  caller: string;
  sdp: RTCSessionDescriptionInit;
}

interface AnswerPayload {
  caller: string;
  sdp: RTCSessionDescriptionInit;
}

interface IceCandidatePayload {
  caller: string;
  candidate: RTCIceCandidateInit;
}

function MeetingsClientPage() {

  /* ================= STATE ================= */
  const searchParams = useSearchParams();
  const [joined, setJoined] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');

  const [isMuted, setIsMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [recording, setRecording] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);

  const [showSettings, setShowSettings] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [meetingLinkInput, setMeetingLinkInput] = useState('');
  const [showLink, setShowLink] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadStatus, setUploadStatus] = useState('');
  const [showParticipantsUpload, setShowParticipantsUpload] = useState(false);

  const [showBreakout, setShowBreakout] = useState(false);

  const [chatMsg, setChatMsg] = useState('');
  const [messages, setMessages] = useState<{ user: string; text: string }[]>([]);

  const [tempName, setTempName] = useState('');
  const [tempEmail, setTempEmail] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);

  const videoContainerRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const socketRef = useRef<Socket | null>(null);
  const myIdRef = useRef<string>('');
  const peersRef = useRef<{ [key: string]: RTCPeerConnection }>({});
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamDestinationRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<{ id: string, stream: MediaStream }[]>([]);


  const [roomId, setRoomId] = useState('');
  const [meetingLink, setMeetingLink] = useState('');

  useEffect(() => {
    const room = searchParams.get('roomId') || `meeting-${Math.random().toString(36).substr(2, 9)}`;
    setRoomId(room);

    // Use the current window's origin to create a shareable link
    // This works for localhost, local network IP, and deployed domains.
    const link = `${window.location.origin}/dashboard/meetings?roomId=${room}`;
    setMeetingLink(link);
    setMeetingLinkInput(link); // Pre-fill the input for sending invites

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const file = e.target.files[0];
            setExcelFile(file);
            // Simulate upload and set status (replace with actual upload logic)
            setUploadStatus(`Uploaded: ${file.name}`);
        }
    };

      const handleUpdateButtonClick = () => {
        fileInputRef.current?.click(); // Programmatically trigger the file input
      };
      const handleDeleteButtonClick = () => {
          setExcelFile(null);
          setUploadStatus(''); // Clear the upload status message
          if (fileInputRef.current) {
          fileInputRef.current.value = ''; // Reset the file input
        }
      };

      const handleSendInvites = async () => {
        if (!excelFile) {
          alert('Please upload an Excel file first.');
          return;
        }
        if (!meetingLinkInput && !meetingLink) {
          alert('Meeting link is not available.');
          return;
        }

        try {
          const reader = new FileReader();
          reader.onload = async (e) => {
            const data = e.target?.result;
            if (data) {
              const workbook = XLSX.read(data, { type: 'array' });
              const sheetName = workbook.SheetNames[0];
              const worksheet = workbook.Sheets[sheetName];
              const json: { [key: string]: string }[] = XLSX.utils.sheet_to_json(worksheet);

              // Assuming the email column is named 'email' or 'Email'
              const emails = json.map(row => row.email || row.Email).filter(Boolean);

              if (emails.length === 0) {
                alert('No emails found in the Excel file. Make sure there is a column named "email".');
                return;
              }

              const linkToSend = meetingLinkInput || meetingLink;

              console.log('Sending invites to:', emails);
              console.log('Meeting link:', linkToSend);
              alert(`Invitations with link "${linkToSend}" would be sent to ${emails.length} participants. (Check console for details)`);
              setShowParticipantsUpload(false);
            }
          };
          reader.readAsArrayBuffer(excelFile);
        } catch (error) {
          console.error('Error processing Excel file:', error);
          alert('There was an error processing the Excel file.');
        }
      };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
      cameraStreamRef.current?.getTracks().forEach(t => t.stop());
      socketRef.current?.disconnect();
    };
  }, []);

  // ✅ Fix: Handle fullscreen exit via ESC key to update state
  useEffect(() => {
    const handleChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleChange);
    return () => document.removeEventListener('fullscreenchange', handleChange);
  }, []);

  // ✅ Fix: Attach stream to video element AFTER it renders (when joined becomes true)
  useEffect(() => {
    if (joined && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [joined]);

  // ✅ Helper: Create Peer Connection
  const createPeerConnection = (targetId: string, stream: MediaStream) => {
    const peer = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });

    peer.onicecandidate = (e) => {
      if (e.candidate) {
        socketRef.current?.emit('ice-candidate', { target: targetId, candidate: e.candidate });
      } 
    };

    peer.ontrack = (e) => {
      // Guard against empty or non-existent streams
      if (!e.streams || !e.streams[0]) {
        return;
      }
      setRemoteStreams(prev => {
        if (prev.some(p => p.id === targetId)) return prev; // Check if a stream for this user ID already exists.
        return [...prev, { id: targetId, stream: e.streams[0] }];
      });
    };

    stream.getTracks().forEach(track => peer.addTrack(track, stream));
    peersRef.current[targetId] = peer;
    return peer;
  };

  /* ================= JOIN ================= */
  const joinMeeting = async () => {
    if (!userName || !userEmail) {
      alert('Name & Email required');
      return;
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    cameraStreamRef.current = stream;
    streamRef.current = stream;

    // ✅ Socket Connection Logic
    // If you have a separate backend, pass the URL here, e.g., io('http://localhost:3001')
    // After moving your route handler to `app/api/socket/route.ts`,
    // you should specify the path for the client to connect to.
    const socket = io({
      path: '/api/socket_io', // Ensure this path is handled by your server-side socket setup.
      reconnectionAttempts: 5, // Limit attempts to avoid console spam if server is missing
      transports: ['websocket'], // Use WebSocket only to avoid 404 polling errors
    });
    socketRef.current = socket;

    socket.on('connect_error', (err: Error) => {
      console.error('Socket connection error:', err);
    });

    // ✅ Receive Chat Message
    socket.on('receive-chat', (data: { userId: string; message: string }) => {
      if (data.userId !== myIdRef.current) {
        const senderName = data.userId.split('-')[0];
        setMessages(prev => [...prev, { user: senderName, text: data.message }]);
      }
    });

    socket.on('user-connected', async (userId: string) => {
      if (userId === myIdRef.current) return; // Don't connect to self
      const peer = createPeerConnection(userId, stream);
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      socket.emit('offer', { target: userId, sdp: offer });
    });

    socket.on('offer', async (payload: OfferPayload) => {
      const peer = createPeerConnection(payload.caller, stream);
      await peer.setRemoteDescription(new RTCSessionDescription(payload.sdp));
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);
      socket.emit('answer', { target: payload.caller, sdp: answer });
    });

    socket.on('answer', async (payload: AnswerPayload) => {
      const peer = peersRef.current[payload.caller];
      if (peer) await peer.setRemoteDescription(new RTCSessionDescription(payload.sdp));
    });

    socket.on('ice-candidate', async (payload: IceCandidatePayload) => {
      const peer = peersRef.current[payload.caller];
      if (peer && payload.candidate) await peer.addIceCandidate(new RTCIceCandidate(payload.candidate));
    });

    socket.on('user-disconnected', (userId: string) => {
      if (peersRef.current[userId]) peersRef.current[userId].close();
      delete peersRef.current[userId];
      setRemoteStreams(prev => prev.filter(p => p.id !== userId));
    });

    // ✅ Generate Unique ID to prevent name collisions
    const uniqueId = `${userName}-${Math.random().toString(36).substr(2, 5)}`;
    myIdRef.current = uniqueId;
    socket.emit('join-room', roomId, uniqueId);

    setJoined(true);
  };

  /* ================= BASIC CONTROLS ================= */
  const toggleMute = () => {
    const newMutedState = !isMuted;
    // Always toggle the microphone from the original camera stream
    cameraStreamRef.current?.getAudioTracks().forEach(t => t.enabled = !newMutedState);
    // Update the state to reflect the new muted status for the UI
    setIsMuted(newMutedState);
  };

  const toggleCamera = () => {
    cameraStreamRef.current?.getVideoTracks().forEach(t => t.enabled = !cameraOn);
    setCameraOn(!cameraOn);
  };

  const openParticipantsUpload = () => {
    setShowParticipantsUpload(true);
    setShowSettings(false);
  };
  const toggleFullscreen = () => {
    if (!videoContainerRef.current) return;

    if (!document.fullscreenElement) {
      videoContainerRef.current.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  /* ================= SCREEN SHARE ================= */
  const toggleScreenShare = async () => {
    if (!screenSharing) {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      if (videoRef.current) {
        streamRef.current = screenStream;
        videoRef.current.srcObject = screenStream;
        setScreenSharing(true);
      }

      screenStream.getVideoTracks()[0].onended = () => {
        if (videoRef.current) {
          videoRef.current.srcObject = cameraStreamRef.current;
          streamRef.current = cameraStreamRef.current;
          setScreenSharing(false);
        }
      };
    } else {
      streamRef.current?.getTracks().forEach(t => t.stop());
      if (videoRef.current) {
        videoRef.current.srcObject = cameraStreamRef.current;
        streamRef.current = cameraStreamRef.current;
        setScreenSharing(false);
      }
    }
    setShowSettings(false);
  };

  /* ================= RECORDING ================= */
  const toggleRecording = () => {
    // Ensure MediaRecorder API is available
    if (typeof MediaRecorder === 'undefined') {
      alert('Recording is not supported in your browser.');
      return;
    }
    if (!streamRef.current) return;

    if (!recording) {
      // --- This part of the code mixes audio from all participants ---
      // --- but it only records the video of the main stream (your camera or screen share). ---
      // --- Recording a grid view of all participants is more complex and would require using a Canvas. ---

      // ✅ 1. Setup Audio Mixing (Mix Local Mic + All Remote Audios)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) {
        alert('Audio mixing for recording is not supported in your browser.');
        return;
      }
      const ctx = new AudioContext();
      const dest = ctx.createMediaStreamDestination();
      
      // Add Local Audio
      if (cameraStreamRef.current && cameraStreamRef.current.getAudioTracks().length > 0) {
        const localSource = ctx.createMediaStreamSource(cameraStreamRef.current);
        localSource.connect(dest);
      }

      // Add Remote Audios
      remoteStreams.forEach(peer => {
        if (peer.stream && peer.stream.getAudioTracks().length > 0) { // Added peer.stream check
           const remoteSource = ctx.createMediaStreamSource(peer.stream);
           remoteSource.connect(dest);
        }
      });

      audioContextRef.current = ctx;
      mediaStreamDestinationRef.current = dest;

      // ✅ 2. Create Combined Stream (Local Video + Mixed Audio)
      const mixedAudioTrack = dest.stream.getAudioTracks()[0];
      const videoTrack = streamRef.current.getVideoTracks()[0];
      
      // Ensure we have tracks before creating the stream
      const tracks = [];
      if (videoTrack) tracks.push(videoTrack);
      if (mixedAudioTrack) tracks.push(mixedAudioTrack);
      if (tracks.length === 0) {
        alert('No video or audio tracks available to record.');
        return;
      }
      const combinedStream = new MediaStream(tracks);

      // ✅ 3. Start Recording
      const recorder = new MediaRecorder(combinedStream);
      chunksRef.current = [];

      recorder.ondataavailable = e => e.data.size && chunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `meeting-recording-${new Date().toISOString()}.webm`; // More unique filename
        a.click();
        
        // Cleanup Audio Context
        if (audioContextRef.current) {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
      };

      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } else {
      recorderRef.current?.stop();
      setRecording(false);
    }
    setShowSettings(false);
  };

  /* ================= SETTINGS ACTIONS ================= */
  const openEdit = () => {
    setTempName(userName);
    setTempEmail(userEmail);
    setShowEdit(true);
    setShowSettings(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(meetingLink);
    alert('Meeting link copied!');
  };

  const submitEdit = () => {
    setUserName(tempName);
    setUserEmail(tempEmail);
    setShowEdit(false);
  };

  const stopMeeting = () => {
    // 1. Stop all media tracks
    streamRef.current?.getTracks().forEach(t => t.stop());
    cameraStreamRef.current?.getTracks().forEach(t => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    streamRef.current = null;
    cameraStreamRef.current = null;

    // 2. Stop recording if it's active
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
    recorderRef.current = null;
    chunksRef.current = [];
    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    mediaStreamDestinationRef.current = null;

    // 3. Disconnect socket
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }

    // 4. Close all peer connections
    Object.values(peersRef.current).forEach(peer => peer.close());
    peersRef.current = {};

    // 5. Reset all relevant state variables
    setRemoteStreams([]);
    setMessages([]);
    setJoined(false);
    setIsMuted(false);
    setCameraOn(true);
    setRecording(false);
    setScreenSharing(false);
    setFullscreen(false);
  };

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-indigo-200 p-6">

      {!joined ? (
        <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow">
          <input className="border w-full mb-3 px-3 py-2 rounded"
            placeholder="Your Name" value={userName}

            onChange={e => setUserName(e.target.value)} />
          <input className="border w-full mb-4 px-3 py-2 rounded"
            placeholder="Your Email" value={userEmail}
            onChange={e => setUserEmail(e.target.value)} />
          <button onClick={joinMeeting}
            className="bg-blue-600 text-white w-full py-2 rounded flex justify-center gap-2">
            <Video /> Join Meeting
          </button>
        </div>
      ) : (
        <div className="text-center">

          {/* ✅ Video Grid for Face-to-Face */}
          <div className={`grid gap-4 ${remoteStreams.length > 0 ? 'grid-cols-2' : 'grid-cols-1'} max-w-6xl mx-auto`} ref={videoContainerRef}>
            
            {/* Local User */}
            <div className="relative">
              <video ref={videoRef} autoPlay playsInline muted
                className={`rounded-xl bg-black shadow object-cover w-full h-[340px] ${fullscreen ? 'h-screen' : ''}`} />
              <span className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-sm">You</span>
            </div>

            {/* Remote Users */}
            {remoteStreams.map(peer => (
              <RemoteVideo key={peer.id} stream={peer.stream} name={peer.id.split('-')[0]} />
            ))}

            {!cameraOn && !screenSharing && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-xl">
                <VideoOff size={48} className="text-white" />
              </div>
            )}

            {/* CONTROLS */}
            <div className={`fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 flex justify-center gap-4 bg-white/90 p-3 rounded-full shadow-lg`}>
            <IconBtn onClick={toggleMute}>{isMuted ? <MicOff /> : <Mic />}</IconBtn>
            <IconBtn onClick={toggleCamera}>{cameraOn ? <Video /> : <VideoOff />}</IconBtn>
            <IconBtn onClick={toggleFullscreen}>
              {fullscreen ? <Minimize2 /> : <Maximize2 />}
            </IconBtn>

            <div className="relative">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="settings-toggle-btn"
              >
                <Settings size={20} />
                {showSettings ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>

              {showSettings && (
                <div className="absolute bottom-full mb-2 bg-white text-black rounded shadow-xl w-64 text-left z-20 max-h-60 overflow-y-auto border border-gray-200">
                  <MenuBtn onClick={toggleMute}><Mic size={16}/> {isMuted ? 'Unmute' : 'Mute'}</MenuBtn>
                  <MenuBtn onClick={toggleCamera}><Video size={16}/> Camera On/Off</MenuBtn>
                  <MenuBtn onClick={toggleScreenShare}><Monitor size={16}/> Screen Share</MenuBtn>
                  <MenuBtn onClick={toggleRecording}>
                    <Film size={16}/> {recording ? 'Stop Recording' : 'Start Recording'}
                  </MenuBtn>
                  <MenuBtn onClick={() => { setShowChat(true); setShowSettings(false); }}>
                    <MessageSquare size={16}/> Chat box
                  </MenuBtn>
                  <MenuBtn onClick={openEdit}><Edit size={16}/> Edit Profile</MenuBtn>
                  <MenuBtn onClick={() => { setShowLink(true); setShowSettings(false); }}>
                    <Link size={16}/> Meeting Link
                  </MenuBtn>
                  <MenuBtn onClick={() => { setShowBreakout(true); setShowSettings(false); }}>
                      🏠 Create Breakout Room
                  </MenuBtn>
                  <MenuBtn onClick={() => { openParticipantsUpload(); setShowSettings(false); }}>
                       Participants
                  </MenuBtn>                  
                </div>
              )}
            </div>

            <IconBtn danger onClick={stopMeeting}><X /></IconBtn>
            </div>
          </div>
        </div>
      )}

      {/* CHAT */}
      {showChat && (
        <div className="fixed right-0 top-0 h-full w-80 bg-white shadow-xl p-4 z-40 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-lg">Chat box</h2>
            <button onClick={() => setShowChat(false)} className="p-1 hover:bg-gray-100 rounded-full">
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto">
            {messages.map((m, i) => (
              <div key={i} className={`p-2 rounded ${m.user === userName ? 'bg-blue-100 ml-auto' : 'bg-gray-100 mr-auto'} max-w-[80%]`}>
                <p className="text-xs font-bold text-blue-600 mb-1">{m.user}</p>
                <p className="text-black">{m.text}</p>
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-2">
            <input value={chatMsg} onChange={e => setChatMsg(e.target.value)}
              className="border flex-1 px-2 py-1 rounded" placeholder="Type a message..." />
            <button onClick={() => {
              if (chatMsg.trim()) {
                // ✅ Send Chat Message via Socket
                socketRef.current?.emit('send-chat', chatMsg);
                setMessages(prev => [...prev, { user: userName, text: chatMsg }]);
                setChatMsg('');
              }
            }} className="bg-blue-600 text-white px-3 rounded">Send</button>
          </div>
        </div>
      )}
     {/* PARTICIPANTS UPLOAD */}
     {showParticipantsUpload && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={(e) => {
          if (e.target === e.currentTarget) setShowParticipantsUpload(false);
        }}>
          <div className="bg-white p-6 rounded-xl w-96 space-y-3">
          <div className="flex justify-between items-center">
              <h3 className="font-semibold">Upload Participants</h3>
              <div className="flex gap-2">
                  <button onClick={handleUpdateButtonClick} className="bg-green-500 text-white py-1 px-2 rounded text-sm">Update</button>
                  <button onClick={handleDeleteButtonClick} className="bg-red-500 text-white py-1 px-2 rounded text-sm">Delete</button>
              </div>
          </div>
              <p className="text-gray-600">Upload an Excel sheet with participant emails.</p>

              {/* File Upload Status */}
              {uploadStatus && <div className="mb-3 px-3 py-2 rounded bg-green-100 text-green-700">{uploadStatus}</div>}
               {/* File Upload Input */}
              <label className="block mb-3">
                   <span className="sr-only">Choose file</span>
                  <input ref={fileInputRef} type="file" accept=".xlsx, .xls" className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" onChange={handleFileChange} />
              </label>

            {/* Meeting Link Input */}
            <input
              type="text"
              placeholder="Meeting Link"
              className="border w-full px-3 py-2 rounded mb-3"
              value={meetingLinkInput}
              onChange={(e) => setMeetingLinkInput(e.target.value)}
            />

             <div className="flex justify-between">
              <button
                onClick={() => setShowParticipantsUpload(false)}
                className="bg-gray-600 text-white py-2 px-4 rounded"
              >Close
              </button>
              <button onClick={handleSendInvites} className="bg-blue-600 text-white py-2 px-4 rounded">
                Send Invites
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT */}
      {showEdit && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-96 space-y-3">
            <input className="border w-full px-3 py-2 rounded"
              value={tempName} onChange={e => setTempName(e.target.value)} />
            <input className="border w-full px-3 py-2 rounded"
              value={tempEmail} onChange={e => setTempEmail(e.target.value)} />
            <button onClick={submitEdit}
              className="bg-blue-600 text-white w-full py-2 rounded">Save</button>
          </div>
        </div>
      )}

      {/* LINK */}
      {showLink && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-96 space-y-3">
            <h3 className="font-semibold">Meeting Link</h3>
            <div className="flex gap-2">
              <input className="border flex-1 px-3 py-2 rounded" value={meetingLink} readOnly />
              <button onClick={copyLink} className="bg-blue-600 text-white px-4 py-2 rounded">Copy</button>
            </div>
            <button onClick={() => setShowLink(false)} className="bg-gray-600 text-white w-full py-2 rounded">Close</button>
          </div>
        </div>
      )}

      {/* BREAKOUT ROOMS */}
      {showBreakout && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-96 space-y-3">
            <h3 className="font-semibold">Breakout Rooms</h3>
            <p className="text-gray-600">This feature is under development.</p>
            <button onClick={() => setShowBreakout(false)} className="bg-gray-600 text-white w-full py-2 rounded">Close</button>
          </div>
        </div>
      )}

      <style jsx>{`
        .icon-btn {
          background: white;
          color: black;
          padding: 12px;
          border-radius: 9999px;
          box-shadow: 0 2px 6px rgba(0,0,0,.15);
        }
        .settings-toggle-btn {
          background: white;
          color: black;
          padding: 12px;
          border-radius: 9999px;
          box-shadow: 0 2px 6px rgba(0,0,0,.15);
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .menu-btn {
          padding: 10px;
          display: flex;
          gap: 8px;
          width: 100%;
          background: white;
          color: black;
        }
        .menu-btn:hover {
          background: #f3f4f6;
        }
      `}</style>
    </div>
  );
}

// ✅ Component to render remote video streams
function RemoteVideo({ stream, name }: { stream: MediaStream, name: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { 
    if (ref.current) {
      ref.current.srcObject = stream;
      // Ensure audio plays
      ref.current.play().catch(e => console.error("Auto-play failed", e));
    } 
  }, [stream]);
  return (
    <div className="relative">
      <video ref={ref} autoPlay playsInline className="rounded-xl bg-black shadow object-cover w-full h-[340px]" />
      <span className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-sm">{name}</span>
    </div>
  );
}

function IconBtn({ children, onClick, danger = false }: { children: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick}
      className={`icon-btn ${danger ? 'bg-red-600 text-white' : ''}`}>
      {children}
    </button>
  );
}

function MenuBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return <button onClick={onClick} className="menu-btn">{children}</button>;
}

export default function MeetingsPage() {
  // Wrap the component that uses `useSearchParams` in a Suspense boundary.
  // This allows the rest of the page to be statically rendered if possible,
  // while the dynamic part loads on the client.
  return (
    <Suspense fallback={<div className="flex h-screen w-full items-center justify-center text-xl">Loading Meeting...</div>}>
      <MeetingsClientPage />
    </Suspense>
  );
}
