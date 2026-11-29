import dotenv from 'dotenv';
dotenv.config();

let isMongoConnected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.trim() === '' || uri.includes('<username>')) {
    console.log('⚡ Pathora AI running in Fast Resilient Local Persistence Engine.');
    return false;
  }

  try {
    console.log('🔄 Attempting connection to MongoDB Atlas...');
    const mongooseModule = await import('mongoose').catch(() => null);
    if (!mongooseModule) {
      console.log('ℹ️  Mongoose driver optional. Local store active.');
      return false;
    }
    const mongoose = mongooseModule.default || mongooseModule;
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
    isMongoConnected = true;
    console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
    return true;
  } catch (err) {
    console.warn(`⚠️  MongoDB connection fallback: ${err.message}`);
    isMongoConnected = false;
    return false;
  }
}

export function getIsMongoConnected() {
  return isMongoConnected;
}
