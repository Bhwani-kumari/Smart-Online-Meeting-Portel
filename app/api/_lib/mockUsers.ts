import clientPromise from "../../dashboard/lib/mongodb";
import { ObjectId } from "mongodb";

export async function findUserByEmail(email: string) {
  const client = await clientPromise;
  const db = client.db();
  const user = await db.collection("users").findOne({ email });
  return user ? { ...user, id: user._id.toString() } : null;
}

export async function addUser(user: any) {
  const client = await clientPromise;
  const db = client.db();
  // Remove dummy id if it exists so MongoDB can generate a proper _id
  const { id, ...userData } = user;
  const result = await db.collection("users").insertOne({
    ...userData,
    createdAt: user.createdAt || new Date()
  });
  return { ...userData, id: result.insertedId.toString() };
}

export async function getUserById(id: string) {
  const client = await clientPromise;
  const db = client.db();
  const user = await db.collection("users").findOne({ _id: new ObjectId(id) });
  return user ? { ...user, id: user._id.toString() } : null;
}
