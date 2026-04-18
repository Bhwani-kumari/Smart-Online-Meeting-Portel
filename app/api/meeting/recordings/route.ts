import { NextResponse } from "next/server";
import clientPromise from "../../../dashboard/lib/mongodb";
import mockStore from "../../_lib/mockStore";

export async function POST(request: Request) {
  try {
    const { meetingId, recordingName, recordingType, recordingData, recordedBy, duration } = await request.json();

    if (!meetingId || !recordingData) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    console.log('🎥 Recording Saved:', { meetingId, recordingType, recordedBy, duration });

    try {
      const client = await clientPromise;
      const db = client.db();
      const recordingsCollection = db.collection("recordings");

      // Create TTL index (1 week = 604800 seconds)
      await recordingsCollection.createIndex({ createdAt: 1 }, { expireAfterSeconds: 604800 });

      // Truncate recording data if too large (MongoDB has size limits)
      let recordingDataToStore = recordingData;
      if (recordingData && recordingData.length > 50_000_000) { // 50MB limit
        console.warn('Recording data too large, truncating');
        recordingDataToStore = recordingData.substring(0, 50_000_000);
      }

      const recordingRecord = {
        meetingId,
        recordingName: recordingName || `Recording-${new Date().toISOString()}`,
        recordingType: recordingType || "group", // individual or group
        recordedBy: recordedBy || "Unknown",
        duration: duration || 0, // in seconds
        recordingData: recordingDataToStore, // Base64 string
        recordingSize: recordingDataToStore?.length || 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Expires in 1 week
      };

      const result = await recordingsCollection.insertOne(recordingRecord);
      let transcriptText: string | null = null;

      // Use Whisper if API key is configured
      if (process.env.OPENAI_API_KEY) {
        try {
          const rawData = recordingDataToStore.startsWith('data:')
            ? recordingDataToStore.split(',')[1]
            : recordingDataToStore;
          const audioBuffer = Buffer.from(rawData, 'base64');

          const formData = new FormData();
          formData.append('file', new Blob([audioBuffer], { type: 'audio/webm' }), 'meeting-audio.webm');
          formData.append('model', 'whisper-1');
          formData.append('language', 'hi');

          const transcriptionResponse = await fetch('https://api.openai.com/v1/audio/transcriptions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: formData
          });

          if (transcriptionResponse.ok) {
            const transcriptionResult = await transcriptionResponse.json();
            transcriptText = transcriptionResult.text;

            if (transcriptText) {
              const transcriptRecord = {
                meetingId,
                transcriptionName: `${recordingName || `Recording-${new Date().toISOString()}`} - Whisper Transcript`,
                transcriptionType: recordingType === 'individual' ? 'individual' : 'group',
                transcribedBy: recordedBy || 'Whisper',
                transcriptionContent: transcriptText,
                duration: duration || 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
              };
              await db.collection('transcripts').insertOne(transcriptRecord);
            }
          } else {
            console.warn('Whisper transcription failed:', await transcriptionResponse.text());
          }
        } catch (whisperError) {
          console.error('Whisper transcription error:', whisperError);
        }
      }

      return NextResponse.json({
        success: true,
        message: 'Recording saved successfully',
        recordingId: result.insertedId,
        transcript: transcriptText
      });
    } catch (dbError) {
      console.log("MongoDB unavailable, saving to mock storage");
      // Fallback to mock storage
      let recordingDataToStore = recordingData;
      if (recordingData && recordingData.length > 50_000_000) { // 50MB limit
        console.warn('Recording data too large, truncating');
        recordingDataToStore = recordingData.substring(0, 50_000_000);
      }
      
      const mockRecording = {
        _id: `mock-${Date.now()}`,
        meetingId,
        recordingName: recordingName || `Recording-${new Date().toISOString()}`,
        recordingType: recordingType || "group",
        recordedBy: recordedBy || "Unknown",
        duration: duration || 0,
        recordingData: recordingDataToStore, // IMPORTANT: Include the actual recording data
        recordingSize: recordingDataToStore?.length || 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      };
      mockStore.addRecording(mockRecording);
      return NextResponse.json({
        success: true,
        message: "Recording saved successfully (mock)",
        recordingId: mockRecording._id
      });
    }

  } catch (error) {
    console.error("Recording save error:", error);
    return NextResponse.json(
      { error: "Failed to save recording" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    try {
      const client = await clientPromise;
      const db = client.db();
      const recordingsCollection = db.collection("recordings");

      // Ensure TTL index exists
      await recordingsCollection.createIndex({ createdAt: 1 }, { expireAfterSeconds: 604800 });

      const recordings = await recordingsCollection
        .find({})
        .sort({ createdAt: -1 })
        .toArray();

      console.log('📊 Recordings Fetched:', recordings.length, 'records');

      // Convert ObjectId to string for JSON serialization
      const formattedRecordings = recordings.map(r => ({
        ...r,
        _id: r._id.toString()
      }));

      return NextResponse.json({ recordings: formattedRecordings });
    } catch (dbError) {
      console.log("MongoDB unavailable, returning mock recordings");
      return NextResponse.json({ recordings: mockStore.getRecordings() });
    }

  } catch (error) {
    console.error("Recording fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch recordings" },
      { status: 500 }
    );
  }
}
