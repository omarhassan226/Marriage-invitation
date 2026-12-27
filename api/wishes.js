/**
 * واجهة برمجية كاملة لدفتر التهاني والأمنيات (MongoDB Atlas + Vercel Functions)
 * - GET    /api/wishes : جلب جميع التهاني المحفوظة من قاعدة البيانات (الأحدث أولاً)
 * - POST   /api/wishes : حفظ تهنئة جديدة بشكل دائم في MongoDB
 * - PATCH  /api/wishes : تحديث عدد الإعجابات على تهنئة بشكل دائم
 * - DELETE /api/wishes : حذف تهنئة (محمي بكلمة مرور العريس x-admin-password فقط)
 */

import { ObjectId } from "mongodb";
import { getDatabase } from "../lib/mongodb.js";
import { verifyAdminPassword } from "./admin-auth.js";

const COLLECTION = "wishes";
const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-admin-password"
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: JSON_HEADERS });
}

function sanitizeText(value, maxLen) {
  return String(value || "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function serializeWish(doc) {
  return {
    id: String(doc._id),
    name: doc.name,
    message: doc.message,
    likes: typeof doc.likes === "number" ? Math.max(0, doc.likes) : 0,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt || new Date().toISOString()
  };
}

export async function GET() {
  try {
    const db = await getDatabase();
    const docs = await db
      .collection(COLLECTION)
      .find({})
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();

    return Response.json(
      { ok: true, wishes: docs.map(serializeWish) },
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (error) {
    console.error("[api/wishes GET] Failed to load wishes:", error);
    return Response.json(
      { ok: false, error: "تعذّر تحميل التهاني حالياً" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return Response.json(
        { ok: false, error: "بيانات الطلب غير صالحة" },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const name = sanitizeText(body.name, 80);
    const message = sanitizeText(body.message, 600);

    if (!name || name.length < 2) {
      return Response.json(
        { ok: false, error: "يرجى كتابة الاسم الكريم (حرفين على الأقل)" },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    if (!message || message.length < 2) {
      return Response.json(
        { ok: false, error: "يرجى كتابة كلمة التهنئة أولاً" },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const db = await getDatabase();
    const newDoc = {
      name,
      message,
      likes: 0,
      createdAt: new Date()
    };

    const result = await db.collection(COLLECTION).insertOne(newDoc);
    const saved = serializeWish({ ...newDoc, _id: result.insertedId });

    return Response.json(
      { ok: true, wish: saved },
      { status: 201, headers: JSON_HEADERS }
    );
  } catch (error) {
    console.error("[api/wishes POST] Failed to save wish:", error);
    return Response.json(
      { ok: false, error: "حدث خطأ أثناء حفظ التهنئة، حاول مرة أخرى" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return Response.json(
        { ok: false, error: "بيانات غير صالحة" },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const id = String(body.id || "").trim();
    const delta = body.delta === -1 ? -1 : 1;

    if (!ObjectId.isValid(id)) {
      return Response.json(
        { ok: false, error: "معرّف التهنئة غير صالح" },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const db = await getDatabase();
    const objectId = new ObjectId(id);

    const filter = delta === -1 ? { _id: objectId, likes: { $gt: 0 } } : { _id: objectId };
    await db.collection(COLLECTION).updateOne(filter, { $inc: { likes: delta } });

    const updated = await db.collection(COLLECTION).findOne({ _id: objectId });
    if (!updated) {
      return Response.json(
        { ok: false, error: "التهنئة غير موجودة" },
        { status: 404, headers: JSON_HEADERS }
      );
    }

    return Response.json(
      { ok: true, wish: serializeWish(updated) },
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (error) {
    console.error("[api/wishes PATCH] Failed to update likes:", error);
    return Response.json(
      { ok: false, error: "تعذّر تحديث الإعجاب" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function DELETE(request) {
  try {
    const adminPassword = (request.headers.get("x-admin-password") || "").trim();
    if (!verifyAdminPassword(adminPassword)) {
      return Response.json(
        { ok: false, error: "غير مصرّح لك بحذف التعليقات" },
        { status: 401, headers: JSON_HEADERS }
      );
    }

    const body = await request.json().catch(() => null);
    const id = String((body && body.id) || "").trim();

    if (!ObjectId.isValid(id)) {
      return Response.json(
        { ok: false, error: "معرّف التهنئة غير صالح" },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const db = await getDatabase();
    const result = await db.collection(COLLECTION).deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return Response.json(
        { ok: false, error: "التهنئة غير موجودة أو تم حذفها بالفعل" },
        { status: 404, headers: JSON_HEADERS }
      );
    }

    return Response.json(
      { ok: true, deletedId: id },
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (error) {
    console.error("[api/wishes DELETE] Failed to delete wish:", error);
    return Response.json(
      { ok: false, error: "حدث خطأ أثناء حذف التهنئة" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
