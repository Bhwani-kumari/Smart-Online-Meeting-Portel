'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  Download,
  Trash2,
  Filter,
  Clock,
  Users,
  User,
  X,
  ChevronLeft
} from 'lucide-react';

interface Transcription {
  _id: string;
  meetingId: string;
  transcriptionName: string;
  transcriptionType: 'group' | 'individual';
  transcribedBy: string;
  duration: number;
  transcriptionContent: string;
  createdAt: string;
  expiresAt: string;
}

type Message = { type: 'success' | 'error'; text: string } | null;

export default function TranscriptsStorePage() {
  const [transcriptions, setTranscriptions] = useState<Transcription[]>([]);
  const [filteredTranscriptions, setFilteredTranscriptions] = useState<Transcription[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [message, setMessage] = useState<Message>(null);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<'all' | 'group' | 'individual'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      console.log('📥 Loading transcriptions...');

      const url = typeFilter === 'all' 
        ? '/api/meeting/transcriptions'
        : `/api/meeting/transcriptions?type=${typeFilter}`;

      const response = await fetch(url);
      
      if (response.ok) {
        const data = await response.json();
        setTranscriptions(data.transcriptions || []);
        setSelectedIds([]);
        setMessage(null);
        console.log('✅ Transcriptions fetched:', data.transcriptions.length);
      } else {
        setMessage({ type: 'error', text: `API error: ${response.status}` });
        setTranscriptions([]);
      }
    } catch (error) {
      console.error('❌ Load error:', error);
      setMessage({ 
        type: 'error', 
        text: 'Failed to load transcriptions. ' + (error instanceof Error ? error.message : 'Unknown error') 
      });
      setTranscriptions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [typeFilter]);

  // Filter transcriptions based on search term
  useEffect(() => {
    const filtered = transcriptions.filter(t =>
      t.transcriptionName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.transcribedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.meetingId.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredTranscriptions(filtered);
  }, [transcriptions, searchTerm]);

  const handleDownload = (transcription: Transcription) => {
    const content = `${transcription.transcriptionName}\n\nType: ${transcription.transcriptionType === 'group' ? 'Group Transcription' : 'Individual Transcription'}\nTranscribed by: ${transcription.transcribedBy}\nDuration: ${Math.floor(transcription.duration / 60)} minutes\nDate: ${new Date(transcription.createdAt).toLocaleString()}\n\n---\n\n${transcription.transcriptionContent}`;
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript-${new Date(transcription.createdAt).toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    
    try {
      setTranscriptions(prev =>
        prev.filter(t => !selectedIds.includes(t._id))
      );
      setSelectedIds([]);
      setMessage({ type: 'success', text: `${selectedIds.length} transcription(s) deleted` });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to delete transcriptions' });
    }
  };

  const toggleSelection = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedIds.length === filteredTranscriptions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredTranscriptions.map(t => t._id));
    }
  };

  const selectedCount = selectedIds.length;
  const daysRemaining = (transcription: Transcription) => {
    const expiresAt = new Date(transcription.expiresAt);
    const now = new Date();
    const daysLeft = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, daysLeft);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-100 p-4 md:p-8">
      {/* Back Button */}
      <Link href="/dashboard" className="mb-6 inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold transition-colors">
        <ChevronLeft size={20} />
        Back to Dashboard
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-4 bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 rounded-3xl shadow-2xl ring-4 ring-blue-200/50">
            <FileText className="w-8 h-8 text-white drop-shadow-lg" />
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
              Transcripts Store
            </h1>
            <p className="text-gray-600 font-medium mt-1">Manage your meeting transcriptions (auto-deletes after 1 week)</p>
          </div>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`mb-6 p-4 rounded-3xl border-2 backdrop-blur-xl transition-all duration-300 flex items-center justify-between ${
          message.type === 'success'
            ? 'bg-emerald-50/80 border-emerald-300 text-emerald-700'
            : 'bg-red-50/80 border-red-300 text-red-700'
        }`}>
          <span className="font-semibold">{message.text}</span>
          <button onClick={() => setMessage(null)} className="p-1 hover:bg-white/50 rounded-xl transition-all">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Controls */}
      <div className="mb-6 bg-white/80 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-xl space-y-4">
        {/* Search and Filter Row */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
          {/* Search */}
          <input
            type="text"
            placeholder="Search transcriptions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-3 bg-white/80 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
          />

          {/* Type Filter */}
          <div className="flex gap-2">
            {[
              { value: 'all', label: 'All' },
              { value: 'group', label: '👥 Group', icon: Users },
              { value: 'individual', label: '👤 Individual', icon: User }
            ].map(option => (
              <button
                key={option.value}
                onClick={() => setTypeFilter(option.value as any)}
                className={`px-4 py-3 rounded-2xl font-semibold transition-all duration-300 flex items-center gap-2 flex-shrink-0 ${
                  typeFilter === option.value
                    ? 'bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-lg ring-2 ring-indigo-300'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Selection Controls */}
        {filteredTranscriptions.length > 0 && (
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <label className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedCount === filteredTranscriptions.length && filteredTranscriptions.length > 0}
                onChange={selectAll}
                className="w-5 h-5 rounded-lg accent-indigo-600 cursor-pointer"
              />
              <span className="text-sm font-semibold text-gray-700 group-hover:text-indigo-600 transition-colors">
                Select All ({filteredTranscriptions.length})
              </span>
            </label>

            {selectedCount > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-indigo-600 bg-indigo-100/50 px-3 py-1 rounded-full">
                  {selectedCount} selected
                </span>
                <button
                  onClick={handleDeleteSelected}
                  className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-semibold transition-all hover:shadow-lg"
                >
                  <Trash2 size={18} />
                  Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center h-80 text-center p-12 space-y-4">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-3xl flex items-center justify-center shadow-xl animate-pulse">
            <FileText className="w-12 h-12 text-indigo-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-700">Loading transcriptions...</h3>
        </div>
      )}

      {/* Transcriptions List */}
      {!loading && filteredTranscriptions.length === 0 && (
        <div className="flex flex-col items-center justify-center h-80 text-center p-12 space-y-4">
          <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center shadow-xl">
            <FileText className="w-12 h-12 text-gray-400" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-gray-700">No transcriptions yet</h3>
            <p className="text-gray-500 max-w-sm">Transcriptions will appear here after your meetings. They automatically expire after 1 week.</p>
          </div>
        </div>
      )}

      {/* Transcriptions Grid */}
      {!loading && filteredTranscriptions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTranscriptions.map(transcription => (
            <div
              key={transcription._id}
              className="group relative bg-white/90 backdrop-blur-xl rounded-3xl p-6 border-2 border-gray-200/50 hover:border-indigo-300/50 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-400 overflow-hidden"
            >
              {/* Selection Checkbox */}
              <div className="absolute top-4 right-4 z-10">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(transcription._id)}
                  onChange={() => toggleSelection(transcription._id)}
                  className="w-5 h-5 rounded-lg accent-indigo-600 cursor-pointer"
                />
              </div>

              {/* Type Badge */}
              <div className="mb-4 flex items-center gap-2">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ring-2 ${
                  transcription.transcriptionType === 'group'
                    ? 'bg-blue-100 text-blue-700 ring-blue-300'
                    : 'bg-purple-100 text-purple-700 ring-purple-300'
                }`}>
                  {transcription.transcriptionType === 'group' ? (
                    <>
                      <Users size={14} />
                      Group Transcription
                    </>
                  ) : (
                    <>
                      <User size={14} />
                      Individual Transcription
                    </>
                  )}
                </div>
              </div>

              {/* Transcription Info */}
              <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2 pr-8">
                {transcription.transcriptionName}
              </h3>

              {/* Details */}
              <div className="space-y-2 mb-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-indigo-500 flex-shrink-0" />
                  <span>{transcription.transcribedBy}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-indigo-500 flex-shrink-0" />
                  <span>{new Date(transcription.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg font-medium text-xs">
                    ⏱️ Expires in {daysRemaining(transcription)} days
                  </span>
                </div>
              </div>

              {/* Preview */}
              <div className="mb-4 p-4 bg-gray-50/80 rounded-2xl border border-gray-200/50 max-h-24 overflow-y-auto">
                <p className="text-sm text-gray-700 line-clamp-4">
                  {transcription.transcriptionContent}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-gray-200/50">
                <button
                  onClick={() => handleDownload(transcription)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white rounded-2xl font-semibold transition-all hover:shadow-lg group-hover:shadow-xl"
                >
                  <Download size={18} />
                  Download
                </button>
                <button
                  onClick={() => setTranscriptions(prev => prev.filter(t => t._id !== transcription._id))}
                  className="px-4 py-2.5 bg-red-100 hover:bg-red-200 text-red-600 rounded-2xl font-semibold transition-all hover:shadow-lg"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
