import { NextResponse } from "next/server";
import clientPromise from "../../../dashboard/lib/mongodb";
import mockStore from "../../_lib/mockStore";

export async function POST(request: Request) {
  try {
    const { meetingId, userName, userEmail, purpose, action, timestamp } = await request.json();

    if (!meetingId || !userEmail || !action) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    console.log('📝 Attendance Record:', { meetingId, userName, userEmail, purpose, action });

    try {
      const client = await clientPromise;
      const db = client.db();
      const attendanceCollection = db.collection("attendance_records");

      let resolvedPurpose = purpose;
      if (!resolvedPurpose || !resolvedPurpose.trim()) {
        const meetingsCollection = db.collection("meetings");
        const existingMeeting = await meetingsCollection.findOne({ meetingId });
        resolvedPurpose = existingMeeting?.purpose || "General Meeting";
      }

      if (action === "join") {
        // Save new attendance record with in-time
        const attendanceRecord = {
          meetingId,
          userName: userName || "Unknown",
          userEmail,
          purpose: resolvedPurpose,
          inTime: new Date().toISOString(),
          outTime: null,
          createdAt: new Date().toISOString(),
          joinedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        // Use upsert to avoid duplicates per user per meeting
        const result = await attendanceCollection.updateOne(
          { meetingId, userEmail },
          { 
            $set: attendanceRecord,
            $setOnInsert: {
              _id: `${meetingId}-${userEmail}-${Date.now()}`
            }
          },
          { upsert: true }
        );

        return NextResponse.json({ 
          success: true, 
          message: "Attendance recorded on join",
          action: "join"
        });

      } else if (action === "leave") {
        // Update attendance record with out-time
        const result = await attendanceCollection.updateOne(
          { meetingId, userEmail, outTime: null },
          {
            $set: {
              outTime: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          }
        );

        if (result.modifiedCount === 0) {
          console.warn(`No open attendance record found for ${userEmail} in meeting ${meetingId}`);
        }

        return NextResponse.json({ 
          success: true, 
          message: "Attendance recorded on leave",
          action: "leave"
        });
      }

      return NextResponse.json(
        { error: "Invalid action" },
        { status: 400 }
      );

    } catch (dbError) {
      console.log("MongoDB unavailable, saving to mock storage");
      // Fallback to mock storage
      if (action === "join") {
        const attendanceRecord = {
          meetingId,
          userName: userName || "Unknown",
          userEmail,
          purpose: purpose || "General Meeting",
          inTime: new Date().toISOString(),
          outTime: null,
          createdAt: new Date().toISOString(),
          joinedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        mockStore.addAttendanceRecord(attendanceRecord);
        return NextResponse.json({ 
          success: true, 
          message: "Attendance recorded on join (mock)",
          action: "join"
        });
      } else if (action === "leave") {
        // Find and update in mock storage
        mockStore.updateAttendanceRecord(meetingId, userEmail, {
          outTime: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
        return NextResponse.json({ 
          success: true, 
          message: "Attendance recorded on leave (mock)",
          action: "leave"
        });
      }
    }

  } catch (error) {
    console.error("Attendance tracking error:", error);
    return NextResponse.json(
      { error: "Failed to track attendance" },
      { status: 500 }
    );
  }
}
