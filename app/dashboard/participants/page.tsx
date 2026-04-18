'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Download, RefreshCw, Search, Users, ArrowLeft, Calendar, ChevronRight } from 'lucide-react';

type AttendanceRecord = {
  _id: string;
  meetingId: string;
  userName: string;
  userEmail: string;
  purpose?: string;
  inTime: string;
  outTime: string | null;
  createdAt: string;
};

type Message = { type: 'success' | 'error'; text: string } | null;

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

function csvEscape(value: any) {
  const strValue = String(value || '');
  if (strValue.includes(',') || strValue.includes('"') || strValue.includes('\n')) {
    return `"${strValue.replace(/"/g, '""')}"`;
  }
  return strValue;
}

export default function ParticipantsPage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState<Message>(null);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);

  const loadRecords = async () => {
    setLoading(true);
    setMessage(null);
    try {
      console.log("Fetching from: /api/dashboard/participants");
      const response = await fetch('/api/dashboard/participants');
      
      if (!response.ok) {
        throw new Error(`Server returned ${response.status}: ${response.statusText}`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new TypeError("Oops, we didn't get JSON! Check if the API route exists.");
      }

      const data = await response.json();
      setRecords(data.participants || data);
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: 'Could not load participants list.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRecords();
  }, []);

  // Group records by Meeting ID to show "Purpose + Date" first
  const groupedSessions = useMemo(() => {
    const groups: Record<string, { meetingId: string, purpose: string, date: string, count: number, records: AttendanceRecord[] }> = {};
    
    records.forEach(record => {
      const key = record.meetingId;
      if (!groups[key]) {
        groups[key] = {
          meetingId: record.meetingId,
          purpose: '',
          date: new Date(record.createdAt).toLocaleDateString(),
          count: 0,
          records: []
        };
      }

      const trimmedPurpose = record.purpose?.trim();
      if (trimmedPurpose) {
        groups[key].purpose = trimmedPurpose;
      }

      groups[key].records.push(record);
      groups[key].count++;
    });

    Object.values(groups).forEach(group => {
      if (!group.purpose.trim()) {
        group.purpose = 'General Meeting';
      }
    });
    
    return Object.values(groups).sort((a, b) => 
      new Date(b.records[0].createdAt).getTime() - new Date(a.records[0].createdAt).getTime()
    );
  }, [records]);

  // Filter logic for participants inside a selected meeting
  const filteredParticipants = useMemo(() => {
    const q = query.trim().toLowerCase();
    const source = selectedMeetingId 
      ? records.filter(r => r.meetingId === selectedMeetingId)
      : records;

    if (!q) return source;
    return source.filter(
      (record) =>
        record.userName.toLowerCase().includes(q) ||
        record.userEmail.toLowerCase().includes(q)
    );
  }, [records, query, selectedMeetingId]);

  const downloadCsv = () => {
    const header = ['Name', 'Email', 'Purpose', 'In Time', 'Out Time'];
    const rows = filteredParticipants.map((record) => [
      record.userName,
      record.userEmail,
      record.purpose || 'N/A',
      formatDateTime(record.inTime),
      record.outTime ? formatDateTime(record.outTime) : 'Active',
    ]);

    const csv = [header, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
    // Adding UTF-8 BOM (\ufeff) so Excel detects the encoding correctly
    const blob = new Blob(["\ufeff" + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `participants-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage({ type: 'success', text: 'Participants list downloaded.' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {selectedMeetingId ? (
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSelectedMeetingId(null)}
                className="p-3 bg-white rounded-xl shadow-sm hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft size={24} className="text-slate-600" />
              </button>
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-slate-900">
                  {groupedSessions.find(s => s.meetingId === selectedMeetingId)?.purpose}
                </h1>
                <p className="text-slate-500 font-medium">Student Attendance List</p>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-slate-900">Meeting History</h1>
              <p className="text-slate-600 mt-1">Select a meeting to view participant details.</p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
            >
              Back to Dashboard
            </Link>
            <button
              type="button"
              onClick={() => void loadRecords()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-semibold shadow-md hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 transition-all"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
            <button
              type="button"
              onClick={downloadCsv}
              disabled={selectedMeetingId ? filteredParticipants.length === 0 : records.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold shadow-md hover:bg-emerald-700 hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              <Download size={16} />
              Download CSV
            </button>
          </div>
        </div>

        {message && (
          <div
            className={`rounded-xl px-4 py-3 text-sm font-semibold ${
              message.type === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
            }`}
          >
            {message.text}
          </div>
        )}

        {loading ? (
          <p className="text-center py-20 text-slate-500 font-medium animate-pulse">Loading data from database...</p>
        ) : records.length === 0 ? (
          <div className="text-center py-20">
            <Users size={48} className="mx-auto mb-4 text-slate-300" />
            <p className="text-slate-600 font-medium text-lg">No participants yet</p>
            <p className="text-slate-500 text-sm mt-2">Start a meeting to record attendance</p>
          </div>
        ) : !selectedMeetingId ? (
          /* Grid View of Meetings */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groupedSessions.map((session) => (
              <div 
                key={session.meetingId}
                onClick={() => setSelectedMeetingId(session.meetingId)}
                className="group bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <Calendar size={24} />
                  </div>
                  <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
                    {session.count} Students
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">{session.purpose}</h3>
                <p className="text-slate-500 text-sm mb-4">{session.date}</p>
                <div className="flex items-center text-indigo-600 font-bold text-sm">
                  View Details <ChevronRight size={16} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Detailed Table View */
          <section className="bg-white/90 backdrop-blur rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-5 md:p-6 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <Users size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Attendance Record</h2>
              </div>

              <div className="relative w-full md:w-80">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search student..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            </div>

            <div className="overflow-auto max-h-[60vh]">
              <table className="w-full min-w-[700px]">
                <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
                  <tr className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="px-6 py-4">#</th>
                    <th className="px-6 py-4">Student Name</th>
                    <th className="px-6 py-4">Gmail</th>
                    <th className="px-6 py-4">In Time</th>
                    <th className="px-6 py-4">Out Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredParticipants.map((record, index) => (
                    <tr key={record._id || `${record.meetingId}-${record.userEmail}-${index}`} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-slate-400 font-medium">{index + 1}</td>
                      <td className="px-6 py-4 font-bold text-slate-900">{record.userName}</td>
                      <td className="px-6 py-4 text-slate-600">{record.userEmail}</td>
                      <td className="px-6 py-4 text-slate-500 text-sm">{formatDateTime(record.inTime)}</td>
                      <td className="px-6 py-4">
                        {record.outTime ? (
                          <span className="text-slate-500 text-sm">{formatDateTime(record.outTime)}</span>
                        ) : (
                          <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg">Active</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
