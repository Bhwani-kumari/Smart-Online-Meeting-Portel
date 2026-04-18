'use client';
import { useState } from 'react';
import {
  Home,
  Users,
  Video,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function DashboardPage() {
  const [active, setActive] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menu = [
    { id: 'home', name: 'Dashboard', icon: <Home size={22} />, path: '/dashboard' },
    { id: 'participants', name: 'Participants', icon: <Users size={22} />, path: '/dashboard/participants' },
    { id: 'meetings', name: 'Meetings', icon: <Video size={22} />, path: '/dashboard/meetings' },
    { id: 'create-link', name: 'Create New Link', icon: <Plus size={22} />, path: '/dashboard/create-link' },
    { id: 'settings', name: 'Settings', icon: <Settings size={22} />, path: '/dashboard/settings' },
  ];

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-100">
      <div
        className={`relative bg-gradient-to-b from-indigo-900 via-blue-900 to-slate-900 flex flex-col transition-all duration-500 shadow-2xl backdrop-blur-xl border-r-4 border-white/20
        ${sidebarOpen ? 'w-20 md:w-72' : 'w-20'}`}
      >
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute top-3 right-3 z-20 p-2 bg-white/20 hover:bg-white/30 backdrop-blur-xl rounded-xl shadow-xl transition-all duration-300 hover:scale-105 border border-white/40 group"
        >
          {sidebarOpen ? (
            <ChevronLeft size={18} className="text-white mx-auto group-hover:-translate-x-1 transition-transform" />
          ) : (
            <ChevronRight size={18} className="text-white mx-auto group-hover:translate-x-1 transition-transform" />
          )}
        </button>

        <div className="pt-12 px-4 pb-4 md:px-6 flex flex-col items-center md:items-start gap-4">
          {sidebarOpen && (
            <div className="flex flex-col items-center md:items-start gap-2 w-full">
              <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-blue-600 rounded-3xl flex items-center justify-center shadow-2xl border-4 border-white/30">
                <Video className="w-9 h-9 text-white drop-shadow-lg" />
              </div>
              <div className="text-center md:text-left">
                <h1 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent drop-shadow-2xl">
                  Meeting Pro
                </h1>
                <p className="text-xs text-blue-200 font-medium tracking-wider opacity-80">Professional Edition</p>
              </div>
            </div>
          )}
        </div>

        <nav className="flex-1 px-2 md:px-4 py-2 space-y-1.5">
          {menu.map((item) => (
            <Link href={item.path} key={item.id} className="w-full block">
              <div
                onClick={() => setActive(item.id)}
                className={`group flex items-center gap-3 p-3 md:p-3.5 rounded-2xl transition-all duration-500 cursor-pointer backdrop-blur-xl border-2 border-transparent hover:border-white/30 hover:shadow-2xl hover:-translate-y-1 relative overflow-hidden
                  ${
                    active === item.id
                      ? 'bg-gradient-to-r from-white/20 via-blue-400/20 to-emerald-400/20 border-white/50 shadow-3xl bg-white/10 ring-2 ring-white/30'
                      : 'bg-white/10 hover:bg-white/20 text-blue-100 hover:text-white'
                  }`}
              >
                <div
                  className={`p-2.5 md:p-3 rounded-xl transition-all duration-300 flex-shrink-0 shadow-lg
                  ${
                    active === item.id
                      ? 'bg-gradient-to-r from-white/40 to-blue-200/40 group-hover:scale-110'
                      : 'bg-white/30 group-hover:bg-white/50 group-hover:scale-[1.05]'
                  }`}
                >
                  {item.icon}
                </div>

                {sidebarOpen && (
                  <div className="hidden md:block flex-1 min-w-0">
                    <span className="font-bold text-base tracking-wide">{item.name}</span>
                    {active === item.id && (
                      <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-1.5 h-14 bg-gradient-to-b from-emerald-400 to-blue-500 rounded-full shadow-lg animate-pulse" />
                    )}
                  </div>
                )}

                {active === item.id && (
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 blur-xl -z-10 animate-pulse" />
                )}
              </div>
            </Link>
          ))}
        </nav>

        {sidebarOpen && (
          <div className="p-6 pt-2">
            <div className="bg-gradient-to-r from-emerald-500/20 to-teal-500/20 backdrop-blur-xl p-6 rounded-3xl border-2 border-emerald-400/40 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-ping shadow-lg" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-emerald-100 tracking-wide">Pro Status: Active</p>
                  <p className="text-xs text-emerald-200">Unlimited meetings & recordings</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 relative min-h-screen overflow-hidden">
        <Image
          src="/pexels-tima-miroshnichenko-5685961.jpg"
          alt="Dashboard Welcome"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/70 via-blue-950/45 to-slate-900/60" />
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white drop-shadow-2xl">
              Welcome
            </h1>
            <p className="mt-4 text-lg md:text-2xl text-blue-100 font-medium">
              Welcome to your dashboard
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
