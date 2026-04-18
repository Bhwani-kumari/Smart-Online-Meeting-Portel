import { NextResponse } from "next/server";
import clientPromise from "../../../dashboard/lib/mongodb";
import mockStore from "../../_lib/mockStore";
/**
 * This API route handles fetching attendance records.
 * It interfaces with the 'attendance_records' collection in MongoDB.
 */

export async function GET() {
  try {
    try {
      const client = await clientPromise;
      const db = client.db();

      // Fetch attendance records, sorted by the most recent activity first
      const participants = await db.collection("attendance_records").find({}).sort({ createdAt: -1 }).toArray();

      console.log('📊 Participants Fetched:', participants.length, 'records');
      if (participants.length > 0) {
        console.log('First Record:', participants[0]);
      }

      return NextResponse.json({ participants });
    } catch (dbError) {
      console.log("MongoDB unavailable, returning mock participants");
      return NextResponse.json({ participants: mockStore.getAttendanceRecords() });
    }
  } catch (error) {
    console.error("Fetch attendance records error:", error);
    return NextResponse.json({ error: "Failed to fetch participants" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { participants } = await request.json();
    
    try {
      const client = await clientPromise;
      const db = client.db();

      // Upsert each participant for backward compatibility
      if (participants && Array.isArray(participants)) {
        for (const p of participants) {
          await db.collection("dashboard_participants").updateOne(
            { userId: p.userId || p.email },
            { $set: { ...p, lastSeenAt: new Date().toISOString() } },
            { upsert: true }
          );
        }
      }
    } catch (dbError) {
      console.log("MongoDB unavailable, saving to mock storage");
      // Fallback to mock data
      if (participants && Array.isArray(participants)) {
        mockStore.addParticipants(participants.map((p: any) => ({
          ...p,
          lastSeenAt: new Date().toISOString()
        })));
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Save dashboard participants error:", error);
    return NextResponse.json({ error: "Failed to save participants" }, { status: 500 });
  }
}