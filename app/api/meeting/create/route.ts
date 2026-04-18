import { NextResponse } from "next/server";
import clientPromise from "../../../dashboard/lib/mongodb";
import mockStore from "../../_lib/mockStore";

export async function POST(request: Request) {
  try {
    const { meetingId, adminEmail, purpose, adminName, meetingPassword } = await request.json();

    if (!meetingId || !adminEmail) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    console.log('🔗 Creating Meeting:', { meetingId, adminEmail, purpose, adminName });

    try {
      const client = await clientPromise;
      const db = client.db();
      const meetingsCollection = db.collection("meetings");

      // Create or update meeting
      const result = await meetingsCollection.updateOne(
        { meetingId },
        {
          $set: {
            meetingId,
            adminEmail,
            adminName: adminName || "Admin",
            purpose: purpose || "General Meeting",
            meetingPassword: meetingPassword || "",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            status: "active"
          }
        },
        { upsert: true }
      );
    } catch (dbError) {
      console.log("MongoDB unavailable, using mock data");
      // Fallback to mock data
      mockStore.saveMeeting(meetingId, {
        meetingId,
        adminEmail,
        adminName: adminName || "Admin",
        purpose: purpose || "General Meeting",
        meetingPassword: meetingPassword || "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: "active"
      });
    }

    return NextResponse.json({ 
      success: true, 
      meetingId,
      message: "Meeting created successfully"
    });

  } catch (error) {
    console.error("Meeting creation error:", error);
    return NextResponse.json(
      { error: "Failed to create meeting" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const meetingId = searchParams.get("meetingId");

    if (!meetingId) {
      return NextResponse.json(
        { error: "Meeting ID required" },
        { status: 400 }
      );
    }

    try {
      const client = await clientPromise;
      const db = client.db();
      const meetingsCollection = db.collection("meetings");

      const meeting = await meetingsCollection.findOne({ meetingId, status: { $ne: "deleted" } });

      if (!meeting) {
        return NextResponse.json(
          { error: "Meeting not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({ meeting });
    } catch (dbError) {
      console.log("MongoDB unavailable, checking mock data");
      // Fallback to mock data
      const mockMeeting = mockStore.getMeeting(meetingId);
      if (!mockMeeting) {
        return NextResponse.json(
          { error: "Meeting not found" },
          { status: 404 }
        );
      }
      return NextResponse.json({ meeting: mockMeeting });
    }

  } catch (error) {
    console.error("Meeting fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch meeting" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { meetingId } = await request.json();

    if (!meetingId) {
      return NextResponse.json(
        { error: "Meeting ID required" },
        { status: 400 }
      );
    }

    try {
      const client = await clientPromise;
      const db = client.db();
      const meetingsCollection = db.collection("meetings");

      await meetingsCollection.updateOne(
        { meetingId },
        {
          $set: {
            status: "deleted",
            deletedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        }
      );
    } catch (dbError) {
      console.log("MongoDB unavailable, deleting from mock data");
      mockStore.deleteMeeting(meetingId);
    }

    return NextResponse.json({
      success: true,
      meetingId,
      message: "Meeting deleted successfully"
    });
  } catch (error) {
    console.error("Meeting delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete meeting" },
      { status: 500 }
    );
  }
}
