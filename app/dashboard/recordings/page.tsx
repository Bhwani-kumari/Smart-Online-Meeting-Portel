'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  setSelectedRecordingIds,
  type DashboardRecording,
} from '../lib/dashboardStore';

type Message = { type: 'success' | 'error'; text: string } | null;

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

const getRecordingId = (recording: any) => {
  return recording._id?.toString?.() || recording.id || `rec-${recording.recordingName || ''}-${recording.recordedBy || ''}-${recording.createdAt || ''}`;
};

export default function RecordingsStorePage() {
  const [recordings, setRecordings] = useState<any[]>([]); // Store full recording objects
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [message, setMessage] = useState<Message>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      console.log('📥 Loading recordings...');
      
      let dbRecordings = [];
      let recordingsError = null;
      
      // Fetch recordings from MongoDB API with error handling
      try {
        const recordingsResponse = await fetch('/api/meeting/recordings');
        if (recordingsResponse.ok) {
          const recordingsJson = await recordingsResponse.json();
          dbRecordings = recordingsJson.recordings || [];
          console.log('✅ DB Recordings:', dbRecordings.length);
        } else {
          recordingsError = `Recordings API error: ${recordingsResponse.status}`;
          console.warn('⚠️ ' + recordingsError);
        }
      } catch (err) {
        recordingsError = err instanceof Error ? err.message : 'Failed to fetch recordings';
        console.warn('⚠️ Recordings fetch error:', recordingsError);
      }

      // Store full recording objects (not just metadata)
      setRecordings(dbRecordings);
      setSelectedIds([]);

      // Show warning if MongoDB is not connected
      if (recordingsError) {
        if (recordingsError.includes('ECONNREFUSED') || recordingsError.includes('connection')) {
          setMessage({ 
            type: 'error', 
            text: '⚠️ MongoDB not connected. Make sure MongoDB is running on port 27017.' 
          });
        } else {
          setMessage({ 
            type: 'error', 
            text: 'Could not load recordings. ' + recordingsError 
          });
        }
      }

      console.log('✅ Data loaded - Recordings:', dbRecordings.length);
    } catch (error) {
      console.error('❌ Load error:', error);
      setMessage({ type: 'error', text: 'Unexpected error: ' + (error instanceof Error ? error.message : 'Unknown') });
      // Ensure UI is still usable with empty data
      setRecordings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    
    // Auto-refresh recordings every 5 seconds
    const interval = setInterval(() => {
      loadData();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const selectedCount = useMemo(
    () => selectedIds.length,
    [selectedIds]
  );

  const toggleSelection = (recordingId: string) => {
    setSelectedIds((prev) => {
      const next = prev.includes(recordingId)
        ? prev.filter((id) => id !== recordingId)
        : [...prev, recordingId];
      setSelectedRecordingIds(next);
      return next;
    });
  };

  const downloadRecording = (recording: any) => {
    try {
      let blob;
      
      // Handle different data formats
      if (!recording.recordingData) {
        setMessage({ type: 'error', text: 'No recording data available' });
        return;
      }

      if (typeof recording.recordingData === 'string') {
        // If it's a data URL (starts with data:)
        if (recording.recordingData.startsWith('data:')) {
          const [header, data] = recording.recordingData.split(',');
          if (data) {
            try {
              const binaryString = atob(data);
              const bytes = new Uint8Array(binaryString.length);
              for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
              }
              blob = new Blob([bytes], { type: 'video/webm' });
            } catch (err) {
              console.error('Base64 decode error for', recording.recordingName, err);
              setMessage({ type: 'error', text: 'Failed to process recording' });
              return;
            }
          } else {
            return;
          }
        } else {
          // Plain base64 string
          try {
            const binaryString = atob(recording.recordingData);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
              bytes[i] = binaryString.charCodeAt(i);
            }
            blob = new Blob([bytes], { type: 'video/webm' });
          } catch (err) {
            console.error('Base64 decode error for', recording.recordingName, err);
            setMessage({ type: 'error', text: 'Failed to process recording' });
            return;
          }
        }
      } else if (recording.blob) {
        // If it's already a blob
        blob = recording.blob;
      } else {
        blob = new Blob([recording.recordingData], { type: 'video/webm' });
      }

      if (blob) {
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `${recording.recordedBy || 'recording'}-${new Date(recording.createdAt).getTime()}.webm`;
        link.click();
        URL.revokeObjectURL(blobUrl);
        setMessage({ type: 'success', text: `Downloaded recording for ${recording.recordedBy || 'Unknown'}` });
      }
    } catch (err) {
      console.error('Error downloading recording:', err);
      setMessage({ type: 'error', text: 'Failed to download recording' });
    }
  };

  const downloadSelectedRecordings = async () => {
    if (selectedIds.length === 0) {
      setMessage({ type: 'error', text: 'No recordings selected' });
      return;
    }

    try {
      // Filter selected recordings from current data
      const selectedRecordings = recordings.filter((r: any) => {
        const recordId = getRecordingId(r);
        return selectedIds.includes(recordId);
      });

      if (selectedRecordings.length === 0) {
        setMessage({ type: 'error', text: 'Selected recordings not found' });
        return;
      }

      console.log(`📥 Downloading ${selectedRecordings.length} recording(s)...`);

      // Download each recording
      let successCount = 0;
      for (const rec of selectedRecordings) {
        try {
          let blob;
          
          // Handle different data formats
          if (!rec.recordingData) {
            console.warn('No recording data for:', rec.recordingName);
            continue;
          }

          if (typeof rec.recordingData === 'string') {
            // If it's a data URL (starts with data:)
            if (rec.recordingData.startsWith('data:')) {
              const [header, data] = rec.recordingData.split(',');
              if (data) {
                try {
                  const binaryString = atob(data);
                  const bytes = new Uint8Array(binaryString.length);
                  for (let i = 0; i < binaryString.length; i++) {
                    bytes[i] = binaryString.charCodeAt(i);
                  }
                  blob = new Blob([bytes], { type: 'video/webm' });
                } catch (err) {
                  console.error('Base64 decode error for', rec.recordingName, err);
                  continue;
                }
              } else {
                continue;
              }
            } else {
              // Plain base64 string
              try {
                const binaryString = atob(rec.recordingData);
                const bytes = new Uint8Array(binaryString.length);
                for (let i = 0; i < binaryString.length; i++) {
                  bytes[i] = binaryString.charCodeAt(i);
                }
                blob = new Blob([bytes], { type: 'video/webm' });
              } catch (err) {
                console.error('Base64 decode error for', rec.recordingName, err);
                continue;
              }
            }
          } else {
            blob = new Blob([rec.recordingData], { type: 'video/webm' });
          }

          if (blob) {
            const blobUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = `${rec.recordedBy}-${new Date(rec.createdAt).getTime()}.webm`;
            link.click();
            URL.revokeObjectURL(blobUrl);
            successCount++;

            // Small delay between downloads
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        } catch (err) {
          console.error('Error downloading single recording:', err);
          continue;
        }
      }

      setMessage({ type: 'success', text: `Downloaded ${successCount}/${selectedRecordings.length} recording(s)` });
    } catch (error) {
      console.error('Download error:', error);
      setMessage({ type: 'error', text: 'Failed to download recordings' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Recording Store</h1>
            <p className="text-slate-600">Meeting recordings captured from Meetings.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold">
              Back to Dashboard
            </Link>
            <Link
              href="/dashboard/score"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors"
            >
              Send Selected to Score ({selectedCount})
            </Link>
            <button
              onClick={downloadSelectedRecordings}
              disabled={selectedCount === 0}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              📥 Download Selected ({selectedCount})
            </button>
          </div>
        </div>

        {message && (
          <div className={`rounded-xl px-4 py-3 text-sm font-medium ${message.type === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
            {message.text}
          </div>
        )}

        <section className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Recordings ({recordings.length})</h2>
          {loading ? (
            <p className="text-slate-500">Loading...</p>
          ) : recordings.length === 0 ? (
            <p className="text-slate-500">No recordings stored yet. Start recording in Meetings first.</p>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-auto pr-1">
              {recordings.map((recording) => {
                const recordId = getRecordingId(recording);
                const checked = selectedIds.includes(recordId);
                return (
                  <div key={recordId} className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                    <div className="flex items-start justify-between gap-3">
                      <label className="flex items-start gap-3 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          className="mt-1"
                          checked={checked}
                          onChange={() => toggleSelection(recordId)}
                        />
                <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-900">{recording.recordedBy || 'Unknown'}</p>
                          <p className="text-sm text-slate-600 truncate">{recording.recordingName || 'Recording'}</p>
                          <p className="text-xs text-slate-500 mt-1">{formatDateTime(recording.createdAt)}</p>
                          {recording.recordingType && (
                            <p className="text-xs text-emerald-600 font-medium mt-1">
                              {recording.recordingType === 'individual' ? '👤 Individual' : '👥 Group'} 
                              {recording.duration ? ` • ${Math.floor(recording.duration / 60)}m ${recording.duration % 60}s` : ''}
                              {recording.recordingSize ? ` • ${(recording.recordingSize / 1024 / 1024).toFixed(1)}MB` : ''}
                            </p>
                          )}
                        </div>
                      </label>
                      <button
                        onClick={() => downloadRecording(recording)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold"
                      >
                        Download
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
