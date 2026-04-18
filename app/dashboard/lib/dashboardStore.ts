export interface DashboardParticipant {
  userId: string;
  name: string;
  email: string;
  lastSeenAt: string;
}

export interface DashboardRecording {
  id: string;
  speakerId: string;
  speakerEmail: string;
  createdAt: string;
  blob: Blob;
}

export interface HostControls {
  allowChat: boolean;
  hostMustJoin: boolean;
  meetingAccess: 'open' | 'trusted';
  allowAskToJoin: boolean;
  allowMic: boolean;
  allowVideo: boolean;
  allowAddonActivities: boolean;
  allowThirdPartyApps: boolean;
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
}

const SELECTED_RECORDING_IDS_KEY = 'dashboard:selectedRecordingIds';
const HOST_CONTROLS_KEY = 'dashboard:hostControls';

interface StoredRecordingPayload {
  id: string;
  speakerId: string;
  speakerEmail: string;
  createdAt: string;
  mimeType: string;
  dataBase64: string;
}

const postJson = async <T>(url: string, payload: unknown): Promise<T> => {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const errorMessage = body?.error || `Request failed with status ${response.status}`;
    throw new Error(errorMessage);
  }
  return (await response.json()) as T;
};

const getJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url, { method: 'GET' });
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return (await response.json()) as T;
};

const blobToBase64 = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Could not encode blob.'));
        return;
      }
      const commaIndex = result.indexOf(',');
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error('Blob read failed.'));
    reader.readAsDataURL(blob);
  });

const base64ToBlob = (base64: string, mimeType: string) => {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || 'video/webm' });
};

export const upsertDashboardParticipants = async (participants: DashboardParticipant[]) => {
  if (!participants.length) return;
  await postJson<{ participants: DashboardParticipant[] }>('/api/dashboard/participants', { participants });
};

export const listDashboardParticipants = async (): Promise<DashboardParticipant[]> => {
  const data = await getJson<{ participants: DashboardParticipant[] }>('/api/dashboard/participants');
  return Array.isArray(data.participants) ? data.participants : [];
};

export const saveDashboardRecordings = async (recordings: DashboardRecording[]) => {
  if (!recordings.length) return;
  const payload: StoredRecordingPayload[] = await Promise.all(
    recordings.map(async (recording) => ({
      id: recording.id,
      speakerId: recording.speakerId,
      speakerEmail: recording.speakerEmail,
      createdAt: recording.createdAt,
      mimeType: recording.blob.type || 'video/webm',
      dataBase64: await blobToBase64(recording.blob),
    }))
  );
  await postJson<{ recordings: StoredRecordingPayload[] }>('/api/dashboard/recordings', {
    recordings: payload,
  });
};

export const listDashboardRecordings = async (): Promise<DashboardRecording[]> => {
  try {
    const data = await getJson<{ recordings: StoredRecordingPayload[] }>('/api/dashboard/recordings');
    const recordings = Array.isArray(data.recordings) ? data.recordings : [];
    
    // Safe map with error handling for each recording
    return recordings
      .map((recording) => {
        try {
          return {
            id: recording.id,
            speakerId: recording.speakerId,
            speakerEmail: recording.speakerEmail,
            createdAt: recording.createdAt,
            blob: base64ToBlob(recording.dataBase64, recording.mimeType),
          };
        } catch (err) {
          console.warn('Failed to process recording:', recording.id, err);
          return null;
        }
      })
      .filter((r): r is DashboardRecording => r !== null);
  } catch (err) {
    console.warn('Failed to load recordings from API:', err);
    return [];
  }
};

export const setSelectedRecordingIds = (ids: string[]) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(SELECTED_RECORDING_IDS_KEY, JSON.stringify(Array.from(new Set(ids))));
};

export const getSelectedRecordingIds = (): string[] => {
  if (typeof window === 'undefined') return [];
  const raw = window.localStorage.getItem(SELECTED_RECORDING_IDS_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((value) => typeof value === 'string') : [];
  } catch {
    return [];
  }
};

// Host Controls Management
const getDefaultHostControls = (): HostControls => ({
  allowChat: true,
  hostMustJoin: false,
  meetingAccess: 'open',
  allowAskToJoin: true,
  allowMic: true,
  allowVideo: true,
  allowAddonActivities: true,
  allowThirdPartyApps: true,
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
});

export const saveHostControls = (controls: HostControls): void => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(HOST_CONTROLS_KEY, JSON.stringify(controls));
};

export const getHostControls = (): HostControls => {
  if (typeof window === 'undefined') return getDefaultHostControls();
  const raw = window.localStorage.getItem(HOST_CONTROLS_KEY);
  if (!raw) return getDefaultHostControls();

  try {
    const parsed = JSON.parse(raw);
    return { ...getDefaultHostControls(), ...parsed };
  } catch {
    return getDefaultHostControls();
  }
};
