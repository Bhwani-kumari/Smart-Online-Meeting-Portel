'use client';
import { useState, useRef, useEffect } from 'react';
import {
  PlusCircle, Copy, Video, VideoOff, Mic, MicOff,
  StopCircle, Maximize2, Minimize2
} from 'lucide-react';

export default function ParticipantsPage() {
  const [joined, setJoined] = useState(false);
  const [meetingId] = useState(() => Math.floor(100000 + Math.random() * 900000));
  const [password] = useState(() => Math.random().toString(36).slice(2, 8));
  const [parties, setParties] = useState<any[]>([]);
  const [newParty, setNewParty] = useState({ name: '', regNo: '', email: '' });
  const [recording, setRecording] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // ✅ auto stop camera when page closes
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // ✅ Start or toggle camera
  const toggleCamera = async () => {
    try {
      if (!cameraOn) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: true,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraOn(true);
        setJoined(true);
      } else {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setCameraOn(false);
      }
    } catch (err) {
      alert('⚠️ Please allow camera and microphone access from your browser.');
      console.error(err);
    }
  };

  // Stop entire meeting
  const stopMeeting = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setCameraOn(false);
    setJoined(false);
  };

  // Mute/unmute mic
  const toggleMute = () => {
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((track) => (track.enabled = !track.enabled));
      setMuted(!muted);
    }
  };

  // Fullscreen video toggle
  const toggleFullscreen = () => setFullscreen(!fullscreen);

  // Simulate recording
  const toggleRecording = () => {
    if (!recording) {
      setRecording(true);
      alert('🔴 Recording started (simulation)');
    } else {
      setRecording(false);
      alert('Recording stopped.');
    }
  };

  // Copy link
  const copyLink = () => {
    navigator.clipboard.writeText(`https://mymeeting.com/join/${meetingId}`);
    alert('✅ Meeting link copied!');
  };

  // Add participant
  const addParty = () => {
    if (!newParty.name || !newParty.regNo || !newParty.email) {
      alert('Please fill all fields!');
      return;
    }
    setParties([...parties, newParty]);
    setNewParty({ name: '', regNo: '', email: '' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-100 to-blue-200 p-8">
      <h1 className="text-3xl font-bold text-blue-700 text-center mb-6">Join Meeting</h1>

      {!joined ? (
        <div className="bg-white shadow-lg rounded-xl p-5 max-w-md mx-auto">
          <input
            type="text"
            placeholder="Name"
            value={newParty.name}
            onChange={(e) => setNewParty({ ...newParty, name: e.target.value })}
            className="border border-gray-300 rounded-lg px-3 py-2 w-full mb-3"
          />
          <input
            type="text"
            placeholder="Registration No"
            value={newParty.regNo}
            onChange={(e) => setNewParty({ ...newParty, regNo: e.target.value })}
            className="border border-gray-300 rounded-lg px-3 py-2 w-full mb-3"
          />
          <input
            type="email"
            placeholder="Email"
            value={newParty.email}
            onChange={(e) => setNewParty({ ...newParty, email: e.target.value })}
            className="border border-gray-300 rounded-lg px-3 py-2 w-full mb-3"
          />

          <button
            onClick={toggleCamera}
            className="bg-blue-600 text-white w-full py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
          >
            <Video size={18} /> Join Meeting
          </button>
        </div>
      ) : (
        <div className="text-center space-y-6">
          <div className="relative inline-block">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`rounded-xl shadow-lg bg-black object-cover ${fullscreen ? 'w-screen h-screen' : 'w-96 h-64'}`}
            />
            <div className="absolute top-3 right-3 flex gap-2">
              <button onClick={toggleFullscreen} className="bg-white rounded-full p-2 shadow hover:bg-gray-100">
                {fullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
              </button>
              <button onClick={toggleCamera} className="bg-white rounded-full p-2 shadow hover:bg-gray-100">
                {cameraOn ? <VideoOff size={18} /> : <Video size={18} />}
              </button>
              <button onClick={toggleMute} className="bg-white rounded-full p-2 shadow hover:bg-gray-100">
                {muted ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <button onClick={stopMeeting} className="bg-white rounded-full p-2 shadow hover:bg-gray-100">
                <StopCircle size={18} />
              </button>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow max-w-md mx-auto space-y-2">
            <p><strong>Meeting ID:</strong> {meetingId}</p>
            <p><strong>Password:</strong> {password}</p>
            <div className="flex items-center justify-center gap-3">
              <button onClick={copyLink} className="bg-blue-600 text-white px-3 py-1 rounded-lg flex items-center gap-1">
                <Copy size={16} /> Copy Link
              </button>
              <button
                onClick={toggleRecording}
                className={`px-3 py-1 rounded-lg flex items-center gap-1 ${
                  recording ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
                }`}
              >
                {recording ? <StopCircle size={16} /> : <Mic size={16} />}
                {recording ? 'Stop Recording' : 'Start Recording'}
              </button>
            </div>
          </div>

          <div className="bg-white shadow-lg rounded-xl p-5 max-w-md mx-auto">
            <h2 className="text-lg font-semibold mb-3">Add Party</h2>
            <input
              type="text"
              placeholder="Name"
              value={newParty.name}
              onChange={(e) => setNewParty({ ...newParty, name: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 w-full mb-2"
            />
            <input
              type="text"
              placeholder="Registration No"
              value={newParty.regNo}
              onChange={(e) => setNewParty({ ...newParty, regNo: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 w-full mb-2"
            />
            <input
              type="email"
              placeholder="Email"
              value={newParty.email}
              onChange={(e) => setNewParty({ ...newParty, email: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 w-full mb-2"
            />
            <button
              onClick={addParty}
              className="bg-blue-600 text-white w-full py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
            >
              <PlusCircle size={18} /> Add Party
            </button>
          </div>

          {parties.length > 0 && (
            <div className="max-w-md mx-auto mt-5 space-y-3">
              {parties.map((p, i) => (
                <div key={i} className="bg-blue-100 p-3 rounded-lg shadow">
                  <p><strong>Name:</strong> {p.name}</p>
                  <p><strong>Reg No:</strong> {p.regNo}</p>
                  <p><strong>Email:</strong> {p.email}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
