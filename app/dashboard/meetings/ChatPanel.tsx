'use client';
import { X, Paperclip, Send, Image as ImageIcon, FileText, MapPin, Smile, CheckCheck, Search, MoreHorizontal, Edit, Trash2, XCircle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

type ChatAttachmentKind = 'image' | 'pdf' | 'location';

interface ChatAttachment {
  kind: ChatAttachmentKind;
  name?: string;
  url: string;
  latitude?: number;
  longitude?: number;
}

interface ChatMessage {
  id: string;
  userId: string;
  text: string;
  timestamp: string;
  isEdited?: boolean;
  attachment?: ChatAttachment;
}

interface ChatPanelProps {
  showChat: boolean;
  setShowChat: (show: boolean) => void;
  messages: ChatMessage[];
  userNames: { [key: string]: string };
  currentUserId: string;
  onSendMessage: (message: string | { text: string; attachment?: ChatAttachment }) => void;
  onEditMessage: (messageId: string, newText: string) => void;
  onDeleteMessage: (messageId: string) => void;
  chatAllowed?: boolean;
}

const MAX_CHAT_FILE_SIZE = 700 * 1024;

const EMOJI_LIST = [
  // Smileys & Emotions
  '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '🥲', '☺️', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', 
  '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🥸', '🤩', '🥳', '😏', 
  '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', 
  '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', 
  '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', 
  '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '😈', '👿', '👹', '👺', '🤡', '💩', '👻', '💀', '☠️', '👽', '👾', 
  '🤖', '🎃', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾',
  
  // Hands & People
  '👋', '🤚', '🖐', '✋', '🖖', '👌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', 
  '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', 
  '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🫀', '🫁', '🦷', '🦴', '👀', '👁', '👅', '👄', '💋', 
  '👶', '👧', '🧒', '👦', '👩', '🧑', '👨', '👩‍🦱', '🧑‍🦱', '👨‍🦱', '👩‍🦰', '🧑‍🦰', '👨‍🦰', '👩‍🦳', 
  '🧑‍🦳', '👨‍🦳', '👩‍🦲', '🧑‍🦲', '👨‍🦲', '👱‍♀️', '👱', '👱‍♂️', '👵', '🧓', '👴', '👲', '👳‍♀️', 
  '👳', '👳‍♂️', '🧕', '👮‍♀️', '👮', '👮‍♂️', '👷‍♀️', '👷', '👷‍♂️', '💂‍♀️', '💂', '💂‍♂️', '🕵️‍♀️', 
  '🕵', '🕵️‍♂️', '👩‍⚕️', '🧑‍⚕️', '👨‍⚕️', '👩‍🌾', '🧑‍🌾', '👨‍🌾', '👩‍🍳', '🧑‍🍳', '👨‍🍳', 
  '👩‍🎓', '🧑‍🎓', '👨‍🎓', '👩‍🎤', '🧑‍🎤', '👨‍🎤', '👩‍🏫', '🧑‍🏫', '👨‍🏫', '👩‍💻', '🧑‍💻', 
  '👨‍💻', '👩‍💼', '🧑‍💼', '👨‍💼', '👩‍🔧', '🧑‍🔧', '👨‍🔧', '👩‍🔬', '🧑‍🔬', '👨‍🔬', '👩‍🎨', 
  '🧑‍🎨', '👨‍🎨', '👩‍🚒', '🧑‍🚒', '👨‍🚒', '👩‍✈️', '🧑‍✈️', '👨‍✈️', '👩‍🚀', '🧑‍🚀', '👨‍🚀',
  
  // Hearts & Symbols
  '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', 
  '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐',
  
  // Numbers & Arrows
  '0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟', '➕', '➖', '➗', 
  '✅', '❌', '❓', '❔', '⚠️', '📍', '⭐', '🌟', '✨', '🎉', '🎊', '🎈', '🎁', '🔥', '💯'
];

const getEmojiKeywords = (emoji: string) => {
  if (['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '🥲', '☺️', '😊', '😇', '🙂', '🙃', '😉', '😌'].includes(emoji)) return 'smile happy face';
  if (['😍', '🥰', '😘', '😗', '😙', '😚', '❤️', '🧡', '💛', '💚', '💙', '💜'].includes(emoji)) return 'love heart kiss';
  if (['👍', '👎', '✊', '👊', '👏', '🙌', '👋'].includes(emoji)) return 'hand thumbs wave';
  if (['😭', '😢', '🥺', '😩', '😫'].includes(emoji)) return 'sad cry';
  if (['😠', '😡', '🤬', '😤'].includes(emoji)) return 'angry mad';
  if (['🎉', '🎊', '🎈', '⭐'].includes(emoji)) return 'party celebrate star';
  return emoji.toLowerCase();
};
export default function ChatPanel({
  showChat,
  setShowChat,
  messages,
  userNames,
  currentUserId,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  chatAllowed = true,
}: ChatPanelProps) {
  const [chatMsg, setChatMsg] = useState('');
  const [showAttach, setShowAttach] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [emojiSearch, setEmojiSearch] = useState('');
  const [showPoll, setShowPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileAccept, setFileAccept] = useState('');
  const [editingMessage, setEditingMessage] = useState<{ id: string; text: string } | null>(null);
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);
  const [showOptionsFor, setShowOptionsFor] = useState<string | null>(null);
  
  const emojiRef = useRef<HTMLDivElement>(null);
  const attachRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<HTMLDivElement>(null);
  const emojiBtnRef = useRef<HTMLButtonElement>(null);
  const attachBtnRef = useRef<HTMLButtonElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (emojiRef.current && !emojiRef.current.contains(event.target as Node) && !emojiBtnRef.current?.contains(event.target as Node)) {
        setShowEmoji(false);
      }
      if (attachRef.current && !attachRef.current.contains(event.target as Node) && !attachBtnRef.current?.contains(event.target as Node)) {
        setShowAttach(false);
      }
      if (pollRef.current && !pollRef.current.contains(event.target as Node)) {
        setShowPoll(false);
      }
      if (optionsRef.current && !optionsRef.current.contains(event.target as Node)) {
        setShowOptionsFor(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSend = () => {
    if (!chatMsg.trim()) return;
    if (editingMessage) {
      onEditMessage(editingMessage.id, chatMsg);
      setEditingMessage(null);
    } else {
      onSendMessage(chatMsg);
    }
    setChatMsg('');
  };

  const handleCancelEdit = () => {
    setEditingMessage(null);
    setChatMsg('');
  };

  const handleLocation = async () => {
    if (navigator.geolocation) {
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject);
        });
        const { latitude, longitude } = position.coords;
        const googleMapsLink = `https://www.google.com/maps?q=${latitude},${longitude}&z=15`;
        onSendMessage({
          text: '📍 Shared Location',
          attachment: {
            kind: 'location',
            name: 'My Current Location',
            url: googleMapsLink,
            latitude,
            longitude,
          },
        });
        setShowAttach(false);
      } catch {
        alert("Location access denied. Please enable location permissions.");
      }
    }
  };

  const handleFileClick = (type: string) => {
    if (type === 'Photo') {
      setFileAccept('image/*');
      setTimeout(() => fileInputRef.current?.click(), 0);
    } else if (type === 'PDF') {
      setFileAccept('application/pdf');
      setTimeout(() => fileInputRef.current?.click(), 0);
    }
    setShowAttach(false);
  };

  const fileToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > MAX_CHAT_FILE_SIZE) {
        alert('File too large. Please select a file up to 700 KB.');
      } else {
        try {
          const fileUrl = await fileToDataUrl(file);
          const isImage = fileAccept === 'image/*';
          onSendMessage({
            text: isImage ? `📷 ${file.name}` : `📄 ${file.name}`,
            attachment: {
              kind: isImage ? 'image' : 'pdf',
              name: file.name,
              url: fileUrl,
            },
          });
        } catch {
          alert('Unable to read this file. Please try again.');
        }
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSendPoll = () => {
    if (!pollQuestion.trim() || pollOptions.some(opt => !opt.trim())) return;
    const optionsText = pollOptions.filter(opt => opt.trim()).map((opt, index) => `${index + 1}. ${opt}`).join('\n');
    const pollMessage = `Poll\n\nQuestion: ${pollQuestion}\n\nOptions:\n${optionsText}`;
    onSendMessage(pollMessage);
    setPollQuestion('');
    setPollOptions(['', '']);
    setShowPoll(false);
  };

  const addPollOption = () => {
    if (pollOptions.length < 6) setPollOptions([...pollOptions, '']);
  };

  const updatePollOption = (index: number, value: string) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };

  const removePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      const newOptions = pollOptions.filter((_, i) => i !== index);
      setPollOptions(newOptions);
    }
  };

  if (!showChat) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-50 flex flex-col border-l border-gray-200 resize-x max-w-[90vw] min-w-[320px]">
      {/* Header */}
      <div className="flex justify-between items-center p-5 border-b bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <h2 className="font-bold text-xl tracking-wide">Meeting Chat</h2>
          <span className="text-2xl animate-wave">👋</span>
        </div>
        <button 
          onClick={() => setShowChat(false)} 
          className="p-2 hover:bg-white/20 rounded-2xl transition-all duration-200"
        >
          <X size={22} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-5 space-y-4 overflow-y-auto bg-gradient-to-b from-gray-50/70 to-white">
        {messages.map((m) => {
          const isMe = m.userId === currentUserId;
          return (
            <div 
              key={m.id} 
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} mb-2`}
              onMouseEnter={() => setHoveredMessageId(m.id)}
              onMouseLeave={() => setHoveredMessageId(null)}
            >
              {!isMe && (
                <span className="text-xs font-bold mb-1 ml-2" style={{ color: '#333333' }}>
                  {userNames[m.userId] || m.userId.split('-')[0]}
                </span>
              )}
              <div 
                className={`max-w-[90%] p-4 rounded-3xl shadow-lg relative ${isMe ? 'rounded-tr-none' : 'rounded-tl-none border border-gray-200'}`}
                style={{ 
                  background: isMe ? 'linear-gradient(to right, #2563eb, #4f46e5)' : '#f3f4f6',
                  color: isMe ? '#ffffff' : '#000000'
                }}
              >
                <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap break-words" style={{ color: isMe ? '#ffffff' : '#000000' }}>
                  {m.text}
                </p>
                {m.attachment?.kind === 'image' && (
                  <a href={m.attachment.url} target="_blank" rel="noreferrer" className="block mt-3">
                    <img
                      src={m.attachment.url}
                      alt={m.attachment.name || 'Shared image'}
                      className="max-h-52 w-full rounded-2xl object-cover border border-white/40"
                    />
                  </a>
                )}
                {m.attachment?.kind === 'pdf' && (
                  <a
                    href={m.attachment.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`mt-3 inline-block text-sm font-semibold underline ${isMe ? 'text-blue-100' : 'text-blue-700'}`}
                  >
                    Open PDF: {m.attachment.name || 'Document'}
                  </a>
                )}
                {m.attachment?.kind === 'location' && (
                  <a
                    href={m.attachment.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`mt-3 inline-block text-sm font-semibold underline ${isMe ? 'text-blue-100' : 'text-blue-700'}`}
                  >
                    Open in Google Maps
                  </a>
                )}
                <div className="flex justify-end items-center gap-2 mt-3 text-xs" style={{ color: isMe ? '#e0e7ff' : '#6b7280' }}>
                  {m.isEdited && <span className="opacity-80 italic">edited</span>}
                  <span>{m.timestamp ? new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                  {isMe && <CheckCheck size={16} />}
                </div>
                
                {isMe && hoveredMessageId === m.id && (
                  <div className="absolute -top-2 -right-2 z-10">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setShowOptionsFor(m.id === showOptionsFor ? null : m.id); }}
                      className="bg-gray-100 text-gray-600 p-1.5 rounded-full shadow-md hover:bg-white border border-gray-200 transition-all"
                      title="Options"
                    >
                      <MoreHorizontal size={16} />
                    </button>
                    {showOptionsFor === m.id && (
                      <div ref={optionsRef} className="absolute top-6 right-0 bg-white shadow-xl rounded-xl p-1.5 border border-gray-100 w-32 z-50 flex flex-col gap-1">
                        <button 
                          onClick={() => { setEditingMessage({ id: m.id, text: m.text }); setChatMsg(m.text); setShowOptionsFor(null); }} 
                          className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 text-blue-600 text-sm font-medium transition-colors"
                        >
                          <Edit size={14} /> Edit
                        </button>
                        <button 
                          onClick={() => { onDeleteMessage(m.id); setShowOptionsFor(null); }}
                          className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg hover:bg-red-50 text-red-600 text-sm font-medium transition-colors"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area - FIXED SEND BUTTON */}
      <div className={`p-4 border-t transition-all ${chatAllowed ? 'bg-white' : 'bg-red-50'} ${chatAllowed ? 'border-gray-100' : 'border-red-200'} shadow-xl`}>
        {!chatAllowed && (
          <div className="mb-3 bg-red-100/70 border border-red-300 rounded-lg p-3 flex items-center gap-2">
            <span className="text-lg">🔒</span>
            <p className="text-sm text-red-700 font-medium">Chat has been disabled by the host</p>
          </div>
        )}
        
        <div className={`flex items-end gap-2 h-16 ${!chatAllowed ? 'opacity-50 pointer-events-none' : ''}`}>
          {/* Input Container - Flexible but controlled */}
          <div className={`flex-1 flex items-center gap-2 p-3 rounded-3xl border-2 border-transparent focus-within:border-blue-400 focus-within:bg-white/90 min-h-[48px] max-h-[80px] backdrop-blur-sm transition-all ${
            chatAllowed ? 'bg-gray-100/80 focus-within:border-blue-400' : 'bg-gray-200/50'
          }`}>
            {editingMessage ? (
              <button onClick={handleCancelEdit} className="p-2 rounded-2xl text-red-500 hover:bg-red-100 flex-shrink-0" title="Cancel">
                <XCircle size={20} />
              </button>
            ) : (
              <>
                <button 
                  ref={attachBtnRef} 
                  onClick={() => setShowAttach(!showAttach)}
                  disabled={!chatAllowed}
                  className={`p-2.5 rounded-2xl transition-all flex-shrink-0 ${showAttach ? 'bg-gray-300 shadow-md text-gray-800' : 'text-gray-600 hover:bg-white hover:shadow-md hover:text-gray-800'} ${!chatAllowed ? 'cursor-not-allowed opacity-50' : ''}`}
                  title="Attach"
                >
                  <Paperclip size={18} />
                </button>
                
                <button 
                  ref={emojiBtnRef} 
                  onClick={() => setShowEmoji(!showEmoji)}
                  disabled={!chatAllowed}
                  className={`p-2.5 rounded-2xl transition-all flex-shrink-0 ${showEmoji ? 'bg-yellow-300 shadow-md text-gray-800' : 'text-gray-600 hover:bg-white hover:shadow-md hover:text-gray-800'} ${!chatAllowed ? 'cursor-not-allowed opacity-50' : ''}`}
                  title="Emoji"
                >
                  <Smile size={18} />
                </button>
              </>
            )}
            
            <textarea
              value={chatMsg}
              onChange={(e) => setChatMsg(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && chatAllowed) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={!chatAllowed}
              className={`flex-1 bg-transparent px-4 py-3 outline-none text-sm placeholder-gray-500 resize-none min-h-[40px] max-h-[60px] ${!chatAllowed ? 'bg-gray-100/30 text-gray-400 cursor-not-allowed' : 'text-gray-800'}`}
              placeholder={editingMessage ? "Edit message..." : chatAllowed ? "Type a message..." : "Chat is disabled"}
              rows={1}
            />
          </div>

          {/* SEND BUTTON - ALWAYS VISIBLE & FIXED SIZE */}
          <button
            onClick={handleSend}
            disabled={!chatMsg.trim() || !chatAllowed}
            className={`h-12 w-12 rounded-3xl flex items-center justify-center transition-all duration-300 flex-shrink-0 shadow-lg ${
              chatAllowed && chatMsg.trim()
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-xl hover:-translate-y-0.5 shadow-blue-500/30 active:scale-95' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-sm'
            }`}
          >
            {editingMessage ? <CheckCheck size={20} /> : <Send size={20} />}
          </button>
        </div>

        {/* Popups */}
        {showAttach && (
          <div ref={attachRef} className="absolute bottom-20 left-4 bg-white/95 backdrop-blur-md shadow-2xl rounded-3xl p-4 flex flex-col gap-3 border w-52 z-50 animate-in slide-in-from-bottom-2">
            <button className="flex items-center gap-3 p-3 rounded-2xl hover:bg-purple-50 group transition-all text-black" onClick={() => handleFileClick('Photo')}>
              <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl shadow-lg group-hover:scale-105"><ImageIcon size={16} /></div>
              Photo
            </button>
            <button className="flex items-center gap-3 p-3 rounded-2xl hover:bg-red-50 group transition-all text-black" onClick={() => handleFileClick('PDF')}>
              <div className="p-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-2xl shadow-lg group-hover:scale-105"><FileText size={16} /></div>
              PDF
            </button>
            <button className="flex items-center gap-3 p-3 rounded-2xl hover:bg-green-50 group transition-all text-black" onClick={handleLocation}>
              <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-2xl shadow-lg group-hover:scale-105"><MapPin size={16} /></div>
              Location
            </button>
            <button className="flex items-center gap-3 p-3 rounded-2xl hover:bg-orange-50 group transition-all text-black" onClick={() => { setShowPoll(true); setShowAttach(false); }}>
              <div className="p-2 bg-gradient-to-r from-orange-500 to-yellow-500 text-black rounded-2xl shadow-lg group-hover:scale-105">📊</div>
              Poll
            </button>
          </div>
        )}

        {showPoll && (
          <div ref={pollRef} className="absolute bottom-28 left-4 bg-white/95 backdrop-blur-md shadow-2xl rounded-3xl p-5 border w-80 max-h-80 flex flex-col z-50 animate-in slide-in-from-bottom-4">
            <label className="text-sm font-bold text-gray-700 mb-3 block">📋 Poll Question</label>
            <input 
              className="w-full p-3 border border-gray-200 rounded-2xl bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
              placeholder="What should we discuss?"
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
            />
            <div className="flex flex-col gap-2 max-h-32 overflow-y-auto mb-4">
              {pollOptions.map((option, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <input 
                    className="flex-1 p-3 border border-gray-200 rounded-xl bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={`Option ${index + 1}`}
                    value={option}
                    onChange={(e) => updatePollOption(index, e.target.value)}
                  />
                  {pollOptions.length > 2 && (
                    <button onClick={() => removePollOption(index)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl">
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-3 pt-3 border-t">
              <button onClick={addPollOption} className="flex-1 py-3 px-4 bg-blue-500 text-white rounded-2xl hover:bg-blue-600 font-semibold">+ Option</button>
              <button onClick={handleSendPoll} disabled={!pollQuestion.trim() || pollOptions.some(opt => !opt.trim())} 
                className="flex-1 py-3 px-4 bg-green-500 text-white rounded-2xl hover:bg-green-600 disabled:bg-gray-300 font-semibold">
                Send Poll
              </button>
            </div>
          </div>
        )}

        {showEmoji && (
          <div ref={emojiRef} className="absolute bottom-20 right-4 bg-white/95 backdrop-blur-md shadow-2xl rounded-3xl p-4 border w-80 h-72 flex flex-col z-50 animate-in slide-in-from-bottom-2">
            <div className="mb-4 flex items-center bg-gray-100 rounded-2xl px-3 py-2">
              <Search size={16} className="text-gray-400 mr-2"/>
              <input 
                className="bg-transparent border-none text-sm w-full focus:outline-none" 
                placeholder="Search emojis..."
                value={emojiSearch}
                onChange={e => setEmojiSearch(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-8 gap-2 overflow-y-auto flex-1 p-2 rounded-2xl bg-gray-50">
              {EMOJI_LIST.filter(e => !emojiSearch || getEmojiKeywords(e).includes(emojiSearch.toLowerCase())).map(emoji => (
                <button 
                  key={emoji} 
                  onClick={() => { setChatMsg(prev => prev + emoji); setShowEmoji(false); }} 
                  className="text-2xl hover:bg-white hover:shadow-md p-3 rounded-2xl transition-all duration-200 hover:scale-110"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <input type="file" ref={fileInputRef} className="hidden" accept={fileAccept} onChange={handleFileChange} />
      
      <style jsx>{`
        @keyframes wave {
          0% { transform: rotate(0deg); }
          10% { transform: rotate(15deg); }
          20% { transform: rotate(-8deg); }
          30% { transform: rotate(15deg); }
          40% { transform: rotate(-5deg); }
          50% { transform: rotate(10deg); }
          60% { transform: rotate(0deg); }
          100% { transform: rotate(0deg); }
        }
        .animate-wave {
          animation: wave 2s cubic-bezier(0.36, 0.66, 0.04, 1);
        }
      `}</style>
    </div>
  );
}
 
