import mongoose from "mongoose";

const globalForMongo = global as typeof globalThis & { mongo?: Promise<typeof mongoose> };

export function connectDb() {
  const uri = process.env.MONGODB_URI || process.env.MONGODB_API || process.env.MONGOBD_API;
  if (!uri) throw new Error("MONGODB_URI doit être défini dans .env.local");
  if (!globalForMongo.mongo) {
    globalForMongo.mongo = mongoose.connect(uri, { dbName: "reglitrack", serverSelectionTimeoutMS: 8000 });
  }
  return globalForMongo.mongo;
}
