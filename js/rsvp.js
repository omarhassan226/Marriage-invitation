/**
 * ============================================================================
 *  دفتر التهاني والأمنيات المتصل بقاعدة البيانات (MongoDB Atlas via /api/wishes)
 *  + صانع رابط الدعوة الخاصة باسم كل ضيف (?guest=...)
 * ============================================================================
 */

(function () {
  const STORAGE_KEYS = {
    WISHES_FALLBACK: "wedding_luxury_wishes_v1",
    LIKED: "wedding_luxury_liked_v1"
  };

  const isLiveServer =
    (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    window.location.port === "5500";
  const API_ENDPOINT = isLiveServer ? "http://localhost:3000/api/wishes" : "/api/wishes";
  const isRemoteHttp = window.location.protocol === "http:" || window.location.protocol === "https:";

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function formatArabicDate(isoOrLabel) {
    if (!isoOrLabel) return "الآن";
    const d = new Date(isoOrLabel);
    if (Number.isNaN(d.getTime())) return String(isoOrLabel);

    const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diffSec < 60) return "الآن";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `منذ ${diffMin.toLocaleString("ar-EG")} دقيقة`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `منذ ${diffHr.toLocaleString("ar-EG")} ساعة`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7) return `منذ ${diffDay.toLocaleString("ar-EG")} أيام`;

    try {
      return d.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
    } catch (_) {
      return d.toLocaleDateString();
    }
  }

  function loadLikedIds() {
    try {
      return new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.LIKED) || "[]"));
    } catch (_) {
      return new Set();
    }
  }

  function saveLikedIds(set) {
    try {
      localStorage.setItem(STORAGE_KEYS.LIKED, JSON.stringify([...set]));
    } catch (_) {}
  }

  function loadLocalFallbackWishes() {
    const defaults = (window.WEDDING_CONFIG && window.WEDDING_CONFIG.initialWishes) || [];
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.WISHES_FALLBACK) || "null");
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch (_) {}
    return [...defaults];
  }

  function saveLocalFallbackWishes(wishes) {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHES_FALLBACK, JSON.stringify(wishes));
    } catch (_) {}
  }

  /* --------------------------------------------------------------------------
     1. دفتر التهاني والأمنيات (متصل بقاعدة البيانات الدائمة MongoDB)
     -------------------------------------------------------------------------- */
  function initWishes(guestNameFromUrl) {
    const listEl = document.getElementById("wishes-list");
    const form = document.getElementById("wish-form");
    const nameInput = document.getElementById("wish-name");
    const msgInput = document.getElementById("wish-message");
    const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
    const quickChips = document.querySelectorAll("[data-quick-dua]");

    if (!listEl || !form) return;

    if (guestNameFromUrl && nameInput && !nameInput.value) {
      nameInput.value = guestNameFromUrl;
    }

    let wishes = [];
    let usingDatabase = false;
    const likedSet = loadLikedIds();

    function renderLoading() {
      listEl.innerHTML = `
        <div class="wish-card wish-state-card">
          <p class="wish-card__text" style="margin-bottom: 0;">🌸 جارٍ تحميل دفتر تهاني العروسين...</p>
        </div>
      `;
    }

    function renderWishes() {
      if (!wishes.length) {
        listEl.innerHTML = `
          <div class="wish-card wish-state-card">
            <p class="wish-card__text" style="margin-bottom: 0;">
              كونوا أول من يكتب دعوة وتهنئة جميلة تبقى ذكرى دائمة لعمر ودنيا 🤍💐
            </p>
          </div>
        `;
        return;
      }

      listEl.innerHTML = wishes.map((w) => {
        const isLiked = likedSet.has(w.id);
        const dateLabel = formatArabicDate(w.createdAt || w.date);
        return `
          <article class="wish-card">
            <span class="wish-card__quote-mark" aria-hidden="true">❝</span>
            <p class="wish-card__text">${escapeHTML(w.message)}</p>
            <div class="wish-card__footer">
              <div>
                <span class="wish-card__author">${escapeHTML(w.name)}</span>
                <span class="wish-card__date">${escapeHTML(dateLabel)}</span>
              </div>
              <button type="button" class="wish-like-btn ${isLiked ? "is-liked" : ""}" data-like-id="${escapeHTML(w.id)}" aria-label="إعجاب بالتهنئة">
                <span>♥</span>
                <span>${Number(w.likes || 0).toLocaleString("ar-EG")}</span>
              </button>
            </div>
          </article>
        `;
      }).join("");

      listEl.querySelectorAll("[data-like-id]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-like-id");
          const item = wishes.find((x) => x.id === id);
          if (!item) return;

          const alreadyLiked = likedSet.has(id);
          const delta = alreadyLiked ? -1 : 1;

          // تحديث فوري سلس للواجهة
          if (alreadyLiked) {
            likedSet.delete(id);
            item.likes = Math.max(0, (item.likes || 1) - 1);
          } else {
            likedSet.add(id);
            item.likes = (item.likes || 0) + 1;
          }
          saveLikedIds(likedSet);
          renderWishes();

          if (usingDatabase) {
            try {
              const res = await fetch(API_ENDPOINT, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, delta })
              });
              const data = await res.json();
              if (res.ok && data.ok && data.wish) {
                item.likes = data.wish.likes;
                renderWishes();
              }
            } catch (err) {
              console.error("Failed to sync like:", err);
            }
          } else {
            saveLocalFallbackWishes(wishes);
          }
        });
      });
    }

    async function fetchWishesFromServer() {
      if (!isRemoteHttp) {
        usingDatabase = false;
        wishes = loadLocalFallbackWishes();
        renderWishes();
        return;
      }

      renderLoading();
      try {
        const res = await fetch(API_ENDPOINT, { cache: "no-store" });
        const data = await res.json();
        if (res.ok && data.ok && Array.isArray(data.wishes)) {
          usingDatabase = true;
          wishes = data.wishes;
          renderWishes();
          return;
        }
        throw new Error(data.error || "API returned non-OK");
      } catch (err) {
        console.error("Falling back to local wishes:", err);
        usingDatabase = false;
        wishes = loadLocalFallbackWishes();
        renderWishes();
      }
    }

    quickChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        if (!msgInput) return;
        msgInput.value = chip.getAttribute("data-quick-dua") || chip.textContent;
        msgInput.focus();
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = (nameInput.value || "").trim();
      const message = (msgInput.value || "").trim();

      if (name.length < 2 || message.length < 2) {
        window.showToast && window.showToast("اكتب اسمك وتهنئتك الجميلة للعروسين 🤍");
        return;
      }

      const originalBtnText = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "جارٍ حفظ التهنئة... 🌸";
      }

      try {
        if (isRemoteHttp) {
          const res = await fetch(API_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, message })
          });
          const data = await res.json();

          if (!res.ok || !data.ok || !data.wish) {
            throw new Error(data.error || "تعذّر حفظ التهنئة");
          }

          usingDatabase = true;
          wishes.unshift(data.wish);
          renderWishes();
          msgInput.value = "";

          if (window.WeddingParticles) {
            window.WeddingParticles.burstCelebration(window.innerWidth / 2, window.innerHeight * 0.55, 75);
          }
          window.showToast && window.showToast("تم حفظ تهنئتك للأبد في دفتر العروسين 💐🤍");
        } else {
          // وضع الملف المحلي بدون سيرفر
          const newWish = {
            id: "local-" + Date.now(),
            name,
            message,
            createdAt: new Date().toISOString(),
            likes: 0
          };
          wishes.unshift(newWish);
          saveLocalFallbackWishes(wishes);
          renderWishes();
          msgInput.value = "";

          if (window.WeddingParticles) {
            window.WeddingParticles.burstCelebration(window.innerWidth / 2, window.innerHeight * 0.55, 70);
          }
          window.showToast && window.showToast("أُضيفت تهنئتك بكل محبة 💐");
        }
      } catch (err) {
        console.error("Failed to submit wish:", err);
        window.showToast && window.showToast(err.message || "حدث خطأ مؤقت، يرجى المحاولة مرة أخرى");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });

    fetchWishesFromServer();
  }

  /* --------------------------------------------------------------------------
     2. صانع رابط الدعوة الخاصة باسم كل ضيف (?guest=...)
     -------------------------------------------------------------------------- */
  function initGuestLinkModal() {
    const modal = document.getElementById("guest-link-modal");
    const openBtns = document.querySelectorAll("[data-open-link-modal]");
    const closeBtn = document.getElementById("guest-link-close");
    const input = document.getElementById("custom-guest-input");
    const output = document.getElementById("generated-link-output");
    const copyBtn = document.getElementById("copy-custom-link-btn");
    const waShareBtn = document.getElementById("share-custom-link-wa");

    if (!modal || !input || !output) return;

    function updateGeneratedLink() {
      const guestName = input.value.trim();
      const baseUrl = window.location.origin === "null"
        ? window.location.href.split("?")[0]
        : `${window.location.origin}${window.location.pathname}`;
      const finalUrl = guestName
        ? `${baseUrl}?guest=${encodeURIComponent(guestName)}`
        : baseUrl;

      output.textContent = finalUrl;

      const couple = window.WEDDING_CONFIG.couple;
      const evt = window.WEDDING_CONFIG.event;
      const inviteMsg = guestName
        ? `دعوة خاصة إلى *${guestName}* 💌✨\nيسعدنا ويشرفنا دعوتكم لحضور حفل زفاف *${couple.groomName} و ${couple.brideName}* يوم ${evt.displayDay} ${evt.displayDate}.\nافتحوا الظرف من هنا:\n${finalUrl}`
        : `دعوة زفاف *${couple.groomName} و ${couple.brideName}* 💍✨\nيسعدنا حضوركم يوم ${evt.displayDay} ${evt.displayDate}.\nافتحوا الدعوة من هنا:\n${finalUrl}`;

      if (waShareBtn) {
        waShareBtn.href = `https://wa.me/?text=${encodeURIComponent(inviteMsg)}`;
      }
    }

    openBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        updateGeneratedLink();
        modal.classList.add("is-open");
        setTimeout(() => input.focus(), 120);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", () => modal.classList.remove("is-open"));
    }

    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("is-open");
    });

    input.addEventListener("input", updateGeneratedLink);

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const text = output.textContent;
        try {
          await navigator.clipboard.writeText(text);
          window.showToast && window.showToast("تم نسخ رابط الدعوة بنجاح! 📋✨");
        } catch (_) {
          const temp = document.createElement("textarea");
          temp.value = text;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
          window.showToast && window.showToast("تم نسخ الرابط بنجاح! 📋");
        }
      });
    }
  }

  window.WeddingInteractive = {
    initRSVP: function () {},
    initWishes,
    initGuestLinkModal
  };
})();
