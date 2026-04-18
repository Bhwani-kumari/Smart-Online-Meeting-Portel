import { NextResponse } from "next/server";
import clientPromise from "../../../dashboard/lib/mongodb";
import mockStore from "../../_lib/mockStore";

/**
 * This API route handles fetching and saving meeting recordings.
 * It interfaces with the 'recordings' collection in MongoDB.
 */

export async function GET() {
  try {
    try {
      const client = await clientPromise;
      const db = client.db();

      // Fetch recordings, sorted by the most recent first
      const recordings = await db.collection("recordings").find({}).sort({ createdAt: -1 }).toArray();

      return NextResponse.json({ recordings });
    } catch (dbError) {
      console.log("MongoDB unavailable, returning mock recordings");
      return NextResponse.json({ recordings: mockStore.getRecordings() });
    }
  } catch (error) {
    console.error("Fetch recordings error:", error);
    return NextResponse.json({ error: "Failed to fetch recordings" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body || !Array.isArray(body.recordings)) {
      return NextResponse.json({ error: "Invalid data format: 'recordings' array is required" }, { status: 400 });
    }
    const { recordings } = body;
    
    try {
      const client = await clientPromise;
      const db = client.db();

      // Insert the recording metadata and base64 data
      const result = await db.collection("recordings").insertMany(
        recordings.map((rec: any) => ({
          ...rec,
          createdAt: rec.createdAt || new Date().toISOString()
        }))
      );

      return NextResponse.json({ success: true, count: result.insertedCount });
    } catch (dbError) {
      console.log("MongoDB unavailable, saving to mock storage");
      // Fallback to mock storage
      const processedRecordings = recordings.map((rec: any) => ({
        _id: `mock-${Date.now()}-${Math.random()}`,
        ...rec,
        createdAt: rec.createdAt || new Date().toISOString()
      }));
      mockStore.getRecordings().push(...processedRecordings);
      return NextResponse.json({ success: true, count: processedRecordings.length });
    }
  } catch (error) {
    console.error("Save recording error:", error);
    return NextResponse.json({ error: "Failed to save recording" }, { status: 500 });
  }
}