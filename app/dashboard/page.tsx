'use client';
import { useState } from 'react';
import { Home, Users, Video, FolderPlus, Settings } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function DashboardPage() {
  const [active, setActive] = useState('home');

  const menu = [
    { id: 'home', name: 'Dashboard', icon: <Home size={20} />, path: '/dashboard' },
    { id: 'participants', name: 'Participants', icon: <Users size={20} />, path: '/dashboard/participants' },
    { id: 'meetings', name: 'Meetings', icon: <Video size={20} />, path: '/dashboard/meetings' },
    { id: 'breakout', name: 'Breakout Rooms', icon: <FolderPlus size={20} />, path: '/dashboard/breakout' },
    { id: 'settings', name: 'Settings', icon: <Settings size={20} />, path: '/dashboard/settings' },
  ];

  return (
    <div className="min-h-screen flex bg-blue-50">
      {/* Sidebar */}
      <div className="w-20 md:w-60 bg-blue-700 text-white flex flex-col p-4 space-y-4">
        <h2 className="text-lg md:text-xl font-bold mb-4 text-center hidden md:block">My Meeting</h2>

        {menu.map((item) => (
          <Link href={item.path} key={item.id}>
            <button
              onClick={() => setActive(item.id)}
              className={`flex items-center gap-3 p-3 rounded-lg hover:bg-blue-600 transition w-full ${
                active === item.id ? 'bg-blue-600' : ''
              }`}
            >
              {item.icon}
              <span className="hidden md:block">{item.name}</span>
            </button>
          </Link>
        ))}
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center p-8">
        {active === 'home' && (
          <div className="text-center">
            <h1 className="text-3xl font-bold text-blue-700 mb-6">
              Welcome to Meeting Dashboard!
            </h1>
            <Image
              src="/meeting.png"
              alt="Meeting"
              width={700}
              height={400}
              className="rounded-xl shadow-lg"
            />
            <p className="mt-4 text-gray-700 text-lg">
              Manage your meetings easily here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
