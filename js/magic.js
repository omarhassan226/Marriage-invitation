/**
 * ============================================================================
 *  اللمسات السحرية التفاعلية لدعوة زفاف عمر ودنيا
 *  1. وضع ليلة الزفاف على ضوء الشموع (Candlelight Night Mode)
 *  2. شريط التقدم الذهبي أعلى الصفحة (Golden Scroll Journey)
 *  3. لمعة الذهب الحقيقية والتأثير ثلاثي الأبعاد (3D Tilt & Golden Foil Sheen)
 *  4. أثر ذرات الضوء الذهبية عند اللمس والحركة (Golden Stardust Trail)
 *  5. زر نبض المحبة وتطاير القلوب (Floating Hearts Shower)
 *  6. مولّد بطاقة الدعوة الفاخرة القابلة للحفظ كصورة (VIP Story Card 1080x1920)
 * ============================================================================
 */

(function () {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const THEME_STORAGE_KEY = "wedding_theme_mode";
  const LOVE_STORAGE_KEY = "wedding_love_hearts_count";

  /* --------------------------------------------------------------------------
     1. وضع «ليلة الزفاف على ضوء الشموع» (Candlelight Night Mode)
     -------------------------------------------------------------------------- */
  function initCandlelightMode() {
    const btn = document.getElementById("theme-toggle-btn");
    const icon = document.getElementById("theme-toggle-icon");
    const text = document.getElementById("theme-toggle-text");
    const metaTheme = document.querySelector('meta[name="theme-color"]');

    function applyTheme(mode, announce) {
      const isCandlelight = mode === "candlelight";
      if (isCandlelight) {
        document.documentElement.setAttribute("data-theme", "candlelight");
      } else {
        document.documentElement.removeAttribute("data-theme");
      }

      if (btn) btn.setAttribute("aria-pressed", String(isCandlelight));
      if (icon) icon.textContent = isCandlelight ? "light_mode" : "dark_mode";
      if (text) text.textContent = isCandlelight ? "الأجواء النهارية" : "أجواء الشموع";
      if (metaTheme) metaTheme.setAttribute("content", isCandlelight ? "#16110F" : "#FAF6F0");

      try {
        localStorage.setItem(THEME_STORAGE_KEY, isCandlelight ? "candlelight" : "day");
      } catch (_) {
        // ignore storage errors
      }

      if (announce && typeof window.showToast === "function") {
        window.showToast(
          isCandlelight
            ? "تم تفعيل أجواء ليلة الزفاف على ضوء الشموع ✨"
            : "تمت العودة للأجواء العاجية النهارية"
        );
      }
    }

    // استعادة الاختيار السابق إن وُجد
    let saved = "day";
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY) || "day";
    } catch (_) {
      saved = "day";
    }
    applyTheme(saved, false);

    if (btn) {
      btn.addEventListener("click", () => {
        const isCurrentlyDark = document.documentElement.getAttribute("data-theme") === "candlelight";
        applyTheme(isCurrentlyDark ? "day" : "candlelight", true);
      });
    }
  }

  /* --------------------------------------------------------------------------
     2. شريط التقدم الذهبي الرفيع أعلى الصفحة (Golden Scroll Journey)
     -------------------------------------------------------------------------- */
  function initScrollJourney() {
    const bar = document.getElementById("scroll-journey");
    const fill = document.getElementById("scroll-journey-fill");
    if (!bar || !fill) return;

    function updateProgress() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        Math.max(
          document.documentElement.scrollHeight - window.innerHeight,
          1
        );
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      fill.style.width = `${pct.toFixed(2)}%`;
      bar.classList.toggle("is-active", pct > 2);
    }

    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    updateProgress();
  }

  /* --------------------------------------------------------------------------
     3. لمعة الذهب الحقيقية والتأثير ثلاثي الأبعاد (3D Tilt & Golden Foil Sheen)
     -------------------------------------------------------------------------- */
  function initGoldTilt() {
    if (prefersReducedMotion) return;

    const selectors = [
      ".hero__arch-frame",
      ".countdown-card",
      ".venue-card",
      ".schedule-card",
      ".gallery-item",
      ".wish-form-card"
    ];

    const targets = document.querySelectorAll(selectors.join(", "));
    targets.forEach((el) => {
      el.classList.add("gold-tilt");

      el.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotateY = (px - 0.5) * 9;
        const rotateX = (0.5 - py) * 8;

        el.classList.add("is-tilting");
        el.style.setProperty("--sheen-x", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--sheen-y", `${(py * 100).toFixed(1)}%`);
        el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
      });

      el.addEventListener("pointerleave", () => {
        el.classList.remove("is-tilting");
        el.style.transform = "";
      });
    });
  }

  /* --------------------------------------------------------------------------
     4. أثر ذرات الضوء الذهبية عند اللمس والحركة (Golden Stardust Trail)
     -------------------------------------------------------------------------- */
  function initStardustTrail() {
    const canvas = document.getElementById("stardust-canvas");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const motes = [];
    const MAX_MOTES = 90;
    let lastSpawn = 0;
    let rafId = null;

    function spawnMotes(x, y, count) {
      const palette = [
        "rgba(244, 220, 159, 0.95)",
        "rgba(223, 190, 123, 0.9)",
        "rgba(255, 248, 222, 0.95)",
        "rgba(246, 206, 202, 0.85)"
      ];

      for (let i = 0; i < count; i++) {
        if (motes.length >= MAX_MOTES) motes.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.35 + Math.random() * 1.4;
        motes.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.55,
          size: 1.6 + Math.random() * 3.1,
          alpha: 1,
          decay: 0.02 + Math.random() * 0.018,
          isStar: Math.random() < 0.45,
          color: palette[Math.floor(Math.random() * palette.length)]
        });
      }

      if (!rafId) {
        rafId = requestAnimationFrame(render);
      }
    }

    function drawFourPointStar(cx, cy, r) {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.32;
        const a = (i * Math.PI) / 4;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }

    function render() {
      ctx.clearRect(0, 0, width, height);

      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i];
        m.x += m.vx;
        m.y += m.vy;
        m.vx *= 0.98;
        m.vy *= 0.98;
        m.alpha -= m.decay;

        if (m.alpha <= 0) {
          motes.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, m.alpha);
        ctx.fillStyle = m.color;
        if (m.isStar) {
          drawFourPointStar(m.x, m.y, m.size * 1.45);
        } else {
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (motes.length > 0) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    }

    window.addEventListener(
      "pointermove",
      (e) => {
        const now = performance.now();
        if (now - lastSpawn < 32) return;
        lastSpawn = now;
        spawnMotes(e.clientX, e.clientY, 2);
      },
      { passive: true }
    );

    window.addEventListener(
      "pointerdown",
      (e) => {
        spawnMotes(e.clientX, e.clientY, 7);
      },
      { passive: true }
    );
  }

  /* --------------------------------------------------------------------------
     5. زر «أرسل نبض محبة للعروسين» (Floating Hearts Shower)
     -------------------------------------------------------------------------- */
  function initLoveHearts() {
    const btn = document.getElementById("send-love-btn");
    const countEl = document.getElementById("love-count-value");
    if (!btn || !countEl) return;

    let count = 128;
    try {
      const saved = Number(localStorage.getItem(LOVE_STORAGE_KEY));
      if (!Number.isNaN(saved) && saved > 0) count = saved;
    } catch (_) {
      // ignore
    }
    countEl.textContent = String(count);

    const heartColors = ["#DFBE7B", "#E06B7D", "#F4BBC2", "#C29648", "#B5495C"];

    function spawnFloatingHearts(originX, originY, amount) {
      for (let i = 0; i < amount; i++) {
        const span = document.createElement("span");
        span.className = "floating-heart-particle";
        span.textContent = i % 3 === 0 ? "✦" : "♥";
        span.style.left = `${originX + (Math.random() - 0.5) * 34}px`;
        span.style.top = `${originY + (Math.random() - 0.5) * 14}px`;
        span.style.color = heartColors[Math.floor(Math.random() * heartColors.length)];
        span.style.fontSize = `${1 + Math.random() * 0.95}rem`;
        span.style.setProperty("--heart-dx", `${((Math.random() - 0.5) * 120).toFixed(0)}px`);
        span.style.setProperty("--heart-dy", `${(-170 - Math.random() * 140).toFixed(0)}px`);
        span.style.setProperty("--heart-rot", `${((Math.random() - 0.5) * 36).toFixed(0)}deg`);
        span.style.setProperty("--heart-dur", `${(1.7 + Math.random() * 0.9).toFixed(2)}s`);
        document.body.appendChild(span);

        setTimeout(() => span.remove(), 2700);
      }
    }

    let beatTimer = null;
    btn.addEventListener("click", () => {
      count += 1;
      countEl.textContent = String(count);
      try {
        localStorage.setItem(LOVE_STORAGE_KEY, String(count));
      } catch (_) {
        // ignore
      }

      btn.classList.add("is-beating");
      clearTimeout(beatTimer);
      beatTimer = setTimeout(() => btn.classList.remove("is-beating"), 260);

      const rect = btn.getBoundingClientRect();
      spawnFloatingHearts(rect.left + rect.width / 2, rect.top, 6);

      if (count % 10 === 0 && typeof window.showToast === "function") {
        window.showToast("شكراً لمحبتكم الغالية لعُمر ودنيا! ♥");
      }
    });
  }

  /* --------------------------------------------------------------------------
     6. مولّد بطاقة الدعوة التذكارية الفاخرة (VIP Story Card — 1080×1920 PNG)
     -------------------------------------------------------------------------- */
  function initVipCardGenerator(guestName) {
    const modal = document.getElementById("vip-card-modal");
    const closeBtn = document.getElementById("vip-card-close");
    const previewImg = document.getElementById("vip-card-preview-img");
    const downloadBtn = document.getElementById("vip-card-download-btn");
    const triggers = document.querySelectorAll("[data-open-vip-card]");

    if (!modal || !previewImg || !downloadBtn || triggers.length === 0) return;

    let latestDataUrl = "";

    async function renderVipCardDataUrl() {
      const cfg = window.WEDDING_CONFIG;
      if (!cfg) return "";

      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch (_) {
          // proceed with available fonts
        }
      }

      const isCandlelight = document.documentElement.getAttribute("data-theme") === "candlelight";
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");

      // 1. الخلفية الملكية (نهارية عاجية أو ليلية مخملية على ضوء الشموع)
      const bgGrad = ctx.createLinearGradient(0, 0, 0, 1920);
      if (isCandlelight) {
        bgGrad.addColorStop(0, "#1E1613");
        bgGrad.addColorStop(0.5, "#15100E");
        bgGrad.addColorStop(1, "#221814");
      } else {
        bgGrad.addColorStop(0, "#FCF8F2");
        bgGrad.addColorStop(0.5, "#F6ECDD");
        bgGrad.addColorStop(1, "#EFE1CC");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1080, 1920);

      // هالة ضوئية دافئة في المنتصف
      const halo = ctx.createRadialGradient(540, 820, 60, 540, 820, 680);
      if (isCandlelight) {
        halo.addColorStop(0, "rgba(223, 190, 123, 0.16)");
        halo.addColorStop(1, "rgba(223, 190, 123, 0)");
      } else {
        halo.addColorStop(0, "rgba(255, 252, 244, 0.85)");
        halo.addColorStop(1, "rgba(235, 216, 174, 0)");
      }
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, 1080, 1920);

      // 2. الإطار المعماري الذهبي المزدوج (قوس ملكي)
      const goldStroke = ctx.createLinearGradient(100, 100, 980, 1820);
      goldStroke.addColorStop(0, "#EBD498");
      goldStroke.addColorStop(0.5, "#C29648");
      goldStroke.addColorStop(1, "#E8CE8B");

      // إطار خارجي مستطيل ناعم
      ctx.strokeStyle = isCandlelight ? "rgba(223, 190, 123, 0.35)" : "rgba(194, 150, 72, 0.38)";
      ctx.lineWidth = 3;
      ctx.strokeRect(58, 58, 964, 1804);

      // القوس الذهبي الداخلي
      function drawArch(inset, lineWidth, alpha) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = goldStroke;
        ctx.lineWidth = lineWidth;
        const left = inset;
        const right = 1080 - inset;
        const bottom = 1920 - inset;
        const archTopY = inset + 340;
        ctx.beginPath();
        ctx.moveTo(left, bottom);
        ctx.lineTo(left, archTopY);
        ctx.bezierCurveTo(left, inset + 40, 1080 - inset, inset + 40, right, archTopY);
        ctx.lineTo(right, bottom);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
      drawArch(92, 4.5, 0.92);
      drawArch(114, 1.8, 0.55);

      // نجوم ذهبية ناعمة في الزوايا
      ctx.fillStyle = isCandlelight ? "rgba(244, 220, 159, 0.65)" : "rgba(194, 150, 72, 0.45)";
      const stars = [
        [170, 210, 4], [910, 210, 4], [210, 270, 2.5], [870, 270, 2.5],
        [165, 1690, 3.5], [915, 1690, 3.5], [540, 155, 5]
      ];
      stars.forEach(([sx, sy, sr]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      });

      const inkPrimary = isCandlelight ? "#FBF4E8" : "#2A1F1A";
      const inkSecondary = isCandlelight ? "#DCCBB8" : "#5B4A40";
      const goldText = isCandlelight ? "#F2D895" : "#9E7329";

      ctx.textAlign = "center";
      ctx.direction = "rtl";

      // 3. البسملة والآية الكريمة
      ctx.fillStyle = goldText;
      ctx.font = '700 42px "Amiri", Georgia, serif';
      ctx.fillText(cfg.couple.bismillah, 540, 370);

      ctx.fillStyle = inkSecondary;
      ctx.font = '400 30px "Amiri", Georgia, serif';
      ctx.fillText("﴿ وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا", 540, 445);
      ctx.fillText("لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ﴾", 540, 495);

      // 4. شارة اسم الضيف إن وُجد
      let nextY = 615;
      if (guestName) {
        ctx.save();
        ctx.fillStyle = isCandlelight ? "rgba(223, 190, 123, 0.14)" : "rgba(194, 150, 72, 0.14)";
        ctx.strokeStyle = goldStroke;
        ctx.lineWidth = 2;
        const pillW = 680;
        const pillH = 74;
        const pillX = 540 - pillW / 2;
        const pillY = 548;
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, 37);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = goldText;
        ctx.font = '700 32px "Tajawal", sans-serif';
        ctx.fillText(`دعوة خاصة إلى: ${guestName}`, 540, pillY + 48);
        ctx.restore();
        nextY = 695;
      }

      // 5. عبارة الدعوة (حسب النسخة: الأهل والكبار أو الأصدقاء) + أسماء العروسين بخط عربي ملكي ذهبي
      const activeVersionKey = window.WEDDING_ACTIVE_VERSION || "family";
      const activeVersion = cfg.invitationVersions && cfg.invitationVersions[activeVersionKey];
      const cardLines = (activeVersion && activeVersion.cardLines) || ["يسعدنا تشريفكم وحضوركم حفل زفاف"];

      ctx.fillStyle = inkSecondary;
      ctx.font = '500 28px "Tajawal", sans-serif';
      cardLines.forEach((line, idx) => {
        ctx.fillText(line, 540, nextY + idx * 42);
      });

      const namesBaseY = nextY + (cardLines.length > 1 ? 42 : 0);
      const nameGrad = ctx.createLinearGradient(240, namesBaseY + 60, 840, namesBaseY + 190);
      nameGrad.addColorStop(0, "#B08230");
      nameGrad.addColorStop(0.5, "#F2DB9D");
      nameGrad.addColorStop(1, "#A87B2A");
      ctx.fillStyle = isCandlelight ? "#F4DC9F" : nameGrad;
      ctx.font = '700 132px "Aref Ruqaa", "Amiri", serif';
      ctx.fillText(`${cfg.couple.groomName} & ${cfg.couple.brideName}`, 540, namesBaseY + 165);

      // فاصل زخرفي ذهبي مع قلب
      const divY = namesBaseY + 230;
      ctx.strokeStyle = goldStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(270, divY);
      ctx.lineTo(492, divY);
      ctx.moveTo(588, divY);
      ctx.lineTo(810, divY);
      ctx.stroke();
      ctx.fillStyle = goldText;
      ctx.font = '400 34px "Amiri", serif';
      ctx.fillText("♥", 540, divY + 11);

      // 6. بطاقة تفاصيل الموعد والقاعة
      const boxY = divY + 64;
      ctx.save();
      ctx.fillStyle = isCandlelight ? "rgba(38, 28, 23, 0.85)" : "rgba(255, 253, 249, 0.82)";
      ctx.strokeStyle = isCandlelight ? "rgba(223, 190, 123, 0.42)" : "rgba(194, 150, 72, 0.45)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(160, boxY, 760, 390, 28);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = goldText;
      ctx.font = '700 30px "Tajawal", sans-serif';
      ctx.fillText("موعد الفرح", 540, boxY + 68);

      ctx.fillStyle = inkPrimary;
      ctx.font = '700 44px "Amiri", Georgia, serif';
      ctx.fillText(`${cfg.event.displayDay} — ${cfg.event.displayDate}`, 540, boxY + 132);

      ctx.fillStyle = inkSecondary;
      ctx.font = '500 30px "Tajawal", sans-serif';
      ctx.fillText(cfg.event.displayTime, 540, boxY + 186);

      // خط فاصل رقيق داخل البطاقة
      ctx.strokeStyle = isCandlelight ? "rgba(223, 190, 123, 0.24)" : "rgba(194, 150, 72, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(280, boxY + 225);
      ctx.lineTo(800, boxY + 225);
      ctx.stroke();

      ctx.fillStyle = goldText;
      ctx.font = '700 40px "Amiri", Georgia, serif';
      ctx.fillText(cfg.venue.name, 540, boxY + 292);

      ctx.fillStyle = inkSecondary;
      ctx.font = '500 28px "Tajawal", sans-serif';
      ctx.fillText(cfg.venue.address, 540, boxY + 344);

      // 7. الدعاء الختامي
      ctx.fillStyle = goldText;
      ctx.font = '700 34px "Amiri", Georgia, serif';
      ctx.fillText(cfg.couple.closingDua, 540, 1690);

      ctx.fillStyle = inkSecondary;
      ctx.font = '600 24px "Cormorant Garamond", Georgia, serif';
      ctx.direction = "ltr";
      ctx.fillText("31 . 03 . 2027  •  PORT SAID", 540, 1748);

      return canvas.toDataURL("image/png");
    }

    async function openModal() {
      modal.classList.add("is-open");
      latestDataUrl = await renderVipCardDataUrl();
      if (latestDataUrl) {
        previewImg.src = latestDataUrl;
      }
    }

    function closeModal() {
      modal.classList.remove("is-open");
    }

    triggers.forEach((btn) => btn.addEventListener("click", openModal));
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
    });

    downloadBtn.addEventListener("click", async () => {
      if (!latestDataUrl) {
        latestDataUrl = await renderVipCardDataUrl();
      }
      if (!latestDataUrl) return;
      const link = document.createElement("a");
      link.href = latestDataUrl;
      link.download = guestName
        ? `omar-donia-invitation-${guestName.replace(/\s+/g, "-")}.png`
        : "omar-donia-invitation.png";
      link.click();
      if (typeof window.showToast === "function") {
        window.showToast("تم حفظ بطاقة الدعوة التذكارية بجودة عالية ✨");
      }
    });
  }

  window.WeddingMagic = {
    init(guestName) {
      initCandlelightMode();
      initScrollJourney();
      initGoldTilt();
      initStardustTrail();
      initLoveHearts();
      initVipCardGenerator(guestName);
    }
  };
})();
