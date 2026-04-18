import { MongoClient } from 'mongodb';

const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME?.trim() || 'meeting_app';
const MONGODB_URI = process.env.MONGODB_URI?.trim();
const MONGODB_USER = process.env.MONGODB_USER?.trim();
const MONGODB_PASS = process.env.MONGODB_PASS?.trim();
const MONGODB_CLUSTER_URL = process.env.MONGODB_CLUSTER_URL?.trim();

let uri = MONGODB_URI;

if (!uri) {
  if (!MONGODB_USER || !MONGODB_PASS || !MONGODB_CLUSTER_URL) {
    throw new Error(
      'Please define MONGODB_URI or MONGODB_USER, MONGODB_PASS, and MONGODB_CLUSTER_URL in .env.local'
    );
  }

  const encodedUser = encodeURIComponent(MONGODB_USER);
  const encodedPassword = encodeURIComponent(MONGODB_PASS);
  uri = `mongodb+srv://${encodedUser}:${encodedPassword}@${MONGODB_CLUSTER_URL}/${MONGODB_DB_NAME}?retryWrites=true&w=majority&authSource=admin`;
}

const options = {
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 5000,
  socketTimeoutMS: 10000,
  maxPoolSize: 10,
};
export const mongoDbName = MONGODB_DB_NAME;

export function mongoErrorToHttp(
  error: unknown,
  fallbackMessage: string
): { status: number; message: string } {
  const err = error as {
    code?: number;
    codeName?: string;
    message?: string;
    cause?: { code?: string; message?: string };
  };

  if (err?.code === 8000 || err?.codeName === 'AtlasError') {
    return {
      status: 500,
      message: 'MongoDB authentication failed. Verify Atlas database user/password in .env.local.',
    };
  }

  const combinedMessage = `${err?.message ?? ''} ${err?.cause?.message ?? ''}`;
  const causeCode = err?.cause?.code ?? '';
  const isNetworkTimeout =
    causeCode === 'ETIMEDOUT' ||
    /ETIMEDOUT|ECONNREFUSED|ENOTFOUND|querySrv|server selection/i.test(combinedMessage);

  if (isNetworkTimeout) {
    return {
      status: 503,
      message:
        'MongoDB network connection failed. Check Atlas Network Access and local network/firewall/VPN settings.',
    };
  }

  return { status: 500, message: fallbackMessage };
}

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === 'development') {
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, options);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export default clientPromise;
