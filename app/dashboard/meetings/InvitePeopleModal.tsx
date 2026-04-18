'use client';
import { useState, useRef, useEffect } from 'react';
import { X, UserPlus, Send, Loader2, Users, UploadCloud, FileText, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';

interface InvitePeopleModalProps {
  show: boolean;
  onClose: () => void;
  onSendInvite: (email: string) => Promise<void>;
  onSendBulkInvites: (emails: string[]) => Promise<void>;
  meetingLink: string;
}

export default function InvitePeopleModal({ show, onClose, onSendInvite, onSendBulkInvites }: InvitePeopleModalProps) {
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [extractedEmails, setExtractedEmails] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  useEffect(() => {
    if (!show) {
      setEmail('');
      setExcelFile(null);
      setExtractedEmails([]);
      setError('');
    }
  }, [show]);

  const handleSend = async () => {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert('Please enter a valid email address.');
      return;
    }
    setIsSending(true);
    try {
      await onSendInvite(email);
      setEmail('');
      onClose(); // Close modal on success
    } catch (error) {
      console.error('Failed to send invite:', error);
      // The parent component (page.tsx) now handles showing the error alert.
    } finally {
      setIsSending(false);
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedExtensions = /(\.xlsx|\.csv)$/i;
    if (!allowedExtensions.exec(file.name)) {
        setError('Invalid file type. Please upload a .xlsx or .csv file.');
        setExcelFile(null);
        setExtractedEmails([]);
        return;
    }

    setExcelFile(file);
    setError('');
    processFile(file);
  };

  const processFile = (file: File) => {
    setIsProcessing(true);
    setExtractedEmails([]);
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = e.target?.result;
            if (data) {
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json: any[] = XLSX.utils.sheet_to_json(worksheet);
                
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                const emails = json
                    .map(row => row.email || row.Email)
                    .filter(Boolean)
                    .filter(email => typeof email === 'string' && emailRegex.test(email.trim()))
                    .map(email => email.trim());

                if (emails.length === 0) {
                    setError('No valid email addresses found in the file. Make sure there is a column named "Email".');
                    setExtractedEmails([]);
                } else {
                    setExtractedEmails(emails);
                }
            }
        } catch (err) {
            setError('Error processing the file. Please check the format.');
            console.error(err);
        } finally {
            setIsProcessing(false);
        }
    };
    reader.onerror = () => {
        setIsProcessing(false);
        setError('Failed to read the file.');
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDeleteFile = () => {
    setExcelFile(null);
    setExtractedEmails([]);
    setError('');
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleSendBulk = async () => {
    if (extractedEmails.length === 0) return;
    setIsSending(true);
    try {
        await onSendBulkInvites(extractedEmails);
        handleDeleteFile();
        onClose();
    } catch (error) {
        console.error('Failed to send bulk invites:', error);
        setError('Failed to send invites. Please try again.');
    } finally {
        setIsSending(false);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[70] p-4 animate-in fade-in zoom-in-95 duration-200">
      <div ref={modalRef} className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-6 flex items-center justify-between border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Add people</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="flex border-b border-gray-200">
            <button className="px-4 py-3 text-blue-600 border-b-2 border-blue-600 font-semibold text-sm">
              Invite
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <UserPlus size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter name or email"
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-500 transition"
              />
            </div>
            <button
              onClick={handleSend}
              disabled={isSending || !email.trim()}
              className="px-6 py-3 bg-blue-600 text-white rounded-full font-semibold flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
            >
              {isSending ? <Loader2 size={20} className="animate-spin" /> : <Send size={18} />}
              <span>{isSending ? 'Sending...' : 'Send Invite'}</span>
            </button>
          </div>

          <div className="relative flex items-center justify-center my-4">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">OR</span>
            </div>
          </div>

          {/* Bulk Invite Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-600">Bulk Invite via Excel</h3>
            
            {!excelFile ? (
                <button
                    onClick={handleFileClick}
                    className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-600 transition-colors"
                >
                    <UploadCloud size={20} />
                    <span>Upload Excel File (.xlsx, .csv)</span>
                </button>
            ) : (
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                        <FileText size={20} className="text-gray-500 flex-shrink-0" />
                        <span className="text-sm font-medium text-gray-700 truncate">{excelFile.name}</span>
                    </div>
                    <button onClick={handleDeleteFile} className="p-1 text-gray-400 hover:text-red-500 flex-shrink-0">
                        <Trash2 size={16} />
                    </button>
                </div>
            )}

            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            />

            {isProcessing && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Loader2 size={16} className="animate-spin" />
                    Processing file...
                </div>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}

            {extractedEmails.length > 0 && !isProcessing && (
                <div className="space-y-3 animate-in fade-in duration-300">
                    <div className="p-3 bg-green-50 text-green-800 rounded-lg text-sm font-medium">
                        {extractedEmails.length} participants ready to invite.
                    </div>
                    <div className="max-h-24 overflow-y-auto border rounded-lg p-2 space-y-1 text-sm text-gray-600 bg-white">
                        {extractedEmails.map((email, index) => (<p key={index} className="truncate p-1">{email}</p>))}
                    </div>
                    <button
                        onClick={handleSendBulk}
                        disabled={isSending}
                        className="w-full px-6 py-3 bg-blue-600 text-white rounded-full font-semibold flex items-center justify-center gap-2 disabled:bg-gray-400 hover:bg-blue-700 transition-colors"
                    >
                        {isSending ? <Loader2 size={20} className="animate-spin" /> : <Send size={18} />}
                        <span>{isSending ? 'Sending...' : `Send Invite to ${extractedEmails.length}`}</span>
                    </button>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}