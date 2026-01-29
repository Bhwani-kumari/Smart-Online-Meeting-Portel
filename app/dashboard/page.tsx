'use client';
import { useState } from 'react';
import {
  Home, Users, Video, FolderPlus, Settings,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function DashboardPage() {
  const [active, setActive] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menu = [
    { id: 'home', name: 'Dashboard', icon: <Home size={20} />, path: '/dashboard' },
    { id: 'participants', name: 'Participants', icon: <Users size={20} />, path: '/dashboard/participants' },
    { id: 'meetings', name: 'Meetings', icon: <Video size={20} />, path: '/dashboard/meetings' },
    { id: 'breakout', name: 'Breakout Rooms', icon: <FolderPlus size={20} />, path: '/dashboard/breakout' },
    { id: 'settings', name: 'Settings', icon: <Settings size={20} />, path: '/dashboard/settings' },
  ];

  return (
    <div className="min-h-screen flex bg-blue-50">

      {/* ===== SIDEBAR ===== */}
      <div
        className={`bg-blue-700 flex flex-col p-4 space-y-3 transition-all duration-300
          ${sidebarOpen ? 'w-20 md:w-60' : 'w-16'}
        `}
      >
        {/* TITLE */}
        {sidebarOpen && (
          <h2 className="text-lg md:text-xl font-bold mb-2 text-center hidden md:block text-white">
            My Meeting
          </h2>
        )}

        {/* SIDEBAR TOGGLE */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="self-end mb-3 bg-white text-blue-700 p-2 rounded-full shadow"
        >
          {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>

        {/* MENU ITEMS */}
        {menu.map((item) => (
          <Link href={item.path} key={item.id}>
            <button
              onClick={() => setActive(item.id)}
              className={`flex items-center gap-3 p-3 rounded-lg transition w-full
                bg-white text-blue-700 hover:bg-blue-100
                ${active === item.id ? 'ring-2 ring-blue-400' : ''}
              `}
            >
              {item.icon}
              {sidebarOpen && (
                <span className="hidden md:block">{item.name}</span>
              )}
            </button>
          </Link>
        ))}
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 relative">
        {active === 'home' && (
          <div className="relative w-full h-full">
            <Image
              src="/meeting.png"
              alt="Meeting"
              fill
              priority
              className="object-cover"
            />

            <div className="absolute inset-0 flex items-center justify-center">
              <h1 className="text-4xl md:text-5xl font-bold text-white
                             bg-black/40 px-6 py-4 rounded-xl">
                Welcome to Meeting Dashboard!
              </h1>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}