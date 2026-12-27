/**
 * نقطة فحص حالة الخادم والاتصال بقاعدة البيانات MongoDB Atlas
 * GET /api/health
 */

import { getDatabase } from "../lib/mongodb.js";

export async function GET() {
  try {
    const db = await getDatabase();
    await db.command({ ping: 1 });
    const count = await db.collection("wishes").countDocuments();

    return Response.json(
      {
        ok: true,
        database: db.databaseName,
        wishesCount: count,
        timestamp: new Date().toISOString()
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" }
      }
    );
  } catch (error) {
    console.error("[api/health] MongoDB connection error:", error);
    return Response.json(
      {
        ok: false,
        error: "Database connection failed"
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
