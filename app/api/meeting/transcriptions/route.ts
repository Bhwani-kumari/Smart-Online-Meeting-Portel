import { NextResponse } from "next/server";
import clientPromise from "../../../dashboard/lib/mongodb";
import mockStore from "../../_lib/mockStore";

export async function POST(request: Request) {
  try {
    const { meetingId, transcriptionName, transcriptionType, transcriptionContent, transcribedBy, duration } = await request.json();

    if (!meetingId || !transcriptionContent) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    console.log('📝 Transcription Saved:', { meetingId, transcriptionType, transcribedBy, duration });

    try {
      const client = await clientPromise;
      const db = client.db();
      const transcriptionsCollection = db.collection("transcriptions");

      // Create TTL index (1 week = 604800 seconds)
      await transcriptionsCollection.createIndex({ createdAt: 1 }, { expireAfterSeconds: 604800 });

      const transcriptionRecord = {
        meetingId,
        transcriptionName: transcriptionName || `Transcription-${new Date().toISOString()}`,
        transcriptionType: transcriptionType || "group", // "group" or "individual"
        transcribedBy: transcribedBy || "Unknown",
        duration: duration || 0, // in seconds
        transcriptionContent: transcriptionContent, // Full text
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Expires in 1 week
      };

      const result = await transcriptionsCollection.insertOne(transcriptionRecord);

      return NextResponse.json({
        success: true,
        message: "Transcription saved successfully",
        transcriptionId: result.insertedId
      });
    } catch (dbError) {
      console.log("MongoDB unavailable, saving to mock storage");
      // Fallback to mock storage
      
      const mockTranscription = {
        _id: `mock-transc-${Date.now()}`,
        meetingId,
        transcriptionName: transcriptionName || `Transcription-${new Date().toISOString()}`,
        transcriptionType: transcriptionType || "group",
        transcribedBy: transcribedBy || "Unknown",
        duration: duration || 0,
        transcriptionContent: transcriptionContent,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      };
      mockStore.addTranscription?.(mockTranscription);
      return NextResponse.json({
        success: true,
        message: "Transcription saved successfully (mock)",
        transcriptionId: mockTranscription._id
      });
    }

  } catch (error) {
    console.error("Transcription save error:", error);
    return NextResponse.json(
      { error: "Failed to save transcription" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // "group", "individual", or null for all
    
    try {
      const client = await clientPromise;
      const db = client.db();
      const transcriptionsCollection = db.collection("transcriptions");

      // Ensure TTL index exists
      await transcriptionsCollection.createIndex({ createdAt: 1 }, { expireAfterSeconds: 604800 });

      // Build filter
      const filter = type ? { transcriptionType: type } : {};

      const transcriptions = await transcriptionsCollection
        .find(filter)
        .sort({ createdAt: -1 })
        .toArray();

      console.log('📊 Transcriptions Fetched:', transcriptions.length, 'records');

      // Convert ObjectId to string for JSON serialization
      const formattedTranscriptions = transcriptions.map(r => ({
        ...r,
        _id: r._id.toString()
      }));

      return NextResponse.json({ transcriptions: formattedTranscriptions });
    } catch (dbError) {
      console.log("MongoDB unavailable, returning mock transcriptions");
      const mockTranscriptions = mockStore.getTranscriptions?.() || [];
      const filtered = type ? mockTranscriptions.filter((t: any) => t.transcriptionType === type) : mockTranscriptions;
      return NextResponse.json({ transcriptions: filtered });
    }

  } catch (error) {
    console.error("Transcription fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch transcriptions" },
      { status: 500 }
    );
  }
}
