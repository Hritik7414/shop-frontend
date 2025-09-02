import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
if (!uri) {
  // Avoid throwing during import on client; API routes will throw if missing
  console.warn('MONGODB_URI is not set. API routes will fail until it is configured.');
}

let client;
let clientPromise;

if (!global._mongoClientPromise) {
  client = new MongoClient(uri ?? '', {
    maxPoolSize: 10,
  });
  global._mongoClientPromise = client.connect();
}

clientPromise = global._mongoClientPromise;

export async function getDb() {
  if (!uri) {
    throw new Error('MONGODB_URI env var is required');
  }
  const client = await clientPromise;
  const dbName = process.env.MONGODB_DB || 'kanban_db';
  return client.db(dbName);
}


