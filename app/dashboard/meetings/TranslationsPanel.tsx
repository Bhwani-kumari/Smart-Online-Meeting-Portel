'use client';
import { X, Languages, Clock, Download, Save } from 'lucide-react';

interface TranslationLog {
  id: string;
  content: string;
  fromLanguage: string;
  toLanguage: string;
  createdAt: string;
}

interface TranslationsPanelProps {
  show: boolean;
  onClose: () => void;
  translations: TranslationLog[];
}

export default function TranslationsPanel({
  show,
  onClose,
  translations,
}: TranslationsPanelProps) {
  if (!show) return null;

  const handleDownload = (translation: TranslationLog) => {
    const blob = new Blob([translation.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translation-${new Date(translation.createdAt).toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div 
      className="fixed right-0 top-0 h-full w-96 bg-white/95 backdrop-blur-2xl shadow-2xl z-50 flex flex-col border-l border-white/40 animate-in slide-in-from-right-4 duration-500 overflow-hidden max-h-screen"
    >
      {/* Header */}
      <div className="p-6 border-b border-gray-100/50 bg-gradient-to-b from-white to-white/60 backdrop-blur-sm sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-purple-500 via-indigo-600 to-purple-500 rounded-3xl shadow-2xl ring-4 ring-purple-200/50">
              <Languages className="w-7 h-7 text-white drop-shadow-lg" />
            </div>
            <div>
              <h2 className="font-black text-2xl bg-gradient-to-r from-gray-900 via-purple-900 to-gray-800 bg-clip-text text-transparent tracking-tight">
                Translations
              </h2>
              <p className="text-sm text-gray-600 font-medium">{translations.length} saved translations</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-3 hover:bg-purple-50/50 backdrop-blur-sm rounded-3xl transition-all duration-300 group hover:scale-110 hover:shadow-lg"
          >
            <X className="w-7 h-7 text-gray-700 group-hover:text-purple-600 transition-all" />
          </button>
        </div>
      </div>

      {/* Translations List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 mt-2">
        {translations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-80 text-center p-12 space-y-4">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center shadow-xl">
              <Languages className="w-12 h-12 text-gray-400" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-700">No translations yet</h3>
              <p className="text-gray-500 max-w-sm">Saved translations will appear here.</p>
            </div>
          </div>
        ) : (
          translations.map((translation) => (
            <div key={translation.id} className="group relative bg-white/70 backdrop-blur-xl rounded-3xl p-6 border border-gray-200/50 hover:border-purple-300/50 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-400">
              <div className="flex items-start gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(translation.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-gray-100 rounded-full text-gray-600 font-medium text-xs">
                        {translation.fromLanguage.toUpperCase()} to {translation.toLanguage.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap max-h-60 overflow-y-auto custom-scrollbar">
                    {translation.content}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-200/30">
                <button
                  onClick={() => handleDownload(translation)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-semibold text-sm shadow-lg transition-all duration-300 bg-gradient-to-r from-purple-500 to-indigo-500 text-white hover:from-purple-600 hover:to-indigo-600"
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