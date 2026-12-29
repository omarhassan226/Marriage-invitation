/**
 * خادم محلي متكامل (Frontend + Backend API + MongoDB Atlas) للتجربة على جهازك
 * التشغيل:
 *   npm install
 *   npm start
 * ثم افتح المتصفح على: http://localhost:3000
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as wishesHandler from "./api/wishes.js";
import * as healthHandler from "./api/health.js";
import * as adminAuthHandler from "./api/admin-auth.js";
import * as settingsHandler from "./api/settings.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".ico": "image/x-icon"
};

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

async function handleApi(req, res, moduleHandler) {
  const method = (req.method || "GET").toUpperCase();
  const fn = moduleHandler[method];
  if (typeof fn !== "function") {
    res.writeHead(405, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: false, error: "Method Not Allowed" }));
    return;
  }

  const rawBody = method === "GET" || method === "HEAD" ? undefined : await readBody(req);
  const webRequest = new Request(`http://localhost:${PORT}${req.url}`, {
    method,
    headers: req.headers,
    body: rawBody
  });

  const webResponse = await fn(webRequest);
  const headersObj = {};
  webResponse.headers.forEach((v, k) => {
    headersObj[k] = v;
  });

  res.writeHead(webResponse.status, headersObj);
  const responseText = await webResponse.text();
  res.end(responseText);
}

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);

    if (urlPath === "/api/wishes") {
      await handleApi(req, res, wishesHandler);
      return;
    }

    if (urlPath === "/api/health") {
      await handleApi(req, res, healthHandler);
      return;
    }

    if (urlPath === "/api/admin-auth") {
      await handleApi(req, res, adminAuthHandler);
      return;
    }

    if (urlPath === "/api/settings") {
      await handleApi(req, res, settingsHandler);
      return;
    }

    // حماية الملفات السرية من القراءة المباشرة
    if (urlPath.startsWith("/.env") || urlPath.startsWith("/lib/") || urlPath.startsWith("/api/") || urlPath === "/server.js") {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    const safePath = path.normalize(urlPath === "/" ? "/index.html" : urlPath).replace(/^(\.\.[/\\])+/, "");
    const filePath = path.join(__dirname, safePath);

    if (!filePath.startsWith(__dirname) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end("Not Found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    console.error("[local-server] Error:", err);
    res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: false, error: "Internal Server Error" }));
  }
});

server.listen(PORT, () => {
  console.log(`\n💍 Wedding Invitation Full-Stack Server running at:`);
  console.log(`   http://localhost:${PORT}\n`);
});
