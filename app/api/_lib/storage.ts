import { createHash } from 'crypto';
import clientPromise from '../../dashboard/lib/mongodb';

export interface StoredUser {
  name: string;
  dob: string;
  phone: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoredParticipant {
  userId: string;
  name: string;
  email: string;
  lastSeenAt: string;
}

export interface StoredRecording {
  id: string;
  speakerId: string;
  speakerEmail: string;
  createdAt: string;
  mimeType: string;
  dataBase64: string;
}

export interface StoredTranscript {
  id: string;
  meetingId: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface StoredTranslation {
  id: string;
  meetingId: string;
  content: string;
  fromLanguage: string;
  toLanguage: string;
  createdAt: string;
}

interface BackendDB {
  users: StoredUser[];
  participants: StoredParticipant[];
  recordings: StoredRecording[];
  transcripts: StoredTranscript[];
  translations: StoredTranslation[];
}

export const readDb = async (): Promise<BackendDB> => {
  const client = await clientPromise;
  const db = client.db();
  
  try {
    const [users, participants, recordings, transcripts, translations] = await Promise.all([
      db.collection("users").find().toArray(),
      db.collection("participants").find().toArray(),
      db.collection("recordings").find().toArray(),
      db.collection("transcripts").find().toArray(),
      db.collection("translations").find().toArray()
    ]);

    return {
      users: users as any,
      participants: participants as any,
      recordings: recordings as any,
      transcripts: transcripts as any,
      translations: translations as any,
    };
  } catch {
    return { users: [], participants: [], recordings: [], transcripts: [], translations: [] };
  }
};

export const writeDb = async (db: BackendDB) => {
  const client = await clientPromise;
  const mongodb = client.db();

  // Use bulkWrite or individual upserts for better reliability
  for (const user of db.users) {
    await mongodb.collection("users").updateOne(
      { email: user.email },
      { $set: user },
      { upsert: true }
    );
  }

  for (const participant of db.participants) {
    await mongodb.collection("participants").updateOne(
      { userId: participant.userId },
      { $set: participant },
      { upsert: true }
    );
  }

  for (const recording of db.recordings) {
    await mongodb.collection("recordings").updateOne(
      { id: recording.id },
      { $set: recording },
      { upsert: true }
    );
  }

  for (const transcript of db.transcripts || []) {
    await mongodb.collection("transcripts").updateOne(
      { id: transcript.id },
      { $set: transcript },
      { upsert: true }
    );
  }

  for (const translation of db.translations || []) {
    await mongodb.collection("translations").updateOne(
      { id: translation.id },
      { $set: translation },
      { upsert: true }
    );
  }
};

export const hashPassword = (password: string) =>
  createHash('sha256').update(password).digest('hex');
