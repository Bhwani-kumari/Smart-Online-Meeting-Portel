'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !password) {
      setError('Please fill all fields.');
      return;
    }
    if (!email.includes('@')) {
      setError('Invalid Email.');
      return;
    }

    const user = { name, email, phone, password, status: 'Active', bonuses: '0 USD' };
    const existing = JSON.parse(localStorage.getItem('customers') || '[]');
    localStorage.setItem('customers', JSON.stringify([...existing, user]));

    sessionStorage.setItem('authEmail', email);
    sessionStorage.setItem('authPassword', password);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-600">
      <form
        onSubmit={handleSubmit}
        className="bg-white/10 backdrop-blur-md text-white p-8 rounded-2xl shadow-lg w-80 space-y-3"
      >
        <h1 className="text-2xl font-bold text-center mb-3">Hotel Login</h1>

        <input
          placeholder="Name"
          className="w-full px-3 py-2 rounded border border-white bg-transparent placeholder-white focus:ring-2 focus:ring-white"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          placeholder="Email"
          className="w-full px-3 py-2 rounded border border-white bg-transparent placeholder-white focus:ring-2 focus:ring-white"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          placeholder="Phone"
          className="w-full px-3 py-2 rounded border border-white bg-transparent placeholder-white focus:ring-2 focus:ring-white"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full px-3 py-2 rounded border border-white bg-transparent placeholder-white focus:ring-2 focus:ring-white"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="text-red-200 text-sm text-center">{error}</p>}

        <button
          type="submit"
          className="w-full bg-white text-green-700 py-2 rounded font-semibold hover:bg-gray-100 transition"
        >
          Login
        </button>
      </form>
    </div>
  );
}
