'use client';
import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import CustomerTable from '../components/CustomerTable';

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('users') || '[]');
    setUsers(saved);
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <div className="flex-1 p-6">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
          >
            {sidebarOpen ? 'Hide Menu' : 'Show Menu'}
          </button>
          <h1 className="text-2xl font-bold text-gray-700">🏨 Hotel Dashboard</h1>
        </div>

        <CustomerTable users={users} />
      </div>
    </div>
  );
}
