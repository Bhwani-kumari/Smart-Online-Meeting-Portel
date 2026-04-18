'use client';
import { X, Lock } from 'lucide-react';
import { useState } from 'react';

interface HostControlsAuthProps {
  onClose: () => void;
  onAuthenticated: (email: string) => void;
  allowedHostEmail?: string;
  loggedInEmail?: string;
}

export default function HostControlsAuth({ onClose, onAuthenticated, allowedHostEmail, loggedInEmail }: HostControlsAuthProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const normalizedLoggedInEmail = loggedInEmail?.trim().toLowerCase();
      const normalizedEnteredEmail = email.trim().toLowerCase();

      if (!normalizedLoggedInEmail) {
        setError('Home page login Gmail not found');
        setLoading(false);
        return;
      }

      if (normalizedEnteredEmail !== normalizedLoggedInEmail) {
        setError('Host controls sirf home page login wale Gmail se open hoga.');
        setLoading(false);
        return;
      }

      onAuthenticated(email.trim());
    } catch (err) {
      setError('Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[75] flex items-center justify-center p-4">
      <div className="bg-[#202124] text-white rounded-2xl shadow-2xl max-w-md w-full border border-gray-800 animate-in fade-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="p-6 flex items-center justify-between border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/20 rounded-full">
              <Lock size={20} className="text-blue-400" />
            </div>
            <h2 className="text-xl font-semibold">Host Controls</h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-700 rounded-full transition-colors"
          >
            <X size={24} className="text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div>
            <p className="text-gray-300 text-sm mb-4">
              Host controls open karne ke liye wahi Gmail enter karein jo home page par login hua hai.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="Enter your email"
                className="w-full px-4 py-2.5 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                disabled={loading}
                required
              />
            </div>

            {error && (
              <div className="bg-red-900/30 border border-red-800/50 rounded-lg p-3">
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg transition duration-200 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Verifying...
                </>
              ) : (
                'Verify & Continue'
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-gray-700">
            <p className="text-xs text-gray-400 text-center">
              Only the home login Gmail can verify host controls.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
