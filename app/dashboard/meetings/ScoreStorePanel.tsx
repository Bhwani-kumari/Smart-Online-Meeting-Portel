'use client';

import { X, Download, FileText } from 'lucide-react';

interface ScoreEntry {
  id: string;
  participantName: string;
  topic: string;
  relevanceScore: number;
  matchedWords: number;
  totalWords: number;
  details: string;
  timestamp: string;
}

interface ScoreStorePanelProps {
  showScoreStore: boolean;
  setShowScoreStore: (show: boolean) => void;
  scoreEntries: ScoreEntry[];
}

export default function ScoreStorePanel({ showScoreStore, setShowScoreStore, scoreEntries }: ScoreStorePanelProps) {
  if (!showScoreStore) return null;

  const downloadCSV = () => {
    const header = ['Participant Name', 'Topic', 'Score', 'Matched Words', 'Total Words', 'Details', 'Recorded At'];
    const rows = scoreEntries.map(entry => [
      entry.participantName,
      entry.topic,
      entry.relevanceScore.toString(),
      entry.matchedWords.toString(),
      entry.totalWords.toString(),
      entry.details.replace(/\r?\n/g, ' '),
      new Date(entry.timestamp).toLocaleString(),
    ]);

    const csvContent = [header, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `score_store_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(scoreEntries, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `score_store_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white/95 backdrop-blur-2xl shadow-2xl z-50 flex flex-col border-l border-white/40 animate-in slide-in-from-right-4 duration-500 overflow-hidden max-h-screen">
      <div className="p-6 border-b border-gray-100/50 bg-gradient-to-b from-white to-white/60 backdrop-blur-sm sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-yellow-400 via-orange-400 to-rose-500 rounded-3xl shadow-2xl ring-4 ring-yellow-200/50">
              <FileText className="w-7 h-7 text-white drop-shadow-lg" />
            </div>
            <div>
              <h2 className="font-black text-2xl text-gray-900 tracking-tight">Score Store</h2>
              <p className="text-sm text-gray-600 font-medium">{scoreEntries.length} saved scores</p>
            </div>
          </div>
          <button 
            onClick={() => setShowScoreStore(false)}
            className="p-3 hover:bg-gray-100 rounded-3xl transition-all duration-300"
          >
            <X className="w-6 h-6 text-gray-700" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 mt-2">
        {scoreEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-12 space-y-4">
            <div className="w-24 h-24 bg-gradient-to-br from-yellow-100 to-orange-100 rounded-3xl flex items-center justify-center shadow-xl">
              <Download className="w-10 h-10 text-yellow-600" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-700">No score records yet</h3>
              <p className="text-gray-500 max-w-sm">Start a live topic score session and the results will appear here.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {scoreEntries.map((entry) => (
              <div key={entry.id} className="bg-white border border-gray-200 rounded-3xl p-4 shadow-sm hover:shadow-lg transition-all duration-300">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <div>
                    <p className="text-sm text-gray-500 uppercase tracking-[0.18em]">{entry.topic}</p>
                    <h3 className="text-lg font-semibold text-gray-900">{entry.participantName}</h3>
                  </div>
                  <div className="rounded-3xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-sm font-bold text-white">
                    {entry.relevanceScore}%
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                  <div><span className="font-semibold text-gray-800">Matched</span>: {entry.matchedWords}</div>
                  <div><span className="font-semibold text-gray-800">Words</span>: {entry.totalWords}</div>
                  <div className="col-span-2"><span className="font-semibold text-gray-800">Recorded</span>: {new Date(entry.timestamp).toLocaleString()}</div>
                </div>
                {entry.details ? (
                  <p className="text-sm text-gray-600 leading-6">{entry.details}</p>
                ) : (
                  <p className="text-sm text-gray-500">No transcript details available.</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-6 border-t border-gray-100/50 bg-gradient-to-t from-white/60 backdrop-blur-sm sticky bottom-0 z-10">
        <div className="flex gap-3">
          <button 
            onClick={downloadCSV}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-3xl bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold shadow-lg hover:from-yellow-500 hover:to-orange-600 transition-all duration-300"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button 
            onClick={downloadJSON}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-3xl bg-gray-900 text-white font-semibold shadow-lg hover:bg-gray-800 transition-all duration-300"
          >
            <FileText className="w-4 h-4" />
            Export JSON
          </button>
        </div>
      </div>
    </div>
  );
}
