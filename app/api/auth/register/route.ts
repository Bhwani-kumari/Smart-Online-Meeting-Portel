import { NextResponse } from "next/server";
import clientPromise from "../../../dashboard/lib/mongodb";
import { hashPassword } from "../../_lib/storage";

export async function POST(req: Request) {
  try {
    const { name, email, password, dob, phone } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name/email/password required" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const existingUser = await db.collection("users").findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    const newUser = {
      name, 
      email,
      passwordHash: hashPassword(password),
      dob: dob || "",
      phone: phone || "",
      provider: "credentials",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.collection("users").insertOne(newUser);

    const userResponse = { ...newUser };
    delete (userResponse as any).passwordHash;

    return NextResponse.json({ message: "Registered successfully", user: userResponse });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Failed to register" }, { status: 500 });
  }
}