'use client';
import { X, FileText, Clock, Download, Save, Users, User } from 'lucide-react';
import { useState } from 'react';

interface Transcript {
  id: string;
  content: string;
  timestamp: Date;
}

interface TranscriptsPanelProps {
  show?: boolean;
  onClose?: () => void;
  transcripts: Transcript[];
  isPage?: boolean;
  meetingId?: string;
}

export default function TranscriptsPanel({
  show = false,
  onClose = () => {},
  transcripts,
  isPage = false,
  meetingId = 'unknown-meeting',
}: TranscriptsPanelProps) {
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  if (!isPage && !show) return null;

  const handleDownload = (transcript: Transcript) => {
    const blob = new Blob([transcript.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript-${transcript.timestamp.toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveTranscriptions = async (type: 'group' | 'individual') => {
    if (transcripts.length === 0) {
      setSaveMessage({ type: 'error', text: 'No transcriptions to save' });
      return;
    }

    setSaving(true);
    try {
      const combinedContent = transcripts.map(t => t.content).join('\n\n---\n\n');
      
      const response = await fetch('/api/meeting/transcriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          meetingId: meetingId,
          transcriptionName: `Meeting Transcription - ${type} - ${new Date().toLocaleString()}`,
          transcriptionType: type,
          transcriptionContent: combinedContent,
          transcribedBy: 'System',
          duration: 0
        }),
      });

      if (!response.ok) {
        setSaveMessage({ type: 'error', text: 'Failed to save transcription' });
      } else {
        setSaveMessage({ type: 'success', text: 'Transcription saved successfully' });
      }
    } catch (error) {
      setSaveMessage({ type: 'error', text: 'Error saving transcription' });
    } finally {
      setSaving(false);
    }
  };

  const containerClasses = isPage
    ? "w-full bg-white/95 backdrop-blur-2xl shadow-2xl rounded-3xl border border-white/40 overflow-hidden"
    : "fixed right-0 top-0 h-full w-96 bg-white/95 backdrop-blur-2xl shadow-2xl z-50 flex flex-col border-l border-white/40 animate-in slide-in-from-right-4 duration-500 overflow-hidden max-h-screen";

  return (
    <div 
      className={containerClasses}
    >
      {/* Header */}
      <div className="p-6 border-b border-gray-100/50 bg-gradient-to-b from-white to-white/60 backdrop-blur-sm sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 via-indigo-600 to-blue-500 rounded-3xl shadow-2xl ring-4 ring-blue-200/50">
              <FileText className="w-7 h-7 text-white drop-shadow-lg" />
            </div>
            <div>
              <h2 className="font-black text-2xl bg-gradient-to-r from-gray-900 via-blue-900 to-gray-800 bg-clip-text text-transparent tracking-tight">
                Transcripts
              </h2>
              <p className="text-sm text-gray-600 font-medium">{transcripts.length} saved transcripts</p>
            </div>
          </div>
          {!isPage && (
            <button
              onClick={onClose}
              className="p-3 hover:bg-blue-50/50 backdrop-blur-sm rounded-3xl transition-all duration-300 group hover:scale-110 hover:shadow-lg"
            >
              <X className="w-7 h-7 text-gray-700 group-hover:text-blue-600 transition-all" />
            </button>
          )}
        </div>
      </div>

      {/* Transcripts List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 mt-2">
        {transcripts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-80 text-center p-12 space-y-4">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center shadow-xl">
              <FileText className="w-12 h-12 text-gray-400" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-700">No transcripts yet</h3>
              <p className="text-gray-500 max-w-sm">Saved transcripts will appear here.</p>
            </div>
          </div>
        ) : (
          transcripts.map((transcript) => (
            <div key={transcript.id} className="group relative bg-white/70 backdrop-blur-xl rounded-3xl p-6 border border-gray-200/50 hover:border-blue-300/50 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-400">
              <div className="flex items-start gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{transcript.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap max-h-60 overflow-y-auto custom-scrollbar">
                    {transcript.content}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-200/30">
                <button
                  onClick={() => handleDownload(transcript)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-semibold text-sm shadow-lg transition-all duration-300 bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:from-blue-600 hover:to-indigo-600"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}