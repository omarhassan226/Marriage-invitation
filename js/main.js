/**
 * ============================================================================
 *  الملف الرئيسي لتهيئة دعوة زفاف عمر ودنيا
 *  أيقونات Google Fonts Material Symbols + العد التنازلي + الألبوم + التقويم
 * ============================================================================
 */

(function () {
  const cfg = window.WEDDING_CONFIG;

  /* إشعار التوست العام */
  let toastTimeout = null;
  window.showToast = function (message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-shown");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove("is-shown"), 3200);
  };

  function renderIcon(name, extraClass = "") {
    return `<span class="material-symbols-rounded ${extraClass}" aria-hidden="true">${escapeText(name)}</span>`;
  }

  function getGuestNameFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get("guest") || params.get("to") || "";
      return raw.trim().slice(0, 60);
    } catch (_) {
      return "";
    }
  }

  function getInvitationVersionFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = (params.get("v") || params.get("mode") || params.get("type") || "").trim().toLowerCase();
      if (raw === "friends" || raw === "friend" || raw === "youth" || raw === "shabab") {
        return "friends";
      }
      return "family";
    } catch (_) {
      return "family";
    }
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el && typeof text === "string") el.textContent = text;
  }

  function escapeText(str) {
    const d = document.createElement("div");
    d.textContent = str || "";
    return d.innerHTML;
  }

  /* 1. ملء النصوص والبيانات الأساسية من config.js */
  function hydrateContent(guestName) {
    if (!cfg) return;
    const { couple, event, venue, heroImage } = cfg;
    const couplePair = `${couple.groomName} & ${couple.brideName}`;

    document.title = `دعوة زفاف ${couple.groomName} و ${couple.brideName}`;

    // الظرف وشاشة الترحيب
    setText("splash-bismillah", couple.bismillah);
    setText("envelope-names", couplePair);
    setText("envelope-date", `${event.displayDay} — ${event.displayDate}`);
    setText("flap-names", couplePair);
    setText("flap-date", event.numericDate || "31.03.2027");
    setText("wax-seal-monogram", couple.monogramArabic);

    const splashGuestEl = document.getElementById("splash-guest-badge");
    const heroGuestEl = document.getElementById("hero-guest-pill");

    if (guestName) {
      if (splashGuestEl) {
        splashGuestEl.innerHTML = `${renderIcon("auto_awesome", "icon-sm")} <span>إلى ضيفنا العزيز: <strong>${escapeText(guestName)}</strong></span>`;
      }
      if (heroGuestEl) {
        heroGuestEl.hidden = false;
        heroGuestEl.innerHTML = `${renderIcon("auto_awesome", "icon-sm")} <span>دعوة خاصة إلى: <strong>${escapeText(guestName)}</strong></span>`;
      }
    } else {
      if (splashGuestEl) {
        splashGuestEl.innerHTML = `<span>بكل الحب والسعادة، ندعوكم لتشاركونا <strong>فرحتنا</strong></span>`;
      }
      if (heroGuestEl) {
        heroGuestEl.hidden = true;
      }
    }

    // شريط التنقل والهيرو (حسب النسخة: الأهل والكبار أو الأصدقاء)
    const activeVersionKey = getInvitationVersionFromUrl();
    window.WEDDING_ACTIVE_VERSION = activeVersionKey;
    const activeVersion = (cfg.invitationVersions && cfg.invitationVersions[activeVersionKey]) || null;

    setText("nav-brand", couplePair);
    setText("hero-bismillah", couple.bismillah);
    setText("hero-verse", couple.quranVerse);
    setText("hero-surah", couple.quranSurah);

    const heroInviteEl = document.getElementById("hero-invite-sub");
    if (heroInviteEl && activeVersion) {
      if (activeVersionKey === "friends") {
        heroInviteEl.classList.add("hero__invite-card--friends");
        heroInviteEl.innerHTML = `
          <span class="hero__invite-kicker">${escapeText(activeVersion.intro || "بكل الحب والبهجة")}</span>
          <strong class="hero__invite-headline">${escapeText(activeVersion.headline || activeVersion.subtitle)}</strong>
        `;
      } else {
        heroInviteEl.classList.remove("hero__invite-card--friends");
        heroInviteEl.innerHTML = `
          <span class="hero__invite-kicker">${escapeText(activeVersion.intro || "يتشرف كلٌّ من")}</span>
          <div class="hero__invite-hosts">
            <strong class="hero__invite-host">${escapeText(activeVersion.groomHost || "")}</strong>
            <span class="hero__invite-amp" aria-hidden="true">✦ و ✦</span>
            <strong class="hero__invite-host">${escapeText(activeVersion.brideHost || "")}</strong>
          </div>
          <span class="hero__invite-outro">${escapeText(activeVersion.outro || "بدعوتكم لحضور حفل زفاف نجليهما")}</span>
        `;
      }
    }

    setText("hero-names", couplePair);
    setText("hero-quote", (activeVersion && activeVersion.quote) || couple.heroQuote);
    setText("hero-day", event.displayDay);
    setText("hero-date", event.displayDate);
    setText("hero-time", event.displayTime);
    setText("hero-monogram", couple.monogramArabic);

    const heroImgEl = document.getElementById("hero-arch-img");
    if (heroImgEl && heroImage) {
      heroImgEl.src = heroImage.src;
      heroImgEl.alt = heroImage.alt || couplePair;
    }

    // القاعة والموقع
    setText("venue-name", venue.name);
    setText("venue-city", venue.city);
    setText("venue-address", venue.address);
    setText("venue-date-time", `${event.displayDay} ${event.displayDate} (${event.displayHijri}) — ${event.displayTime}`);

    const mapLink = document.getElementById("venue-map-link");
    if (mapLink) mapLink.href = venue.googleMapsUrl;

    const mapIframe = document.getElementById("venue-map-iframe");
    if (mapIframe && venue.googleMapsEmbedUrl) {
      mapIframe.src = venue.googleMapsEmbedUrl;
    }

    // التذييل
    setText("footer-monogram", couplePair);
    setText("footer-dua", couple.closingDua);
    setText("footer-copy", `صُنعت بكل محبة بمناسبة زفاف ${couple.groomName} و ${couple.brideName} — ${event.displayDate}`);

    // بناء الخط الزمني (حكايتنا) بأيقونات Google Material Symbols
    const timelineEl = document.getElementById("story-timeline");
    if (timelineEl && Array.isArray(cfg.story)) {
      timelineEl.innerHTML = cfg.story.map((item, idx) => `
        <div class="timeline-item reveal ${idx % 2 === 0 ? "reveal--right" : "reveal--left"}">
          <div class="timeline-node" aria-hidden="true">${renderIcon(item.icon || "favorite")}</div>
          <div class="timeline-card">
            <span class="timeline-card__date">${escapeText(item.date)}</span>
            <h3 class="timeline-card__title">${escapeText(item.title)}</h3>
            <p class="timeline-card__text">${escapeText(item.text)}</p>
          </div>
        </div>
      `).join("");
    }

    // بناء برنامج الحفل (أيقونة Google Material Symbols + عنوان فقط)
    const scheduleEl = document.getElementById("schedule-grid");
    if (scheduleEl && Array.isArray(cfg.schedule)) {
      scheduleEl.innerHTML = cfg.schedule.map((item, idx) => `
        <article class="schedule-card reveal reveal-delay-${(idx % 4) + 1}">
          <div class="schedule-card__icon" aria-hidden="true">${renderIcon(item.icon || "auto_awesome", "icon-lg")}</div>
          <h3 class="schedule-card__title">${escapeText(item.title)}</h3>
        </article>
      `).join("");
    }

    // بناء ألبوم الصور
    const galleryEl = document.getElementById("gallery-grid");
    if (galleryEl && Array.isArray(cfg.gallery)) {
      galleryEl.innerHTML = cfg.gallery.map((photo, idx) => `
        <figure class="gallery-item reveal reveal--scale reveal-delay-${(idx % 2) + 1}" data-gallery-index="${idx}" tabindex="0" role="button" aria-label="عرض الصورة: ${escapeText(photo.caption)}">
          <img src="${escapeText(photo.src)}" alt="${escapeText(photo.caption)}" loading="lazy" />
          <figcaption class="gallery-item__overlay">
            <span class="gallery-item__sub">${escapeText(photo.subtitle || "")}</span>
            <span class="gallery-item__caption">${escapeText(photo.caption)}</span>
          </figcaption>
        </figure>
      `).join("");
    }
  }

  /* دمج الإعدادات المحفوظة من الداشبورد (MongoDB) فوق القيم الافتراضية */
  function mergeWeddingConfig(target, incoming) {
    if (!incoming || typeof incoming !== "object") return;
    ["couple", "event", "venue", "music", "heroImage"].forEach((key) => {
      if (incoming[key] && typeof incoming[key] === "object") {
        target[key] = { ...(target[key] || {}), ...incoming[key] };
      }
    });
    if (incoming.invitationVersions && typeof incoming.invitationVersions === "object") {
      target.invitationVersions = target.invitationVersions || {};
      if (incoming.invitationVersions.family) {
        target.invitationVersions.family = {
          ...(target.invitationVersions.family || {}),
          ...incoming.invitationVersions.family
        };
      }
      if (incoming.invitationVersions.friends) {
        target.invitationVersions.friends = {
          ...(target.invitationVersions.friends || {}),
          ...incoming.invitationVersions.friends
        };
      }
    }
    if (Array.isArray(incoming.story) && incoming.story.length > 0) target.story = incoming.story;
    if (Array.isArray(incoming.schedule) && incoming.schedule.length > 0) target.schedule = incoming.schedule;
    if (Array.isArray(incoming.gallery) && incoming.gallery.length > 0) target.gallery = incoming.gallery;
  }

  async function loadRemoteSettings() {
    if (window.location.protocol === "file:") return false;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch("/api/settings", { cache: "no-store", signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) return false;
      const data = await res.json();
      if (data && data.ok && data.settings) {
        mergeWeddingConfig(cfg, data.settings);
        return true;
      }
    } catch (_) {
      // في حالة عدم توفر السيرفر يتم الاعتماد على config.js الافتراضي
    }
    return false;
  }

  /* 2. العد التنازلي الحي */
  let countdownIntervalId = null;
  function initCountdown() {
    if (countdownIntervalId) clearInterval(countdownIntervalId);
    const targetMs = new Date(cfg.event.isoDate).getTime();
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-minutes");
    const sEl = document.getElementById("cd-seconds");
    const liveMsg = document.getElementById("countdown-live-msg");

    if (!dEl || Number.isNaN(targetMs)) return;

    const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

    function tick() {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        dEl.textContent = "00";
        hEl.textContent = "00";
        mEl.textContent = "00";
        sEl.textContent = "00";
        if (liveMsg) {
          liveMsg.hidden = false;
          liveMsg.textContent = `اليوم هو حفل زفافنا! أهلاً بكم في ${cfg.venue.name}`;
        }
        return;
      }
      if (liveMsg) liveMsg.hidden = true;

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      dEl.textContent = pad(days);
      hEl.textContent = pad(hours);
      mEl.textContent = pad(minutes);
      sEl.textContent = pad(seconds);
    }

    tick();
    countdownIntervalId = setInterval(tick, 1000);
  }

  /* 3. إضافة الحدث إلى تقويم جوجل + تنزيل ملف .ics */
  function initCalendarButtons() {
    const googleBtn = document.getElementById("add-google-cal");
    const icsBtn = document.getElementById("download-ics");

    const formatCalDate = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const startUtc = formatCalDate(cfg.event.isoDate);
    const endUtc = formatCalDate(cfg.event.isoEndDate || cfg.event.isoDate);
    const title = cfg.event.calendarTitle;
    const desc = cfg.event.calendarDescription;
    const loc = `${cfg.venue.name} - ${cfg.venue.address}`;

    if (googleBtn) {
      const url = new URL("https://calendar.google.com/calendar/render");
      url.searchParams.set("action", "TEMPLATE");
      url.searchParams.set("text", title);
      url.searchParams.set("dates", `${startUtc}/${endUtc}`);
      url.searchParams.set("details", desc);
      url.searchParams.set("location", loc);
      googleBtn.href = url.toString();
    }

    if (icsBtn) {
      icsBtn.addEventListener("click", () => {
        const icsContent = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//Luxury Wedding Invitation//AR",
          "BEGIN:VEVENT",
          `DTSTART:${startUtc}`,
          `DTEND:${endUtc}`,
          `SUMMARY:${title}`,
          `DESCRIPTION:${desc}`,
          `LOCATION:${loc}`,
          "END:VEVENT",
          "END:VCALENDAR"
        ].join("\r\n");

        const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "omar-donia-wedding.ics";
        link.click();
        URL.revokeObjectURL(link.href);
        window.showToast("تم حفظ موعد الزفاف في التقويم بنجاح");
      });
    }
  }

  /* 4. عارض الصور المكبر (Lightbox) مع دعم السحب باللمس على الموبايل */
  let lightboxBound = false;
  let currentLightboxIdx = 0;
  function initLightbox() {
    const lightbox = document.getElementById("lightbox");
    const imgEl = document.getElementById("lightbox-img");
    const capEl = document.getElementById("lightbox-caption");
    const closeBtn = document.getElementById("lightbox-close");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");

    if (!lightbox || !imgEl) return;

    function getPhotos() {
      return (cfg && Array.isArray(cfg.gallery)) ? cfg.gallery : [];
    }

    function showPhoto(index) {
      const photos = getPhotos();
      if (photos.length === 0) return;
      currentLightboxIdx = (index + photos.length) % photos.length;
      imgEl.src = photos[currentLightboxIdx].src;
      imgEl.alt = photos[currentLightboxIdx].caption;
      if (capEl) capEl.textContent = photos[currentLightboxIdx].caption;
      lightbox.classList.add("is-open");
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
    }

    document.querySelectorAll("[data-gallery-index]").forEach((el) => {
      const idx = Number(el.getAttribute("data-gallery-index"));
      el.onclick = () => showPhoto(idx);
      el.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          showPhoto(idx);
        }
      };
    });

    if (lightboxBound) return;
    lightboxBound = true;

    let touchStartX = 0;
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", () => showPhoto(currentLightboxIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => showPhoto(currentLightboxIdx + 1));

    lightbox.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    lightbox.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) {
        showPhoto(dx > 0 ? currentLightboxIdx - 1 : currentLightboxIdx + 1);
      }
    }, { passive: true });

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPhoto(currentLightboxIdx + 1);
      if (e.key === "ArrowRight") showPhoto(currentLightboxIdx - 1);
    });
  }

  /* 5. زر التحكم بالموسيقى وشريط التنقل وكشف التمرير */
  function initUIControls() {
    const musicBtn = document.getElementById("music-toggle-btn");
    const musicStatus = document.getElementById("music-status-text");

    if (musicBtn && window.WeddingMusic) {
      musicBtn.addEventListener("click", () => window.WeddingMusic.toggle());
      window.WeddingMusic.onChange((playing) => {
        musicBtn.classList.toggle("is-playing", playing);
        musicBtn.setAttribute("aria-pressed", String(playing));
        if (musicStatus) {
          musicStatus.textContent = playing ? "إيقاف الموسيقى" : "تشغيل الموسيقى";
        }
      });
    }

    const navbar = document.getElementById("navbar");
    if (navbar) {
      const handleScroll = () => {
        navbar.classList.toggle("is-visible", window.scrollY > 140);
      };
      window.addEventListener("scroll", handleScroll, { passive: true });
      handleScroll();
    }

    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });

      revealEls.forEach((el) => observer.observe(el));

      document.addEventListener("wedding:envelope-opened", () => {
        document.querySelectorAll(".hero .reveal").forEach((el) => el.classList.add("is-visible"));
      });
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* نقطة البداية */
  document.addEventListener("DOMContentLoaded", async () => {
    const guestName = getGuestNameFromUrl();
    hydrateContent(guestName);
    initCountdown();
    initCalendarButtons();
    initLightbox();
    initUIControls();

    if (window.WeddingEnvelope) window.WeddingEnvelope.initEnvelope();
    if (window.WeddingParticles) window.WeddingParticles.initAmbientPetals();
    if (window.WeddingInteractive) {
      window.WeddingInteractive.initWishes(guestName);
      window.WeddingInteractive.initGuestLinkModal();
    }
    if (window.WeddingMagic) {
      window.WeddingMagic.init(guestName);
    }

    // جلب أي تعديلات محفوظة من الداشبورد (MongoDB) وتطبيقها فوراً
    const updated = await loadRemoteSettings();
    if (updated) {
      hydrateContent(guestName);
      initCountdown();
      initCalendarButtons();
      initLightbox();
      document.querySelectorAll("#story-timeline .reveal, #schedule-grid .reveal, #gallery-grid .reveal")
        .forEach((el) => el.classList.add("is-visible"));
    }
  });
})();
