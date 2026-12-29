/**
 * واجهة برمجية لإعدادات الدعوة الديناميكية (MongoDB Atlas + Vercel Functions)
 * - GET    /api/settings : جلب الإعدادات المحفوظة لتطبيقها على الموقع الحي
 * - PUT    /api/settings : حفظ وتحديث إعدادات الدعوة (محمي بكلمة مرور العريس x-admin-password)
 * - DELETE /api/settings : إعادة الإعدادات للوضع الافتراضي (محمي بكلمة مرور العريس)
 */

import { getDatabase } from "../lib/mongodb.js";
import { verifyAdminPassword } from "./admin-auth.js";

const COLLECTION = "settings";
const DOC_ID = "wedding_config";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-admin-password"
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: JSON_HEADERS });
}

function cleanStr(val, maxLen = 500) {
  if (typeof val !== "string") return "";
  return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}

function sanitizeSettingsPayload(raw) {
  if (!raw || typeof raw !== "object") return null;
  const out = {};

  if (raw.couple && typeof raw.couple === "object") {
    out.couple = {
      groomName: cleanStr(raw.couple.groomName, 60),
      brideName: cleanStr(raw.couple.brideName, 60),
      monogramArabic: cleanStr(raw.couple.monogramArabic, 80),
      monogramLatin: cleanStr(raw.couple.monogramLatin, 40),
      bismillah: cleanStr(raw.couple.bismillah, 160),
      quranVerse: cleanStr(raw.couple.quranVerse, 400),
      quranSurah: cleanStr(raw.couple.quranSurah, 100),
      invitationSubtitle: cleanStr(raw.couple.invitationSubtitle, 300),
      closingDua: cleanStr(raw.couple.closingDua, 240),
      heroQuote: cleanStr(raw.couple.heroQuote, 360)
    };
  }

  if (raw.invitationVersions && typeof raw.invitationVersions === "object") {
    out.invitationVersions = {};
    if (raw.invitationVersions.family && typeof raw.invitationVersions.family === "object") {
      const f = raw.invitationVersions.family;
      out.invitationVersions.family = {
        label: cleanStr(f.label || "نسخة الأهل والكبار", 80),
        intro: cleanStr(f.intro, 120),
        groomHost: cleanStr(f.groomHost, 160),
        brideHost: cleanStr(f.brideHost, 160),
        outro: cleanStr(f.outro, 200),
        subtitle: cleanStr(f.subtitle, 360),
        quote: cleanStr(f.quote, 360),
        cardLines: Array.isArray(f.cardLines)
          ? f.cardLines.map((l) => cleanStr(l, 160)).filter(Boolean).slice(0, 3)
          : []
      };
    }
    if (raw.invitationVersions.friends && typeof raw.invitationVersions.friends === "object") {
      const fr = raw.invitationVersions.friends;
      out.invitationVersions.friends = {
        label: cleanStr(fr.label || "نسخة الأصدقاء والشباب", 80),
        intro: cleanStr(fr.intro, 120),
        headline: cleanStr(fr.headline, 260),
        subtitle: cleanStr(fr.subtitle, 360),
        quote: cleanStr(fr.quote, 360),
        cardLines: Array.isArray(fr.cardLines)
          ? fr.cardLines.map((l) => cleanStr(l, 160)).filter(Boolean).slice(0, 3)
          : []
      };
    }
  }

  if (raw.event && typeof raw.event === "object") {
    out.event = {
      isoDate: cleanStr(raw.event.isoDate, 60),
      isoEndDate: cleanStr(raw.event.isoEndDate, 60),
      displayDay: cleanStr(raw.event.displayDay, 40),
      displayDate: cleanStr(raw.event.displayDate, 80),
      numericDate: cleanStr(raw.event.numericDate, 40),
      displayHijri: cleanStr(raw.event.displayHijri, 80),
      displayTime: cleanStr(raw.event.displayTime, 80),
      calendarTitle: cleanStr(raw.event.calendarTitle, 180),
      calendarDescription: cleanStr(raw.event.calendarDescription, 400)
    };
  }

  if (raw.venue && typeof raw.venue === "object") {
    out.venue = {
      name: cleanStr(raw.venue.name, 120),
      city: cleanStr(raw.venue.city, 100),
      address: cleanStr(raw.venue.address, 260),
      googleMapsUrl: cleanStr(raw.venue.googleMapsUrl, 600),
      googleMapsEmbedUrl: cleanStr(raw.venue.googleMapsEmbedUrl, 600)
    };
  }

  if (raw.music && typeof raw.music === "object") {
    const vol = Number(raw.music.volume);
    out.music = {
      customAudioPath: cleanStr(raw.music.customAudioPath, 400),
      trackTitle: cleanStr(raw.music.trackTitle, 140),
      volume: Number.isFinite(vol) ? Math.min(1, Math.max(0, vol)) : 0.6,
      autoPlayOnOpen: Boolean(raw.music.autoPlayOnOpen)
    };
  }

  if (raw.heroImage && typeof raw.heroImage === "object") {
    out.heroImage = {
      src: cleanStr(raw.heroImage.src, 500),
      alt: cleanStr(raw.heroImage.alt, 180)
    };
  }

  if (Array.isArray(raw.story)) {
    out.story = raw.story
      .slice(0, 16)
      .map((item) => ({
        date: cleanStr(item && item.date, 80),
        title: cleanStr(item && item.title, 120),
        text: cleanStr(item && item.text, 400),
        icon: cleanStr((item && item.icon) || "favorite", 50)
      }))
      .filter((item) => item.title || item.text);
  }

  if (Array.isArray(raw.schedule)) {
    out.schedule = raw.schedule
      .slice(0, 20)
      .map((item) => ({
        title: cleanStr(item && item.title, 140),
        icon: cleanStr((item && item.icon) || "auto_awesome", 50)
      }))
      .filter((item) => item.title);
  }

  if (Array.isArray(raw.gallery)) {
    out.gallery = raw.gallery
      .slice(0, 24)
      .map((item) => ({
        src: cleanStr(item && item.src, 500),
        caption: cleanStr(item && item.caption, 220),
        subtitle: cleanStr(item && item.subtitle, 120)
      }))
      .filter((item) => item.src);
  }

  return out;
}

export async function GET() {
  try {
    const db = await getDatabase();
    const doc = await db.collection(COLLECTION).findOne({ _id: DOC_ID });
    return Response.json(
      {
        ok: true,
        settings: doc ? doc.data : null,
        updatedAt: doc && doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : null
      },
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (error) {
    console.error("[api/settings GET] Failed to load settings:", error);
    return Response.json(
      { ok: false, error: "تعذّر تحميل الإعدادات من قاعدة البيانات" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function PUT(request) {
  try {
    const adminPassword = (request.headers.get("x-admin-password") || "").trim();
    if (!verifyAdminPassword(adminPassword)) {
      return Response.json(
        { ok: false, error: "غير مصرّح لك بتعديل إعدادات الدعوة" },
        { status: 401, headers: JSON_HEADERS }
      );
    }

    const body = await request.json().catch(() => null);
    const sanitized = sanitizeSettingsPayload(body && body.settings ? body.settings : body);
    if (!sanitized || Object.keys(sanitized).length === 0) {
      return Response.json(
        { ok: false, error: "بيانات الإعدادات غير صالحة" },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const db = await getDatabase();
    const now = new Date();
    await db.collection(COLLECTION).updateOne(
      { _id: DOC_ID },
      { $set: { data: sanitized, updatedAt: now } },
      { upsert: true }
    );

    return Response.json(
      { ok: true, settings: sanitized, updatedAt: now.toISOString() },
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (error) {
    console.error("[api/settings PUT] Failed to save settings:", error);
    return Response.json(
      { ok: false, error: "تعذّر حفظ الإعدادات في قاعدة البيانات" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function DELETE(request) {
  try {
    const adminPassword = (request.headers.get("x-admin-password") || "").trim();
    if (!verifyAdminPassword(adminPassword)) {
      return Response.json(
        { ok: false, error: "غير مصرّح لك بإعادة تعيين الإعدادات" },
        { status: 401, headers: JSON_HEADERS }
      );
    }

    const db = await getDatabase();
    await db.collection(COLLECTION).deleteOne({ _id: DOC_ID });

    return Response.json(
      { ok: true, reset: true },
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (error) {
    console.error("[api/settings DELETE] Failed to reset settings:", error);
    return Response.json(
      { ok: false, error: "تعذّر إعادة تعيين الإعدادات" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
