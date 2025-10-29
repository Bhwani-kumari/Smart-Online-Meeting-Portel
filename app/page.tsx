'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [gmail, setGmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showToast, setShowToast] = useState(false); // toast state
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // validate email format only; any password allowed
    if (!gmail || !gmail.includes('@')) {
      setError('Invalid Gmail');
      return;
    }

    // save credentials for later use
    sessionStorage.setItem('authEmail', gmail);
    sessionStorage.setItem('authPassword', password ?? '');

    setError('');

    // show toast first
    setShowToast(true);

    setTimeout(() => {
      setShowToast(false);
      router.push('/dashboard');
// move to address page after toast
    }, 1500); // 1.5 sec toast
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4">
      <div className="flex flex-col items-center w-full max-w-sm p-8 bg-white rounded-2xl shadow-lg space-y-4">
        <h1 className="text-3xl font-bold text-blue-600 mb-6">Login</h1>

        <input
          type="email"
          value={gmail}
          onChange={(e) => setGmail(e.target.value)}
          placeholder="Enter Gmail"
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400"
        />

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter Password (any allowed)"
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400"
        />

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          onClick={handleSubmit}
          className="w-full mt-2 px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
        >
          Login
        </button>
      </div>

      {/* Toast message */}
      {showToast && (
        <div className="fixed top-8 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-black/80 text-white px-6 py-3 rounded-full shadow-lg text-center font-semibold">
            🎉 Very happy, login completely!
          </div>
        </div>
      )}
    </div>
  );
}
