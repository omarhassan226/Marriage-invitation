/**
 * سكريبت توليد ملف .env تلقائياً من .env.example
 * الاستخدام:
 *   npm run env           -> ينشئ ملف .env إذا لم يكن موجوداً
 *   npm run env -- --force -> يعيد توليد .env من القالب .env.example
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const examplePath = path.join(rootDir, ".env.example");
const envPath = path.join(rootDir, ".env");

const args = new Set(process.argv.slice(2));
const force = args.has("--force");
const silentIfExists = args.has("--silent");

if (!fs.existsSync(examplePath)) {
  console.error("❌ لم يتم العثور على ملف .env.example");
  process.exit(1);
}

if (fs.existsSync(envPath) && !force) {
  if (!silentIfExists) {
    console.log("ℹ️  ملف .env موجود بالفعل (لن يتم استبداله حفاظاً على بياناتك).");
    console.log("   لإعادة توليده من الصفر استخدم: npm run env -- --force");
  }
  process.exit(0);
}

fs.copyFileSync(examplePath, envPath);
console.log("✅ تم توليد ملف .env بنجاح من .env.example!");
console.log("📝 افتح ملف .env وعدّل قيمة MONGODB_URI و ADMIN_PASSWORD ثم شغّل: npm start");
