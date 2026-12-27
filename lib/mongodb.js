/**
 * اتصال مشترك ومُحسّن بقاعدة بيانات MongoDB Atlas لبيئة Vercel Serverless / Fluid Compute
 * يعيد استخدام الاتصال بين الطلبات لتفادي البطء أو استهلاك الاتصالات.
 */

import { MongoClient } from "mongodb";

const DB_NAME = process.env.MONGODB_DB || "wedding_omar_donia";

let clientPromise = globalThis._weddingMongoClientPromise;

export async function getDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }

  if (!clientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000
    });
    clientPromise = client.connect();
    globalThis._weddingMongoClientPromise = clientPromise;
  }

  try {
    const connectedClient = await clientPromise;
    return connectedClient.db(DB_NAME);
  } catch (err) {
    // إعادة تعيين الوعد عند فشل الاتصال ليحاول الطلب التالي مجدداً
    clientPromise = null;
    globalThis._weddingMongoClientPromise = null;
    throw err;
  }
}
