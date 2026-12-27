/**
 * التحقق من كلمة مرور لوحة العريس الخاصة (Admin Auth)
 * POST /api/admin-auth
 */

import crypto from "node:crypto";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-admin-password"
};

export function verifyAdminPassword(candidate) {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected || typeof candidate !== "string" || !candidate) return false;

  const a = Buffer.from(candidate, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: JSON_HEADERS });
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const password = (body && typeof body.password === "string" ? body.password : "") ||
      request.headers.get("x-admin-password") || "";

    if (!process.env.ADMIN_PASSWORD) {
      console.error("[api/admin-auth] ADMIN_PASSWORD env var is not configured.");
      return Response.json(
        { ok: false, error: "لم يتم ضبط كلمة مرور الإدارة في السيرفر" },
        { status: 500, headers: JSON_HEADERS }
      );
    }

    if (!verifyAdminPassword(password.trim())) {
      return Response.json(
        { ok: false, error: "كلمة المرور غير صحيحة" },
        { status: 401, headers: JSON_HEADERS }
      );
    }

    return Response.json({ ok: true }, { status: 200, headers: JSON_HEADERS });
  } catch (error) {
    console.error("[api/admin-auth POST] Error:", error);
    return Response.json(
      { ok: false, error: "حدث خطأ أثناء التحقق" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
