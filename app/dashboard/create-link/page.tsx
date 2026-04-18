'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Check, Copy, Link as LinkIcon, Mail, MessageCircle, Plus, Share2, Trash2, X } from 'lucide-react';

interface GeneratedLink {
  id: string;
  meetingId: string;
  link: string;
  purpose: string;
  hostName: string;
  hostEmail: string;
  meetingPassword: string;
  createdAt: Date;
}

const STORAGE_KEY = 'meeting_created_links';

export default function CreateLinkPage() {
  const { data: session } = useSession();
  const [generatedLinks, setGeneratedLinks] = useState<GeneratedLink[]>([]);
  const [hasLoadedStoredLinks, setHasLoadedStoredLinks] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedLinkId, setSelectedLinkId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [hostNameInput, setHostNameInput] = useState('');
  const [hostEmailInput, setHostEmailInput] = useState('');
  const [purposeInput, setPurposeInput] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const generateUniqueId = () => `mtg-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
  const generatePassword = () => Math.random().toString(36).slice(-8).toUpperCase();

  const selectedLink = generatedLinks.find((item) => item.id === selectedLinkId) || null;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) return;

      const parsed = JSON.parse(stored) as Array<Omit<GeneratedLink, 'createdAt'> & { createdAt: string }>;
      const normalized = parsed.map((item) => ({
        ...item,
        createdAt: new Date(item.createdAt),
      }));

      setGeneratedLinks(normalized);
      if (normalized.length > 0) {
        setSelectedLinkId(normalized[0].id);
      }
    } catch (error) {
      console.error('Failed to load saved meeting links:', error);
    } finally {
      setHasLoadedStoredLinks(true);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !hasLoadedStoredLinks) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(generatedLinks));
    } catch (error) {
      console.error('Failed to save meeting links:', error);
    }
  }, [generatedLinks, hasLoadedStoredLinks]);

  const openCreateModal = () => {
    setHostNameInput(session?.user?.name || '');
    setHostEmailInput(session?.user?.email || '');
    setPurposeInput('');
    setShowCreateModal(true);
  };

  const createMeetingLink = async () => {
    if (!session?.user?.email) {
      alert('Please login first');
      return;
    }

    if (!hostNameInput.trim() || !hostEmailInput.trim() || !purposeInput.trim()) {
      alert('Please fill host name, Gmail, and meeting purpose');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(hostEmailInput.trim())) {
      alert('Please enter a valid Gmail/email address');
      return;
    }

    setIsCreating(true);

    try {
      const meetingId = generateUniqueId();
      const meetingPassword = generatePassword();
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
      const link = `${baseUrl}/dashboard/meetings?id=${meetingId}`;

      const response = await fetch('/api/meeting/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          meetingId,
          adminEmail: hostEmailInput.trim(),
          adminName: hostNameInput.trim(),
          purpose: purposeInput.trim(),
          meetingPassword,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create meeting');
      }

      const newLink: GeneratedLink = {
        id: meetingId,
        meetingId,
        link,
        purpose: purposeInput.trim(),
        hostName: hostNameInput.trim(),
        hostEmail: hostEmailInput.trim(),
        meetingPassword,
        createdAt: new Date(),
      };

      setGeneratedLinks((prev) => [newLink, ...prev]);
      setSelectedLinkId(meetingId);
      setShowCreateModal(false);
      setHostNameInput('');
      setHostEmailInput('');
      setPurposeInput('');
    } catch (error) {
      console.error('Error creating meeting link:', error);
      alert('Failed to create meeting');
    } finally {
      setIsCreating(false);
    }
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const deleteLink = async (id: string) => {
    try {
      await fetch('/api/meeting/create', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meetingId: id }),
      });
    } catch (error) {
      console.error('Failed to delete meeting from server:', error);
    }

    const updatedLinks = generatedLinks.filter((item) => item.id !== id);
    setGeneratedLinks(updatedLinks);
    if (selectedLinkId === id) {
      setSelectedLinkId(updatedLinks[0]?.id || null);
    }
  };

  const shareViaWhatsApp = (link: string, password: string) => {
    const text = `Join my meeting: ${link}\nPassword: ${password}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareViaGmail = (link: string, password: string) => {
    const subject = 'Meeting Link';
    const body = `Please join my meeting:\n${link}\n\nPassword: ${password}`;
    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      '_blank'
    );
  };

  const shareLink = async (link: string, password: string) => {
    if (!navigator.share) return;

    try {
      await navigator.share({
        title: 'Meeting Link',
        text: `Join my meeting. Password: ${password}`,
        url: link,
      });
    } catch (error) {
      console.log('Share cancelled', error);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-100">
      <div className="flex-1 p-6 lg:p-10">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-black bg-gradient-to-r from-emerald-600 to-blue-700 bg-clip-text text-transparent">
              Create Meeting Links
            </h1>
            <p className="text-gray-600 text-lg">Generate unique meeting links and share them with participants</p>
          </div>

          <div className="mb-8 flex flex-wrap gap-3">
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 border border-white/20"
            >
              <Plus size={20} />
              Generate New Link
            </button>

            {selectedLink && (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => shareViaWhatsApp(selectedLink.link, selectedLink.meetingPassword)}
                  className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 border border-white/20"
                >
                  <MessageCircle size={20} />
                  <span className="hidden md:inline">WhatsApp</span>
                </button>

                <button
                  onClick={() => shareViaGmail(selectedLink.link, selectedLink.meetingPassword)}
                  className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 border border-white/20"
                >
                  <Mail size={20} />
                  <span className="hidden md:inline">Gmail</span>
                </button>

                {typeof navigator !== 'undefined' && navigator.share && (
                  <button
                    onClick={() => shareLink(selectedLink.link, selectedLink.meetingPassword)}
                    className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 border border-white/20"
                  >
                    <Share2 size={20} />
                    <span className="hidden md:inline">Share</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid gap-4">
            {generatedLinks.length === 0 ? (
              <div className="col-span-full py-12 text-center">
                <div className="bg-white/50 backdrop-blur-xl rounded-3xl p-8 border-2 border-indigo-200/30 shadow-lg">
                  <LinkIcon className="w-16 h-16 text-indigo-300 mx-auto mb-4 opacity-50" />
                  <p className="text-xl text-gray-600 font-semibold">No links generated yet</p>
                  <p className="text-gray-500 mt-2">Click the button above to create your first meeting link</p>
                </div>
              </div>
            ) : (
              generatedLinks.map((linkItem) => (
                <div
                  key={linkItem.id}
                  onClick={() => setSelectedLinkId(linkItem.id)}
                  className={`bg-white/70 backdrop-blur-xl rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border-2 cursor-pointer ${
                    selectedLinkId === linkItem.id
                      ? 'border-emerald-400 bg-emerald-50/50 ring-2 ring-emerald-300'
                      : 'border-indigo-100/50 hover:border-indigo-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="text-sm font-semibold text-indigo-600 bg-indigo-100 px-3 py-1 rounded-lg">
                          {linkItem.meetingId}
                        </span>
                        <span className="text-xs text-gray-500">{linkItem.createdAt.toLocaleTimeString()}</span>
                      </div>

                      <div className="mb-3 space-y-1">
                        <p className="text-sm text-gray-600 font-medium">Host: <span className="text-gray-900 font-bold">{linkItem.hostName}</span></p>
                        <p className="text-sm text-gray-600 font-medium">Gmail: <span className="text-gray-900 font-bold">{linkItem.hostEmail}</span></p>
                        <p className="text-sm text-gray-600 font-medium">Purpose: <span className="text-gray-900 font-bold">{linkItem.purpose}</span></p>
                      </div>

                      <div className="bg-gray-50 rounded-xl p-3 border border-gray-200 overflow-x-auto">
                        <code className="text-sm text-gray-700 break-all font-mono">{linkItem.link}</code>
                      </div>

                      <div className="mt-3 bg-amber-50 rounded-xl p-3 border border-amber-200">
                        <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Meeting Password</p>
                        <p className="mt-1 text-base font-mono font-bold text-amber-900">{linkItem.meetingPassword}</p>
                      </div>
                    </div>

                    <div className="flex md:flex-col gap-2">
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          copyToClipboard(linkItem.link, linkItem.id);
                        }}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors min-w-[110px]"
                      >
                        {copiedId === linkItem.id ? <Check size={18} /> : <Copy size={18} />}
                        {copiedId === linkItem.id ? 'Copied' : 'Copy'}
                      </button>

                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          deleteLink(linkItem.id);
                        }}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors min-w-[110px]"
                      >
                        <Trash2 size={18} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {generatedLinks.length > 0 && (
            <div className="mt-8 bg-blue-50/50 backdrop-blur-xl rounded-2xl p-6 border-2 border-blue-200/50">
              <h3 className="text-lg font-bold text-blue-900 mb-3">Quick Stats</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100">
                  <p className="text-sm text-gray-600">Total Links</p>
                  <p className="text-2xl font-bold text-indigo-600">{generatedLinks.length}</p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100">
                  <p className="text-sm text-gray-600">Latest Meeting</p>
                  <p className="text-sm font-semibold text-gray-700 truncate">{generatedLinks[0].meetingId}</p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100">
                  <p className="text-sm text-gray-600">Latest Password</p>
                  <p className="text-sm font-semibold text-amber-700 font-mono">{generatedLinks[0].meetingPassword}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[1000] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Create Meeting Link</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={24} className="text-gray-600" />
              </button>
            </div>

            <p className="text-gray-600">Fill host name, Gmail, and meeting purpose.</p>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Host Name</label>
              <input
                type="text"
                value={hostNameInput}
                onChange={(event) => setHostNameInput(event.target.value)}
                placeholder="Enter host name"
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-emerald-500 text-gray-900"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Host Gmail</label>
              <input
                type="email"
                value={hostEmailInput}
                onChange={(event) => setHostEmailInput(event.target.value)}
                placeholder="Enter host Gmail"
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-emerald-500 text-gray-900"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">What is the purpose of this meeting?</label>
              <input
                type="text"
                value={purposeInput}
                onChange={(event) => setPurposeInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && hostNameInput.trim() && hostEmailInput.trim() && purposeInput.trim()) {
                    createMeetingLink();
                  }
                }}
                placeholder="e.g. Classes, Project Discussion, Training Session"
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-emerald-500 text-gray-900"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={createMeetingLink}
                disabled={isCreating || !hostNameInput.trim() || !hostEmailInput.trim() || !purposeInput.trim()}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-emerald-500 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg disabled:opacity-50 transition-all"
              >
                {isCreating ? 'Creating...' : 'Create Meeting'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
