'use client';
import { useState, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';

interface ParticipantsUploadModalProps {
    showParticipantsUpload: boolean;
    setShowParticipantsUpload: (show: boolean) => void;
    meetingLink: string;
}

export default function ParticipantsUploadModal({ showParticipantsUpload, setShowParticipantsUpload, meetingLink }: ParticipantsUploadModalProps) {
    const [excelFile, setExcelFile] = useState<File | null>(null);
    const [meetingLinkInput, setMeetingLinkInput] = useState(meetingLink);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadStatus, setUploadStatus] = useState('');

    useEffect(() => {
        setMeetingLinkInput(meetingLink);
    }, [meetingLink]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const file = e.target.files[0];
            setExcelFile(file);
            setUploadStatus(`Uploaded: ${file.name}`);
        }
    };

    const handleUpdateButtonClick = () => {
        fileInputRef.current?.click();
    };

    const handleDeleteButtonClick = () => {
        setExcelFile(null);
        setUploadStatus('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSendInvites = async () => {
        if (!excelFile) {
            alert('Please upload an Excel file first.');
            return;
        }
        if (!meetingLinkInput) {
            alert('Meeting link is not available.');
            return;
        }

        try {
            const reader = new FileReader();
            reader.onload = async (e) => {
                const data = e.target?.result;
                if (data) {
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[sheetName];
                    const json: { [key: string]: string }[] = XLSX.utils.sheet_to_json(worksheet);
                    const emails = json.map(row => row.email || row.Email).filter(Boolean);

                    if (emails.length === 0) {
                        alert('No emails found in the Excel file. Make sure there is a column named "email".');
                        return;
                    }

                    console.log('Sending invites to:', emails);
                    console.log('Meeting link:', meetingLinkInput);
                    alert(`Invitations with link "${meetingLinkInput}" would be sent to ${emails.length} participants. (Check console for details)`);
                    setShowParticipantsUpload(false);
                }
            };
            reader.readAsArrayBuffer(excelFile);
        } catch (error) {
            console.error('Error processing Excel file:', error);
            alert('There was an error processing the Excel file.');
        }
    };

    if (!showParticipantsUpload) return null;

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={(e) => {
            if (e.target === e.currentTarget) setShowParticipantsUpload(false);
        }}>
            <div className="bg-white p-6 rounded-xl w-96 space-y-3">
                <div className="flex justify-between items-center">
                    <h3 className="font-semibold">Upload Participants</h3>
                    <div className="flex gap-2">
                        <button onClick={handleUpdateButtonClick} className="bg-green-500 text-white py-1 px-2 rounded text-sm">Update</button>
                        <button onClick={handleDeleteButtonClick} className="bg-red-500 text-white py-1 px-2 rounded text-sm">Delete</button>
                    </div>
                </div>
                <p className="text-gray-600">Upload an Excel sheet with participant emails.</p>

                {uploadStatus && <div className="mb-3 px-3 py-2 rounded bg-green-100 text-green-700">{uploadStatus}</div>}
                <label className="block mb-3">
                    <span className="sr-only">Choose file</span>
                    <input ref={fileInputRef} type="file" accept=".xlsx, .xls" className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" onChange={handleFileChange} />
                </label>

                <input
                    type="text"
                    placeholder="Meeting Link"
                    className="border w-full px-3 py-2 rounded mb-3"
                    value={meetingLinkInput}
                    onChange={(e) => setMeetingLinkInput(e.target.value)}
                />

                <div className="flex justify-between">
                    <button
                        onClick={() => setShowParticipantsUpload(false)}
                        className="bg-gray-600 text-white py-2 px-4 rounded"
                    >Close
                    </button>
                    <button onClick={handleSendInvites} className="bg-blue-600 text-white py-2 px-4 rounded">
                        Send Invites
                    </button>
                </div>
            </div>
        </div>
    );
}