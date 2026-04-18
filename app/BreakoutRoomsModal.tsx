'use client';

import React from 'react';

interface BreakoutRoomsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BreakoutRoomsModal: React.FC<BreakoutRoomsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Breakout Rooms</h2>
        <p className="text-gray-600">Breakout rooms configuration will appear here.</p>
        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Close</button>
        </div>
      </div>
    </div>
  );
};

export default BreakoutRoomsModal;
