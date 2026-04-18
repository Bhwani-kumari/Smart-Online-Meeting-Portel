'use client';

import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full bg-slate-900/80 backdrop-blur-xl text-gray-300 py-16 px-6 mt-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          
          {/* Column 1 (About) */}
          <div>
            <h4 className="text-green-400 font-semibold mb-3">About</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white transition duration-300 cursor-pointer">About Us</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Features</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Contact</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Help Center</li>
            </ul>
          </div>

          {/* Column 2 (Meetings) */}
          <div>
            <h4 className="text-green-400 font-semibold mb-3">Meetings</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white transition duration-300 cursor-pointer">Create Meeting</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Join Meeting</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Meeting History</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Recordings</li>
            </ul>
          </div>

          {/* Column 3 (Security) */}
          <div>
            <h4 className="text-green-400 font-semibold mb-3">Security</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white transition duration-300 cursor-pointer">AI Proctoring</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Privacy Protection</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Data Encryption</li>
            </ul>
          </div>

          {/* Column 4 (Features) */}
          <div>
            <h4 className="text-green-400 font-semibold mb-3">Features</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white transition duration-300 cursor-pointer">Screen Sharing</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Live Chat</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Video Calling</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Attendance Tracking</li>
            </ul>
          </div>

          {/* Column 5 (Resources) */}
          <div className="lg:col-span-2">
            <h4 className="text-green-400 font-semibold mb-3">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-white transition duration-300 cursor-pointer">Blog</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Documentation</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">FAQs</li>
              <li className="hover:text-white transition duration-300 cursor-pointer">Support</li>
            </ul>
          </div>

        </div>

        {/* Bottom Section */}
        <div className="border-t border-white/10 mt-10 pt-6">
          <div className="flex flex-col items-center text-center gap-5 text-sm">
            <div className="font-bold text-white text-lg tracking-tight">
              Smart Online <span className="text-green-400">Meeting Portal</span>
            </div>
            
            <div className="flex gap-4">
              <span className="hover:text-white transition cursor-pointer">Privacy</span>
              <span className="text-gray-600">|</span>
              <span className="hover:text-white transition cursor-pointer">Terms</span>
              <span className="text-gray-600">|</span>
              <span className="hover:text-white transition cursor-pointer">Contact</span>
            </div>

            <div className="text-gray-500">
              © 2026 Smart Online Meeting Portal. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}