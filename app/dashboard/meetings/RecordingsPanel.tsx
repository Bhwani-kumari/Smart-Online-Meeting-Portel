'use client';
import { 
  X, 
  Video, 
  Download, 
  Clock, 
  User, 
  Calendar, 
  FileVideo, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Play,
  Pause,
  Volume2,
  Share2
} from 'lucide-react';
import { useState, useRef } from 'react';

interface Recording {
  id: string;
  email: string;
  blob: Blob;
  timestamp: Date;
}

interface RecordingsPanelProps {
  showRecordings: boolean;
  setShowRecordings: (show: boolean) => void;
  recordings: Recording[];
}

export default function RecordingsPanel({
  showRecordings,
  setShowRecordings,
  recordings,
}: RecordingsPanelProps) {
  const [downloading, setDownloading] = useState<{ [key: string]: boolean }>({});
  const panelRef = useRef<HTMLDivElement>(null);

  const formatDuration = (blob: Blob) => {
    // Simulate duration calculation
    return Math.floor(Math.random() * 120 + 30); // 30-150 seconds
  };

  const formatFileSize = (blob: Blob) => {
    const size = blob.size;
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleDownload = async (recording: Recording) => {
    const id = recording.id;
    setDownloading(prev => ({ ...prev, [id]: true }));
    
    try {
      const url = URL.createObjectURL(recording.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meeting-recording-${recording.email}-${recording.timestamp.toISOString().split('T')[0]}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setTimeout(() => {
        setDownloading(prev => ({ ...prev, [id]: false }));
      }, 1500);
    }
  };

  const handleShare = (recording: Recording) => {
    if (navigator.share) {
      navigator.share({
        title: `Meeting Recording - ${recording.email}`,
        text: `Download this meeting recording`,
        url: window.location.origin,
      });
    }
  };

  if (!showRecordings) return null;

  return (
    <div 
      ref={panelRef}
      className="fixed right-0 top-0 h-full w-96 bg-white/95 backdrop-blur-2xl shadow-2xl z-50 flex flex-col border-l border-white/40 animate-in slide-in-from-right-4 duration-500 overflow-hidden max-h-screen"
    >
      {/* Header */}
      <div className="p-6 border-b border-gray-100/50 bg-gradient-to-b from-white to-white/60 backdrop-blur-sm sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-red-500 via-red-600 to-orange-500 rounded-3xl shadow-2xl ring-4 ring-red-200/50">
              <Video className="w-7 h-7 text-white drop-shadow-lg" />
            </div>
            <div>
              <h2 className="font-black text-2xl bg-gradient-to-r from-gray-900 via-red-900 to-gray-800 bg-clip-text text-transparent tracking-tight">
                Recordings
              </h2>
              <p className="text-sm text-gray-600 font-medium">{recordings.length} saved sessions</p>
            </div>
          </div>
          <button 
            onClick={() => setShowRecordings(false)}
            className="p-3 hover:bg-red-50/50 backdrop-blur-sm rounded-3xl transition-all duration-300 group hover:scale-110 hover:shadow-lg"
          >
            <X className="w-7 h-7 text-gray-700 group-hover:text-red-600 transition-all" />
          </button>
        </div>
      </div>

      {/* Recordings List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 mt-2">
        {recordings.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-80 text-center p-12 space-y-4">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center shadow-xl">
              <FileVideo className="w-12 h-12 text-gray-400" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-700">No recordings yet</h3>
              <p className="text-gray-500 max-w-sm">Meeting recordings will appear here once saved.</p>
            </div>
          </div>
        ) : (
          recordings.map((recording) => {
            const duration = formatDuration(recording.blob);
            const fileSize = formatFileSize(recording.blob);
            const isActiveDownload = downloading[recording.id];

            return (
              <div key={recording.id} className="group relative">
                {/* Animated gradient background */}
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-transparent to-orange-500/10 rounded-3xl blur opacity-0 group-hover:opacity-100 transition-all duration-500" />
                
                <div className="relative bg-white/70 backdrop-blur-xl rounded-3xl p-6 border border-gray-200/50 hover:border-red-300/50 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-400 border-opacity-60 group-hover:bg-white/90 overflow-hidden hover:ring-4 ring-red-100/50">
                  {/* Thumbnail/Waveform */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="relative">
                      <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-300">
                        <Play className={`w-8 h-8 text-white drop-shadow-lg ${isActiveDownload ? 'animate-spin' : ''}`} />
                      </div>
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 border-3 border-white rounded-full shadow-lg animate-pulse">
                        <CheckCircle className="w-3 h-3 text-white" fill="currentColor" />
                      </div>
                    </div>

                    {/* Recording Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-bold text-xl text-gray-900 truncate bg-gradient-to-r from-gray-900 to-gray-800 bg-clip-text">
                          {recording.id.split('-')[0].toUpperCase()}
                        </span>
                        <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-bold rounded-full animate-pulse">
                          {duration}s
                        </span>
                      </div>
                      
                      <p className="text-sm font-semibold text-gray-700 mb-1 truncate max-w-xs">
                        {recording.email}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{recording.timestamp ? recording.timestamp.toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          }) : 'Unknown date'}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{recording.timestamp ? recording.timestamp.toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          }) : 'Unknown time'}</span>
                        </div>
                        <span className="ml-auto font-mono">{fileSize}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t border-gray-200/30">
                    <button
                      onClick={() => handleDownload(recording)}
                      disabled={isActiveDownload}
                      className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-2xl font-semibold text-sm shadow-lg transition-all duration-300 hover:shadow-xl active:scale-95 focus:outline-none focus:ring-4 focus:ring-red-500/30 ${
                        isActiveDownload
                          ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                          : 'bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600 shadow-red-500/25'
                      }`}
                    >
                      {isActiveDownload ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <Download className="w-5 h-5" />
                          Download
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={() => handleShare(recording)}
                      className="p-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl shadow-lg hover:shadow-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 hover:scale-105 flex items-center justify-center"
                      title="Share recording"
                    >
                      <Share2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Stats */}
      <div className="p-6 border-t border-gray-100/50 bg-gradient-to-t from-white/60 backdrop-blur-sm sticky bottom-0 z-10">
        <div className="grid grid-cols-2 gap-6 text-center">
          <div className="space-y-2">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-green-100 rounded-3xl flex items-center justify-center mx-auto shadow-lg">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
            <p className="text-2xl font-black text-gray-900">{recordings.length}</p>
            <p className="text-sm text-gray-600 font-medium">Total Recordings</p>
          </div>
          <div className="space-y-2">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-3xl flex items-center justify-center mx-auto shadow-lg">
              <Download className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-2xl font-black text-gray-900">{recordings.reduce((acc, r) => acc + r.blob.size, 0) / (1024*1024) | 0}</p>
            <p className="text-sm text-gray-600 font-medium">Storage Used (MB)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
