/**
 * ============================================================================
 *  الملف الرئيسي لتهيئة دعوة الزفاف الفاخرة
 *  العد التنازلي + بناء الأقسام من config.js + الألبوم (Lightbox) + التقويم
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

  /* أيقونات SVG أنيقة للخط الزمني وبرنامج الحفل */
  const ICONS = {
    sparkle: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 6.2L20.5 11l-6.3 1.8L12 19l-2.2-6.2L3.5 11l6.3-1.8L12 3z"/></svg>`,
    heart: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
    rings: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9.5" cy="13.5" r="5.5"/><circle cx="15" cy="13.5" r="5.5"/><path d="M15 8l1.6-2.8L15 3.5l-1.6 1.7L15 8z"/></svg>`,
    crown: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18l-2-10-4.5 4L12 6l-2.5 6L5 8l-2 10z"/></svg>`,
    welcome: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4m0 12v4M4.9 4.9l2.8 2.8m8.6 8.6l2.8 2.8M2 12h4m12 0h4M4.9 19.1l2.8-2.8m8.6-8.6l2.8-2.8"/><circle cx="12" cy="12" r="3.5"/></svg>`,
    contract: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
    zaffah: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    dinner: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17h18"/><path d="M5 17a7 7 0 0 1 14 0"/><path d="M12 10V7"/><circle cx="12" cy="6" r="1"/></svg>`,
    cake: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6z"/><path d="M7 12V9a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3"/><path d="M12 7V4"/></svg>`
  };

  function getGuestNameFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get("guest") || params.get("to") || "";
      return raw.trim().slice(0, 60);
    } catch (_) {
      return "";
    }
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el && typeof text === "string") el.textContent = text;
  }

  /* 1. ملء النصوص والبيانات الأساسية من config.js */
  function hydrateContent(guestName) {
    if (!cfg) return;
    const { couple, event, venue, heroImage } = cfg;
    const couplePair = `${couple.groomName} & ${couple.brideName}`;

    document.title = `دعوة زفاف ${couple.groomName} و ${couple.brideName} 💍`;

    // الظرف وشاشة الترحيب
    setText("splash-bismillah", couple.bismillah);
    setText("envelope-names", couplePair);
    setText("envelope-date", `${event.displayDay} — ${event.displayDate}`);
    setText("wax-seal-monogram", couple.monogramArabic);

    const splashGuestEl = document.getElementById("splash-guest-badge");
    const heroGuestEl = document.getElementById("hero-guest-pill");

    if (guestName) {
      if (splashGuestEl) {
        splashGuestEl.innerHTML = `إلى ضيفنا العزيز: <strong>${escapeText(guestName)}</strong>`;
      }
      if (heroGuestEl) {
        heroGuestEl.innerHTML = `✨ دعوة خاصة إلى: <strong>${escapeText(guestName)}</strong>`;
      }
    } else {
      if (splashGuestEl) {
        splashGuestEl.innerHTML = `دعوة خاصة لحضور <strong>حفل زفافنا</strong>`;
      }
      if (heroGuestEl) {
        heroGuestEl.innerHTML = `🤍 أهلاً بكم في <strong>ليلة العمر</strong>`;
      }
    }

    // شريط التنقل والهيرو
    setText("nav-brand", couplePair);
    setText("hero-bismillah", couple.bismillah);
    setText("hero-verse", couple.quranVerse);
    setText("hero-surah", couple.quranSurah);
    setText("hero-invite-sub", couple.invitationSubtitle);
    setText("hero-names", couplePair);
    setText("hero-quote", couple.heroQuote);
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
    setText("venue-dress-code", venue.dressCode);
    setText("venue-parking", venue.parkingNote);
    setText("venue-extra-note", venue.extraNote);

    const mapLink = document.getElementById("venue-map-link");
    if (mapLink) mapLink.href = venue.googleMapsUrl;

    const mapIframe = document.getElementById("venue-map-iframe");
    if (mapIframe && venue.googleMapsEmbedUrl) {
      mapIframe.src = venue.googleMapsEmbedUrl;
    }

    // التذييل
    setText("footer-monogram", couplePair);
    setText("footer-dua", couple.closingDua);
    setText("footer-copy", `صُنعت بكل حب بمناسبة زفاف ${couple.groomName} و ${couple.brideName} — ${event.displayDate}`);

    // بناء الخط الزمني (حكايتنا)
    const timelineEl = document.getElementById("story-timeline");
    if (timelineEl && Array.isArray(cfg.story)) {
      timelineEl.innerHTML = cfg.story.map((item, idx) => `
        <div class="timeline-item reveal ${idx % 2 === 0 ? "reveal--right" : "reveal--left"}">
          <div class="timeline-node" aria-hidden="true">${ICONS[item.icon] || ICONS.heart}</div>
          <div class="timeline-card" data-tilt data-tilt-max="6">
            <span class="timeline-card__date">${escapeText(item.date)}</span>
            <h3 class="timeline-card__title">${escapeText(item.title)}</h3>
            <p class="timeline-card__text">${escapeText(item.text)}</p>
          </div>
        </div>
      `).join("");
    }

    // بناء برنامج الحفل
    const scheduleEl = document.getElementById("schedule-grid");
    if (scheduleEl && Array.isArray(cfg.schedule)) {
      scheduleEl.innerHTML = cfg.schedule.map((item, idx) => `
        <article class="schedule-card reveal reveal-delay-${(idx % 4) + 1}" data-tilt data-tilt-max="7">
          <div class="schedule-card__icon" aria-hidden="true">${ICONS[item.icon] || ICONS.sparkle}</div>
          <span class="schedule-card__time">${escapeText(item.time)}</span>
          <h3 class="schedule-card__title">${escapeText(item.title)}</h3>
          <p class="schedule-card__desc">${escapeText(item.description)}</p>
        </article>
      `).join("");
    }

    // بناء ألبوم الصور بإطارات متحفية ثلاثية الأبعاد
    const galleryEl = document.getElementById("gallery-grid");
    if (galleryEl && Array.isArray(cfg.gallery)) {
      galleryEl.innerHTML = cfg.gallery.map((photo, idx) => `
        <figure class="gallery-item reveal reveal--scale reveal-delay-${(idx % 2) + 1}" data-gallery-index="${idx}" data-tilt data-tilt-max="6" tabindex="0" role="button" aria-label="عرض الصورة: ${escapeText(photo.caption)}">
          <div class="gallery-item__inner">
            <img src="${escapeText(photo.src)}" alt="${escapeText(photo.caption)}" loading="lazy" />
            <figcaption class="gallery-item__overlay">
              <span class="gallery-item__sub">${escapeText(photo.subtitle || "")}</span>
              <span class="gallery-item__caption">${escapeText(photo.caption)}</span>
            </figcaption>
          </div>
        </figure>
      `).join("");
    }
  }

  function escapeText(str) {
    const d = document.createElement("div");
    d.textContent = str || "";
    return d.innerHTML;
  }

  /* 2. العد التنازلي الحي لليلة العمر */
  function initCountdown() {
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
          liveMsg.textContent = "اليوم هو ليلة العمر! أهلاً بكم في حفل زفافنا 💍✨";
        }
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      dEl.textContent = pad(days);
      hEl.textContent = pad(hours);
      mEl.textContent = pad(minutes);

      const newSec = pad(seconds);
      if (sEl.textContent !== newSec) {
        sEl.textContent = newSec;
        sEl.classList.remove("is-ticking");
        void sEl.offsetWidth;
        sEl.classList.add("is-ticking");
      }
    }

    tick();
    setInterval(tick, 1000);
  }

  /* 3. إضافة الحدث إلى تقويم جوجل + تنزيل ملف .ics للآيفون والأندرويد */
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
        link.download = "wedding-invitation.ics";
        link.click();
        URL.revokeObjectURL(link.href);
        window.showToast("تم تنزيل موعد الزفاف للتقويم 📅✨");
      });
    }
  }

  /* 4. عارض الصور المكبر (Lightbox) */
  function initLightbox() {
    const lightbox = document.getElementById("lightbox");
    const imgEl = document.getElementById("lightbox-img");
    const capEl = document.getElementById("lightbox-caption");
    const closeBtn = document.getElementById("lightbox-close");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");
    const photos = cfg.gallery || [];

    if (!lightbox || !imgEl || photos.length === 0) return;

    let currentIdx = 0;

    function showPhoto(index) {
      currentIdx = (index + photos.length) % photos.length;
      imgEl.src = photos[currentIdx].src;
      imgEl.alt = photos[currentIdx].caption;
      if (capEl) capEl.textContent = photos[currentIdx].caption;
      lightbox.classList.add("is-open");
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
    }

    document.querySelectorAll("[data-gallery-index]").forEach((el) => {
      const idx = Number(el.getAttribute("data-gallery-index"));
      el.addEventListener("click", () => showPhoto(idx));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          showPhoto(idx);
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", () => showPhoto(currentIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => showPhoto(currentIdx + 1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPhoto(currentIdx + 1);
      if (e.key === "ArrowRight") showPhoto(currentIdx - 1);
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
          musicStatus.textContent = playing ? "الموسيقى تعمل" : "تشغيل الموسيقى";
        }
      });
    }

    // إظهار شريط التنقل عند التمرير
    const navbar = document.getElementById("navbar");
    if (navbar) {
      const handleScroll = () => {
        navbar.classList.toggle("is-visible", window.scrollY > 180);
      };
      window.addEventListener("scroll", handleScroll, { passive: true });
      handleScroll();
    }

    // كشف العناصر بنعومة عند التمرير
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });

      revealEls.forEach((el) => observer.observe(el));

      // تأكد من ظهور عناصر الهيرو فور فتح الظرف
      document.addEventListener("wedding:envelope-opened", () => {
        document.querySelectorAll(".hero .reveal").forEach((el) => el.classList.add("is-visible"));
      });
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* نقطة البداية */
  document.addEventListener("DOMContentLoaded", () => {
    const guestName = getGuestNameFromUrl();
    hydrateContent(guestName);
    initCountdown();
    initCalendarButtons();
    initLightbox();
    initUIControls();

    if (window.WeddingEnvelope) window.WeddingEnvelope.initEnvelope();
    if (window.WeddingParticles) window.WeddingParticles.initAmbientPetals();
    if (window.Wedding3D) window.Wedding3D.init();
    if (window.WeddingInteractive) {
      window.WeddingInteractive.initRSVP(guestName);
      window.WeddingInteractive.initWishes(guestName);
      window.WeddingInteractive.initGuestLinkModal();
    }
  });
})();
