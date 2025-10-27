'use client';

export default function Sidebar({ open, setOpen }: { open: boolean; setOpen: any }) {
  if (!open) return null;

  return (
    <aside className="w-64 bg-green-700 text-white p-5 flex flex-col space-y-6">
      <h2 className="text-2xl font-bold text-center mb-4">My Hotel</h2>
      <nav className="flex flex-col space-y-4">
        <a href="#" className="hover:bg-green-600 p-2 rounded">🏠 Dashboard</a>
        <a href="#" className="hover:bg-green-600 p-2 rounded">📦 Bookings</a>
        <a href="#" className="hover:bg-green-600 p-2 rounded">👥 Customers</a>
        <a href="#" className="hover:bg-green-600 p-2 rounded">💬 Feedback</a>
        <a href="#" className="hover:bg-green-600 p-2 rounded">⚙️ Settings</a>
      </nav>
    </aside>
  );
}
