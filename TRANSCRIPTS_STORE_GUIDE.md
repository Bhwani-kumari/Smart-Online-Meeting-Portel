# Transcripts Store Implementation Guide

## What Was Added ✅

### 1. **API Endpoint** - `/api/meeting/transcriptions`
- **POST**: Save transcriptions with type (group/individual)
- **GET**: Fetch transcriptions with optional type filter
- **Features**:
  - Auto-expires after 7 days (TTL index)
  - Fallback to mockStore if MongoDB unavailable
  - Supports both Group and Individual transcription types

### 2. **Dashboard Page** - `/dashboard/transcripts`
- Beautiful Transcripts Store with:
  - 🔍 Search functionality
  - 🔘 Filter by type (All, Group, Individual)
  - 📥 Download transcripts as `.txt` files
  - ☑️ Bulk select & delete
  - ⏱️ Expiration countdown (shows days remaining)
  - 📊 Grid layout with transcription preview

### 3. **Enhanced TranscriptsPanel** - `app/dashboard/meetings/TranscriptsPanel.tsx`
- New save buttons during meetings:
  - **"Save as Group"** - Saves whole meeting transcription as group type
  - **"Save as Individual"** - Saves as individual participant type
- Saves directly to dashboard Transcripts Store
- Status messages for save feedback

### 4. **Updated mockStore** - `app/api/_lib/mockStore.ts`
- Added `transcriptions` array
- Methods:
  - `getTranscriptions()` - Fetch all mock transcriptions
  - `addTranscription(transcription)` - Add new transcription

---

## How to Use

### From a Meeting (In the meetings page):
1. During/after transcription capture
2. Click **"Save as Group"** or **"Save as Individual"** button
3. Transcription saved automatically to dashboard

### From Dashboard:
1. Click **"Transcripts Store"** in sidebar
2. View all saved transcriptions
3. **Filter by type**:
   - All transcriptions
   - Group Transcriptions (👥)
   - Individual Transcriptions (👤)
4. **Search** by name, person, or meeting ID
5. **Download** any transcript as text file
6. **Delete** individual or bulk delete selected

---

## Data Structure

```typescript
interface Transcription {
  _id: string;
  meetingId: string;
  transcriptionName: string;
  transcriptionType: 'group' | 'individual';
  transcribedBy: string;
  duration: number;
  transcriptionContent: string;
  createdAt: string;
  expiresAt: string; // Auto-delete after 7 days
}
```

---

## Auto-Expiration

- Transcriptions automatically expire after **7 days**
- Uses MongoDB TTL (Time To Live) index
- Fallback to manual cleanup in mock storage

---

## File Structure

```
/app
├── /api/meeting/transcriptions
│   └── route.ts (POST/GET endpoints)
├── /dashboard/transcripts
│   └── page.tsx (Main transcripts store page)
└── /dashboard/meetings
    └── TranscriptsPanel.tsx (Enhanced with save buttons)
```

---

## Next Steps (Optional Enhancements)

1. Add **export to Word/PDF** functionality
2. Add **search within transcription content**
3. Add **sharing** feature for transcriptions
4. Add **transcription editing** capability
5. Add **analytics** for transcription usage
6. Add **AI summary** for long transcriptions
7. Add **keyword highlighting** feature
