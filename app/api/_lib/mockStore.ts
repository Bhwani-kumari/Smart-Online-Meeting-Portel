// Global singleton for persistent in-memory mock storage
declare global {
  var __mockStore: {
    meetings: Record<string, any>;
    participants: any[];
    recordings: any[];
    transcriptions: any[];
    attendanceRecords: any[];
  };
}

// Initialize global mock store if not already initialized
if (!global.__mockStore) {
  global.__mockStore = {
    meetings: {},
    participants: [],
    recordings: [],
    transcriptions: [],
    attendanceRecords: []
  };
}

export const mockStore = {
  getMeetings() {
    return global.__mockStore.meetings;
  },
  
  getMeeting(meetingId: string) {
    return global.__mockStore.meetings[meetingId];
  },
  
  saveMeeting(meetingId: string, data: any) {
    global.__mockStore.meetings[meetingId] = { ...data, meetingId };
    console.log('✅ Mock Meeting Saved:', meetingId);
  },

  deleteMeeting(meetingId: string) {
    if (global.__mockStore.meetings[meetingId]) {
      global.__mockStore.meetings[meetingId] = {
        ...global.__mockStore.meetings[meetingId],
        status: 'deleted',
        deletedAt: new Date().toISOString()
      };
      console.log('✅ Mock Meeting Deleted:', meetingId);
    }
  },
  
  getParticipants() {
    return global.__mockStore.participants;
  },
  
  addParticipants(participants: any[]) {
    global.__mockStore.participants.push(...participants);
    console.log('✅ Mock Participants Added:', participants.length);
  },
  
  getRecordings() {
    return global.__mockStore.recordings;
  },
  
  addRecording(recording: any) {
    global.__mockStore.recordings.push(recording);
    console.log('✅ Mock Recording Added:', recording.recordingName, '- Count:', global.__mockStore.recordings.length);
  },
  
  getTranscriptions() {
    return global.__mockStore.transcriptions;
  },
  
  addTranscription(transcription: any) {
    global.__mockStore.transcriptions.push(transcription);
    console.log('✅ Mock Transcription Added:', transcription.transcriptionName, '- Count:', global.__mockStore.transcriptions.length);
  },
  
  getAttendanceRecords() {
    return global.__mockStore.attendanceRecords;
  },
  
  addAttendanceRecord(record: any) {
    global.__mockStore.attendanceRecords.push(record);
    console.log('✅ Mock Attendance Recorded:', record.userEmail, 'Meeting:', record.meetingId);
  },
  
  updateAttendanceRecord(meetingId: string, userEmail: string, updates: any) {
    const record = global.__mockStore.attendanceRecords.find(r => r.meetingId === meetingId && r.userEmail === userEmail && !r.outTime);
    if (record) {
      Object.assign(record, updates);
      console.log('✅ Mock Attendance Updated:', userEmail);
    }
  },
  
  clearAll() {
    global.__mockStore = {
      meetings: {},
      participants: [],
      recordings: [],
      transcriptions: [],
      attendanceRecords: []
    };
    console.log('✅ Mock Store Cleared');
  },

  debugStore() {
    return {
      meetings: Object.keys(global.__mockStore.meetings).length,
      participants: global.__mockStore.participants.length,
      transcriptions: global.__mockStore.transcriptions.length,
      recordings: global.__mockStore.recordings.length,
      attendanceRecords: global.__mockStore.attendanceRecords.length
    };
  }
};

export default mockStore;
