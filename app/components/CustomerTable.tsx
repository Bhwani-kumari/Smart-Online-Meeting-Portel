'use client';

export default function CustomerTable({ users }: { users: any[] }) {
  return (
    <div className="bg-white shadow-md rounded-xl overflow-hidden">
      <table className="w-full border-collapse">
        <thead className="bg-green-100 text-green-700">
          <tr>
            <th className="p-3 text-left">Name</th>
            <th className="p-3 text-left">Email</th>
            <th className="p-3 text-left">Phone</th>
            <th className="p-3 text-left">Status</th>
            <th className="p-3 text-left">Bonuses</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-4 text-center text-gray-500">
                No users found
              </td>
            </tr>
          ) : (
            users.map((u, i) => (
              <tr key={i} className="border-b hover:bg-green-50">
                <td className="p-3">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.phone}</td>
                <td className="p-3">{u.status}</td>
                <td className="p-3">{u.bonuses}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
