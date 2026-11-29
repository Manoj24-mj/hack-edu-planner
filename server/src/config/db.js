import { MongoClient } from 'mongodb';
import { ENV } from './env.js';
import { redactSecrets } from '../utils/validators.js';

let client = null;
let mongoDb = null;
let isMongoConnected = false;

async function ensureIndexes(db) {
  await Promise.all([
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('users').createIndex({ id: 1 }, { unique: true }),
    db.collection('profiles').createIndex({ userId: 1 }, { unique: true }),
    db.collection('roadmaps').createIndex({ userId: 1 }, { unique: true }),
    db.collection('missions').createIndex({ userId: 1, missionDate: 1 }, { unique: true }),
    db.collection('savedProjects').createIndex({ userId: 1, id: 1 }, { unique: true }),
    db.collection('chats').createIndex({ userId: 1, createdAt: 1 }),
    db.collection('activityLogs').createIndex({ userId: 1, timestamp: -1 }),
    db.collection('contacts').createIndex({ createdAt: -1 }),
    db.collection('savedResources').createIndex({ userId: 1, id: 1 }, { unique: true }),
    db.collection('recentResources').createIndex({ userId: 1, viewedAt: -1 })
  ]);
}

export async function connectDB() {
  const uri = ENV.MONGODB_URI;

  if (!uri || uri.includes('<username>')) {
    if (ENV.IS_PRODUCTION && !ENV.ALLOW_EPHEMERAL_DEMO) {
      console.error(
        'FATAL: MONGODB_URI is not configured in production. Refusing to start with an ephemeral local filesystem. Set MONGODB_URI (recommended) or explicitly set ALLOW_EPHEMERAL_DEMO=true for stateless evaluation.'
      );
      process.exit(1);
    }

    console.log('Storage Mode: Local FileStore (development/demo persistence)');
    return false;
  }

  try {
    console.log('Connecting to MongoDB...');
    client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 10
    });
    await client.connect();
    const dbName = uri.split('/').pop()?.split('?')[0] || 'pathora';
    mongoDb = client.db(dbName || 'pathora');
    await mongoDb.command({ ping: 1 });
    await ensureIndexes(mongoDb);
    isMongoConnected = true;
    console.log(`MongoDB connected cleanly (database: ${mongoDb.databaseName})`);
    return true;
  } catch (err) {
    console.error(`MongoDB connection warning: ${redactSecrets(err.message)}`);
    if (client) {
      try {
        await client.close();
      } catch {}
      client = null;
    }
    if (ENV.IS_PRODUCTION && !ENV.ALLOW_EPHEMERAL_DEMO) {
      console.error('FATAL: MongoDB is required in production. Exiting process.');
      process.exit(1);
    }
    console.warn('Falling back to Local FileStore for local development/demo.');
    return false;
  }
}

export async function closeDB() {
  if (client) {
    try {
      await client.close();
      isMongoConnected = false;
      mongoDb = null;
      console.log('MongoDB connection closed cleanly.');
    } catch (err) {
      console.error('Error closing MongoDB:', err.message);
    }
  }
}

export function getMongoDb() {
  return mongoDb;
}

export function getIsMongoConnected() {
  return isMongoConnected;
}
