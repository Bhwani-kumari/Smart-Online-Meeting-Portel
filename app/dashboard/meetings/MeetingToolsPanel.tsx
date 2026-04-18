'use client';
import { useState, useRef, useEffect } from 'react';
import {
  X,
  Languages,
  Timer,
  CircleDot,
  FileText,
  Cast,
  Users,
  BarChart,
  HelpCircle,
  Wand2,
  Plus,
  BookText,
  Cloud,
  Maximize2,
} from 'lucide-react';
import { saveAs } from 'file-saver';
import BreakoutRoomsPanel from './BreakoutRoomsPanel';


interface MeetingToolsPanelProps {
  show: boolean;
  onClose: () => void;
  participants: string[];
  userNames: { [id: string]: string };
  breakoutRooms: any[];
  onCreateRoom: () => void;
  onDeleteRoom: (roomId: string) => void;
  onAssignParticipants: (roomId: string, participantIds: string[]) => void;
  isAdmin: boolean;
  currentUserId: string;
  recording: boolean;
  onToggleRecording: (mode?: 'meeting' | 'individual') => void;
  onSetMeetingTimer: (minutes: number) => void;
  onCancelMeetingTimer: () => void;
  onSendPoll: (question: string, options: string[]) => void;
  onAskQuestion: (question: string) => void;
  transcriptionActive: boolean;
  transcriptionMode: 'group' | 'individual' | null;
  onToggleTranscribe: (mode: 'group' | 'individual') => void;
  handleAdminLiveJoin: (roomId: string, roomName: string) => void;
  meetingTimeRemaining: number | null;
  onShowTranslationsPanel: () => void; // added missing prop
  speechTranslationActive?: boolean;
  fromLanguage?: string;
  toLanguage?: string;
  onToggleSpeechTranslation?: (active: boolean, from: string, to: string) => void;
  setShowRecordings?: (show: boolean) => void; // New prop
  setShowTranscripts?: (show: boolean) => void; // New prop
  onStartScoreSession: (topic: string) => void;
  onStopScoreSession: () => void;
  onShowScoreStore: () => void;
  scoreSessionActive: boolean;
  scoreSessionTopic: string;
  disabledTools?: {
    allowSpeechTranslation: boolean;
    allowTimer: boolean;
    allowRecord: boolean;
    allowTranscribe: boolean;
    allowLiveStreaming: boolean;
    allowBreakoutRooms: boolean;
    allowPolls: boolean;
    allowQA: boolean;
    allowScreenShare: boolean;
    allowViewRecordings: boolean;
    allowViewTranslations: boolean;
    allowFullscreen: boolean;
  };
}

const ToolItem = ({
  icon,
  title,
  description,
  onClick,
  isUnavailable = false,
  isDisabledByHost = false
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  isUnavailable?: boolean;
  isDisabledByHost?: boolean;
}) => (
  <button
    onClick={onClick}
    disabled={isUnavailable || isDisabledByHost}    
    className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-800/60 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
    title={isDisabledByHost ? "This tool has been disabled by the host" : ""}
  >
    <div className={`p-3 rounded-full ${isDisabledByHost ? 'bg-red-900/40' : isUnavailable ? 'bg-gray-600' : 'bg-gray-700'}`}>
      {icon}
    </div>
    <div className="flex-1">
      <p className="font-semibold text-white">{title}</p>
      <p className={`text-sm ${isDisabledByHost ? 'text-red-400' : 'text-gray-400'}`}>
        {isDisabledByHost ? '🔒 Disabled by host' : description}
      </p>
    </div>
  </button>
);

export default function MeetingToolsPanel({
  show,
  onClose,
  participants,
  userNames,
  breakoutRooms,
  onCreateRoom,
  onDeleteRoom,
  onAssignParticipants,
  isAdmin,
  currentUserId,
  recording,
  onToggleRecording,
  onSetMeetingTimer,
  meetingTimeRemaining,
  onCancelMeetingTimer,
  onSendPoll,
  onAskQuestion,
  transcriptionActive,
  transcriptionMode,
  onToggleTranscribe,
  handleAdminLiveJoin,
  onShowTranslationsPanel, // accept the prop
  speechTranslationActive,
  fromLanguage,
  toLanguage,
  onToggleSpeechTranslation,
  setShowRecordings, // New prop
  setShowTranscripts, // New prop
  onStartScoreSession,
  onStopScoreSession,
  onShowScoreStore,
  scoreSessionActive,
  scoreSessionTopic,
  disabledTools = {
    allowSpeechTranslation: true,
    allowTimer: true,
    allowRecord: true,
    allowTranscribe: true,
    allowLiveStreaming: true,
    allowBreakoutRooms: true,
    allowPolls: true,
    allowQA: true,
    allowScreenShare: true,
    allowViewRecordings: true,
    allowViewTranslations: true,
    allowFullscreen: true,
  }
}: MeetingToolsPanelProps) {
  const [activeTab, setActiveTab] = useState('Tools');
  const [timerActive, setTimerActive] = useState(false);
  const [streamingActive, setStreamingActive] = useState(false);
  const [pollsActive, setPollsActive] = useState(false);
  const [qaActive, setQaActive] = useState(false);
  const [showBreakoutRoomsPanel, setShowBreakoutRoomsPanel] = useState(false);
  const [showRecordOptions, setShowRecordOptions] = useState(false);
  const [showScoreSetup, setShowScoreSetup] = useState(false);
  const [scoreTopic, setScoreTopic] = useState('');
  const [showTimerSetup, setShowTimerSetup] = useState(false);
  const [timerHours, setTimerHours] = useState('0');
  const [timerMinutes, setTimerMinutes] = useState('30');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [qaQuestion, setQaQuestion] = useState('');
  const [showTranscriptionOptions, setShowTranscriptionOptions] = useState(false);

  if (!show) return null;

  const toggleRecording = () => {
    if (recording) {
      onToggleRecording(); // Stop
      setShowRecordOptions(false);
    } else {
      setShowRecordOptions(!showRecordOptions);
    }
  };

  const toggleTranscribe = () => {
    onToggleTranscribe('group');
  };

  const toggleLiveStreaming = () => {
    setStreamingActive(!streamingActive);
  };

  const togglePolls = () => {
    setPollsActive(!pollsActive);
  };

  const handleAddOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };

  const handleRemoveOption = (index: number) => {
    setPollOptions(pollOptions.filter((_, i) => i !== index));
  };
  
  const toggleQA = () => {
    setQaActive(!qaActive);
  };

  const toggleBreakoutRooms = () => {
    setShowBreakoutRoomsPanel(true);
  };

  const tools = [
   {
      icon: <Timer size={20} className={meetingTimeRemaining !== null ? "text-blue-400" : "text-gray-300"} />,
      title: meetingTimeRemaining !== null ? 'Stop Timer' : 'Timer',
      description: meetingTimeRemaining !== null ? `Ends in: ${Math.ceil(meetingTimeRemaining / 60)} min` : 'Set a meeting duration',
      onClick: meetingTimeRemaining !== null ? onCancelMeetingTimer : () => setShowTimerSetup(!showTimerSetup),
      isDisabledByHost: isAdmin ? false : !disabledTools.allowTimer,
    },
];

 const unavailableTools = [
    { 
      icon: <CircleDot size={20} className={recording ? "text-red-500 animate-pulse" : "text-gray-300"} />, 
      title: recording ? 'Stop Recording' : 'Record', 
      description: recording ? 'Click to stop recording' : 'Capture the meeting', 
      onClick: () => toggleRecording(),
      isDisabledByHost: isAdmin ? false : !disabledTools.allowRecord,
    },
    { 
      icon: <FileText size={20} className={transcriptionActive ? "text-blue-400 animate-pulse" : "text-gray-300"} />, 
      title: transcriptionActive ? 'Stop Transcribing' : 'Transcribe', 
      description: transcriptionActive ? `Live transcript... (${transcriptionMode || 'active'})` : 'Capture the conversation', 
      onClick: toggleTranscribe,
      isDisabledByHost: isAdmin ? false : !disabledTools.allowTranscribe,
    },
    { 
      icon: <Users size={20} className="text-gray-300" />, 
      title: 'Breakout rooms', 
      description: 'Break into smaller groups', 
      onClick: () => toggleBreakoutRooms(),
      isDisabledByHost: isAdmin ? false : !disabledTools.allowBreakoutRooms,
    },
    { 
      icon: <Cloud size={20} className="text-gray-300" />, 
      title: 'Recording Store', 
      description: 'View saved recordings', 
      onClick: () => setShowRecordings?.(true),
      isDisabledByHost: isAdmin ? false : !disabledTools.allowViewRecordings,
    },
    { 
      icon: <BookText size={20} className="text-gray-300" />, 
      title: 'Transcribe Store', 
      description: 'View saved transcriptions', 
      onClick: onShowTranslationsPanel,
      isDisabledByHost: isAdmin ? false : !disabledTools.allowViewTranslations,
    },
    { 
      icon: <BarChart size={20} className="text-gray-300" />, 
      title: 'Score Store', 
      description: 'View saved topic scores', 
      onClick: () => onShowScoreStore(),
      isDisabledByHost: false,
    },
    { 
      icon: <Wand2 size={20} className={scoreSessionActive ? "text-yellow-400" : "text-gray-300"} />, 
      title: scoreSessionActive ? 'Stop Live Score' : 'Live Transcribe & Score', 
      description: scoreSessionActive ? `Active topic: ${scoreSessionTopic}` : 'Start live topic scoring', 
      onClick: () => {
        if (scoreSessionActive) {
          onStopScoreSession();
          setShowScoreSetup(false);
        } else {
          setShowScoreSetup(!showScoreSetup);
        }
      },
      isDisabledByHost: false,
    },
    { 
      icon: <BarChart size={20} className="text-gray-300" />, 
      title: 'Polls', 
      description: 'Send polls to the audience', 
      onClick: () => togglePolls(),
      isDisabledByHost: isAdmin ? false : !disabledTools.allowPolls,
    },
    { 
      icon: <HelpCircle size={20} className="text-gray-300" />, 
      title: 'Q&A', 
      description: 'Ask and answer questions', 
      onClick: () => toggleQA(),
      isDisabledByHost: isAdmin ? false : !disabledTools.allowQA,
    },
    { 
      icon: <Maximize2 size={20} className="text-gray-300" />, 
      title: 'Full Screen', 
      description: 'Expand to full screen', 
      onClick: () => {
        const element = document.querySelector('.video-grid-container') || document.documentElement;
        if (element.requestFullscreen) {
          element.requestFullscreen();
        } else if ((element as any).webkitRequestFullscreen) {
          (element as any).webkitRequestFullscreen();
        }
      },
      isDisabledByHost: isAdmin ? false : !disabledTools.allowFullscreen,
    },
  ];

  const enabledUnavailableTools = unavailableTools
    .filter(tool => {
      // Only show transcription tool to admin when transcription is active
      if (tool.title.includes('Transcribe') && transcriptionActive && !isAdmin) {
        return false;
      }
      return true;
    })
    .map(tool => ({
      ...tool,
      isUnavailable: false,
    }));

  return (
    <div className="fixed right-0 top-0 h-full w-[400px] bg-[#202124] text-white shadow-2xl z-[70] flex flex-col animate-in slide-in-from-right duration-300 border-l border-gray-800 overflow-y-auto">
      {/* Header */}
      <div className="p-6 flex items-center justify-between border-b border-gray-700">
        <h2 className="text-xl font-medium">Meeting tools</h2>
        <button onClick={onClose} className="p-2 hover:bg-gray-700 rounded-full transition-colors">
          <X size={24} className="text-gray-400" />
        </button>
      </div>

 {/* Tabs */}
      <div className="flex border-b border-gray-700 px-6">
        <button          
          onClick={() => setActiveTab('Tools')}
          className={`px-4 py-3 text-sm font-semibold transition-colors ${activeTab === 'Tools' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400 hover:text-white'}`}
        >
          Tools
        </button>
        <button
          onClick={() => setActiveTab('Addons')}
          className={`px-4 py-3 text-sm font-semibold transition-colors ${activeTab === 'Addons' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400 hover:text-white'}`}
        >
          Add-ons
        </button>
      </div>

 {/* Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
        {activeTab === 'Tools' && (
          <div className="space-y-2">
            {tools.map((tool, index) => (
              <div key={`tool-${index}`}>
                <ToolItem {...tool} />
                {tool.title === 'Timer' && showTimerSetup && (
                  <div className="pl-16 pr-4 pb-2 space-y-3 animate-in slide-in-from-top-2 duration-200">
                    <p className="text-xs text-gray-400">Set a duration. The meeting will end automatically.</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <label className="text-xs text-gray-400">Hours</label>
                        <input
                          type="number"
                          min="0"
                          value={timerHours}
                          onChange={(e) => setTimerHours(e.target.value)}
                          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="H"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-xs text-gray-400">Minutes</label>
                        <input
                          type="number"
                          min="0"
                          max="59"
                          value={timerMinutes}
                          onChange={(e) => setTimerMinutes(e.target.value)}
                          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="M"
                        />
                      </div>
                      <button
                        onClick={() => {
                          const hours = parseInt(timerHours, 10) || 0;
                          const minutes = parseInt(timerMinutes, 10) || 0;
                          const totalMinutes = (hours * 60) + minutes;

                          if (totalMinutes > 0) {
                            onSetMeetingTimer(totalMinutes);
                            setShowTimerSetup(false);
                          } else {
                            alert('Please enter a valid duration.');
                          }
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >Start</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            <div className="pt-4 mt-4 border-t border-gray-700 space-y-2">
  <h3 className="px-4 text-sm font-semibold text-gray-400">MORE OPTIONS</h3>
   {enabledUnavailableTools.map((tool, index) => (
                    <div key={`unavailable-${index}`} className="group">
                      <ToolItem {...tool} />
                      {(tool.title === 'Record' || tool.title === 'Stop Recording') && showRecordOptions && !recording && (
                        <div className="pl-16 pr-4 pb-2 space-y-2 animate-in slide-in-from-top-2 duration-200">
                          <button
                            onClick={() => { onToggleRecording('meeting'); setShowRecordOptions(false); }}
                            className="w-full text-left text-sm p-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 hover:border-blue-500 transition-all flex items-center justify-between group"
                          >
                            <span>Group Recording</span>
                            <span className="opacity-0 group-hover:opacity-100 text-blue-400">→</span>
                          </button>
                          <button
                            onClick={() => { onToggleRecording('individual'); setShowRecordOptions(false); }}
                            className="w-full text-left text-sm p-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 hover:border-blue-500 transition-all flex items-center justify-between group"
                          >
                            <span>Individual Recording</span>
                            <span className="opacity-0 group-hover:opacity-100 text-blue-400">→</span>
                          </button>
                        </div>
                      )}
                      {tool.title === 'Live Transcribe & Score' && showScoreSetup && !scoreSessionActive && (
                        <div className="pl-16 pr-4 pb-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
                          <div>
                            <label className="text-xs text-gray-400 block mb-1">Topic name</label>
                            <input
                              type="text"
                              value={scoreTopic}
                              onChange={(e) => setScoreTopic(e.target.value)}
                              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Enter topic name..."
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                if (!scoreTopic.trim()) {
                                  alert('Please enter a topic name to start scoring.');
                                  return;
                                }
                                onStartScoreSession(scoreTopic.trim());
                                setShowScoreSetup(false);
                                setScoreTopic('');
                              }}
                              className="flex-1 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
                            >
                              Start Scoring
                            </button>
                            <button
                              onClick={() => {
                                setShowScoreSetup(false);
                                setScoreTopic('');
                              }}
                              className="flex-1 px-4 py-2 rounded-xl bg-gray-700 text-gray-200 hover:bg-gray-600"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                      {tool.title === 'Polls' && pollsActive && (
                        <div className="pl-16 pr-4 pb-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
                          <div>
                            <label className="text-xs text-gray-400 block mb-1">Question</label>
                            <input
                              type="text"
                              value={pollQuestion}
                              onChange={(e) => setPollQuestion(e.target.value)}
                              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Ask a question..."
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs text-gray-400 block">Options</label>
                            {pollOptions.map((option, idx) => (
                              <div key={idx} className="flex gap-2">
                                <input
                                  type="text"
                                  value={option}
                                  onChange={(e) => handleOptionChange(idx, e.target.value)}
                                  className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder={`Option ${idx + 1}`}
                                />
                                {pollOptions.length > 2 && (
                                  <button onClick={() => handleRemoveOption(idx)} className="text-gray-500 hover:text-red-400">
                                    <X size={16} />
                                  </button>
                                )}
                              </div>
                            ))}
                            {pollOptions.length < 5 && (
                              <button onClick={handleAddOption} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
                                <Plus size={14} /> Add Option
                              </button>
                            )}
                          </div>
                          <button
                            onClick={() => {
                              onSendPoll(pollQuestion, pollOptions.filter(o => o.trim()));
                              setPollQuestion('');
                              setPollOptions(['', '']);
                              setPollsActive(false);
                            }}
                            disabled={!pollQuestion.trim() || pollOptions.filter(o => o.trim()).length < 2}
                            className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                          >
                            Send Poll
                          </button>
                        </div>
                      )}
                      {tool.title === 'Q&A' && qaActive && (
                        <div className="pl-16 pr-4 pb-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
                          <div>
                            <label className="text-xs text-gray-400 block mb-1">Your Question</label>
                            <textarea
                              value={qaQuestion}
                              onChange={(e) => setQaQuestion(e.target.value)}
                              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="What would you like to ask?"
                              rows={3}
                            />
                          </div>
                          <button
                            onClick={() => {
                              onAskQuestion(qaQuestion);
                              setQaQuestion('');
                              setQaActive(false);
                            }}
                            disabled={!qaQuestion.trim()}
                            className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                          >
                            Submit Question
                          </button>
                        </div>
                      )}
                    </div>
                ))}
            </div>
          </div>
        )   }
        {activeTab === 'Addons' && (
          <div className="p-4 space-y-2">
            <div className="p-6 text-center text-gray-500">
              <Wand2 size={48} className="mx-auto mb-4" />
              <h3 className="font-semibold text-lg text-white">More add-ons coming soon</h3>
            </div>
          </div>
        )} 
      </div>
        {/*Breakout Rooms Panel*/}
        <BreakoutRoomsPanel
            show={showBreakoutRoomsPanel}
            onClose={() => setShowBreakoutRoomsPanel(false)}
            participants={participants}
            userNames={userNames}
            breakoutRooms={breakoutRooms}
            onCreateRoom={onCreateRoom}
            onDeleteRoom={onDeleteRoom}
            onAssignParticipants={onAssignParticipants}
            isAdmin={isAdmin}
            currentUserId={currentUserId}
            handleAdminLiveJoin={handleAdminLiveJoin}
        />
    </div>
  );
}