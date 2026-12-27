/**
 * ============================================================================
 *  التحكم بشاشة الترحيب وفتح الظرف الملكي ثلاثي الأبعاد والختم الشمعي
 * ============================================================================
 */

(function () {
  let isOpening = false;

  function openEnvelope(event) {
    if (isOpening) return;
    isOpening = true;

    const splash = document.getElementById("splash-overlay");
    const sealBtn = document.getElementById("wax-seal-btn");
    if (!splash) return;

    // إحداثيات الختم لتفجير البريق الذهبي والورود منه مباشرة
    let originX = window.innerWidth / 2;
    let originY = window.innerHeight / 2;
    if (sealBtn) {
      const rect = sealBtn.getBoundingClientRect();
      originX = rect.left + rect.width / 2;
      originY = rect.top + rect.height / 2;
    } else if (event && event.clientX) {
      originX = event.clientX;
      originY = event.clientY;
    }

    // 1. صوت الرنين وتشغيل الموسيقى الهادئة تلقائياً
    if (window.WeddingMusic) {
      window.WeddingMusic.playOpenChime();
      const autoPlay = !(window.WEDDING_CONFIG && window.WEDDING_CONFIG.music && window.WEDDING_CONFIG.music.autoPlayOnOpen === false);
      if (autoPlay) {
        setTimeout(() => window.WeddingMusic.start(), 320);
      }
    }

    // 2. بريق ذهبي وورود عند كسر الختم الشمعي
    if (window.WeddingParticles) {
      window.WeddingParticles.burstCelebration(originX, originY, 68);
    }

    // 3. التسلسل السينمائي لفتح الظرف
    splash.classList.add("is-breaking");

    setTimeout(() => {
      splash.classList.add("is-opening");
    }, 340);

    setTimeout(() => {
      splash.classList.add("is-card-rising");
    }, 920);

    setTimeout(() => {
      splash.classList.add("is-revealed");
      document.body.classList.remove("is-locked");
      window.scrollTo({ top: 0, behavior: "instant" });

      if (window.WeddingParticles) {
        window.WeddingParticles.burstCelebration(window.innerWidth / 2, window.innerHeight * 0.35, 85);
      }

      // تفعيل حركات الكشف للعناصر المرئية في الهيرو
      document.dispatchEvent(new CustomEvent("wedding:envelope-opened"));
    }, 2050);
  }

  function replayEnvelope() {
    const splash = document.getElementById("splash-overlay");
    if (!splash) return;
    isOpening = false;
    splash.classList.remove("is-breaking", "is-opening", "is-card-rising", "is-revealed");
    document.body.classList.add("is-locked");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function initEnvelope() {
    const stage = document.getElementById("envelope-stage");
    const sealBtn = document.getElementById("wax-seal-btn");
    const replayBtns = document.querySelectorAll("[data-replay-envelope]");

    if (sealBtn) {
      sealBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openEnvelope(e);
      });
    }

    if (stage) {
      stage.addEventListener("click", openEnvelope);
      stage.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openEnvelope(e);
        }
      });
    }

    replayBtns.forEach((btn) => {
      btn.addEventListener("click", replayEnvelope);
    });
  }

  window.WeddingEnvelope = {
    initEnvelope,
    openEnvelope,
    replayEnvelope
  };
})();
