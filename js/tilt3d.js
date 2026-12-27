/**
 * ============================================================================
 *  محرك الإمالة ثلاثية الأبعاد (3D Tilt) + انعكاس ضوء الشموع + خيط التمرير الذهبي
 * ============================================================================
 */

(function () {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. خيط التقدم الذهبي أعلى الشاشة + بارالاكس ناعم للورود */
  function initScrollDepth() {
    const progressBar = document.getElementById("scroll-gold-thread");
    const heroFloralTL = document.querySelector(".hero__floral--tl");
    const heroFloralBR = document.querySelector(".hero__floral--br");

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

      if (progressBar) {
        progressBar.style.transform = `scaleX(${pct / 100})`;
      }

      if (!prefersReducedMotion && scrollTop < window.innerHeight * 1.3) {
        if (heroFloralTL) {
          heroFloralTL.style.transform = `translate3d(0, ${scrollTop * 0.12}px, 0)`;
        }
        if (heroFloralBR) {
          heroFloralBR.style.transform = `rotate(180deg) translate3d(0, ${scrollTop * 0.1}px, 0)`;
        }
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* 2. تفاعل الظرف ثلاثي الأبعاد مع الماوس وإضاءة الشموع */
  function initEnvelope3D() {
    if (prefersReducedMotion) return;
    const splash = document.getElementById("splash-overlay");
    const envelope = document.querySelector(".envelope");
    if (!splash || !envelope) return;

    envelope.classList.add("is-idle");
    let idleTimer = null;

    splash.addEventListener("pointermove", (e) => {
      if (splash.classList.contains("is-opening") || splash.classList.contains("is-revealed")) return;
      envelope.classList.remove("is-idle");

      const nx = (e.clientX / window.innerWidth) * 2 - 1;  // -1 to 1
      const ny = (e.clientY / window.innerHeight) * 2 - 1; // -1 to 1

      const rx = (-ny * 10 + 3).toFixed(2);
      const ry = (nx * 12).toFixed(2);
      const lx = (50 + nx * 36).toFixed(1);
      const ly = (42 + ny * 32).toFixed(1);

      envelope.style.setProperty("--env-rx", `${rx}deg`);
      envelope.style.setProperty("--env-ry", `${ry}deg`);
      envelope.style.setProperty("--env-lx", `${lx}%`);
      envelope.style.setProperty("--env-ly", `${ly}%`);
      splash.style.setProperty("--stage-light-x", `${(50 + nx * 18).toFixed(1)}%`);
      splash.style.setProperty("--stage-light-y", `${(44 + ny * 14).toFixed(1)}%`);

      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (!splash.classList.contains("is-opening")) {
          envelope.classList.add("is-idle");
        }
      }, 2200);
    });

    // دعم مستشعر الميل على الهواتف الذكية (Gyroscope)
    if (window.DeviceOrientationEvent) {
      window.addEventListener("deviceorientation", (ev) => {
        if (splash.classList.contains("is-opening") || splash.classList.contains("is-revealed")) return;
        if (ev.beta === null || ev.gamma === null) return;
        envelope.classList.remove("is-idle");
        const rx = Math.max(-10, Math.min(12, (ev.beta - 42) * 0.28)).toFixed(2);
        const ry = Math.max(-12, Math.min(12, ev.gamma * 0.34)).toFixed(2);
        envelope.style.setProperty("--env-rx", `${rx}deg`);
        envelope.style.setProperty("--env-ry", `${ry}deg`);
      }, { passive: true });
    }
  }

  /* 3. بطاقات ثلاثية الأبعاد مع بريق ضوئي متحرك ([data-tilt]) */
  function initTiltCards() {
    if (prefersReducedMotion) return;
    const isTouch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;

    const elements = document.querySelectorAll("[data-tilt]");
    elements.forEach((el) => {
      const maxTilt = Number(el.getAttribute("data-tilt-max")) || 8;

      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;

        const rx = ((0.5 - py) * maxTilt * 2).toFixed(2);
        const ry = ((px - 0.5) * maxTilt * 2).toFixed(2);

        el.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        el.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
        el.classList.add("is-tilting");
      });

      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
        el.classList.remove("is-tilting");
      });
    });
  }

  /* 4. نبضة محبة وباقة ورد تفاعلية (Send Love Counter) */
  function initLovePulse() {
    const btn = document.getElementById("send-love-btn");
    const countEl = document.getElementById("love-pulse-count");
    if (!btn || !countEl) return;

    const STORAGE_KEY = "wedding_omar_donia_love_count_v1";
    let count = 128;
    try {
      const saved = parseInt(localStorage.getItem(STORAGE_KEY) || "", 10);
      if (!Number.isNaN(saved) && saved >= count) count = saved;
    } catch (_) {}

    countEl.textContent = count.toLocaleString("ar-EG");

    btn.addEventListener("click", (e) => {
      count += 1;
      countEl.textContent = count.toLocaleString("ar-EG");
      try {
        localStorage.setItem(STORAGE_KEY, String(count));
      } catch (_) {}

      btn.classList.remove("is-popping");
      void btn.offsetWidth;
      btn.classList.add("is-popping");

      const rect = btn.getBoundingClientRect();
      const ox = e.clientX || rect.left + rect.width / 2;
      const oy = e.clientY || rect.top + rect.height / 2;

      if (window.WeddingParticles) {
        window.WeddingParticles.burstCelebration(ox, oy, 48);
      }
      if (window.WeddingMusic) {
        window.WeddingMusic.playOpenChime();
      }
      window.showToast && window.showToast("وصلت نبضة محبتك إلى عمر ودنيا 🤍🌹");
    });
  }

  window.Wedding3D = {
    init() {
      initScrollDepth();
      initEnvelope3D();
      initTiltCards();
      initLovePulse();
    },
    refreshTilt: initTiltCards
  };
})();
