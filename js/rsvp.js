/**
 * ============================================================================
 *  دفتر التهاني المتصل بقاعدة البيانات (MongoDB Atlas)
 *  + التابة السرية الخاصة بالعريس لحذف وإدارة التهاني (مخفية تماماً عن العامة)
 *  + صانع رابط الدعوة الخاصة باسم كل ضيف (?guest=...)
 * ============================================================================
 */

(function () {
  const STORAGE_KEYS = {
    WISHES_FALLBACK: "wedding_luxury_wishes_v1",
    LIKED: "wedding_luxury_liked_v1",
    ADMIN_SESSION: "wedding_omar_admin_pass_v1"
  };

  const isLiveServer =
    (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    window.location.port === "5500";
  const API_BASE = isLiveServer ? "http://localhost:3000" : "";
  const API_WISHES = `${API_BASE}/api/wishes`;
  const API_ADMIN_AUTH = `${API_BASE}/api/admin-auth`;
  const isRemoteHttp = window.location.protocol === "http:" || window.location.protocol === "https:";

  let wishesState = [];
  let usingDatabase = false;
  let adminPassword = "";
  let renderMainWishesFn = null;
  let renderAdminListFn = null;
  let reloadWishesFn = null;

  try {
    adminPassword = sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION) || "";
  } catch (_) {}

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

  /* دالة حذف تهنئة واحدة (متاحة فقط عند تسجيل دخول العريس بكلمة المرور) */
  async function deleteWishById(id) {
    if (!adminPassword) {
      window.showToast && window.showToast("يرجى تسجيل الدخول في لوحة الإدارة أولاً");
      return false;
    }

    if (usingDatabase) {
      const res = await fetch(API_WISHES, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword
        },
        body: JSON.stringify({ id })
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        adminPassword = "";
        try { sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION); } catch (_) {}
        window.showToast && window.showToast("انتهت صلاحية الجلسة، أعد إدخال كلمة المرور");
        if (renderAdminListFn) renderAdminListFn();
        if (renderMainWishesFn) renderMainWishesFn();
        return false;
      }
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "تعذّر حذف التعليق");
      }
    }

    wishesState = wishesState.filter((w) => w.id !== id);
    if (!usingDatabase) saveLocalFallbackWishes(wishesState);
    if (renderMainWishesFn) renderMainWishesFn();
    if (renderAdminListFn) renderAdminListFn();
    window.showToast && window.showToast("تم حذف التعليق بنجاح من قاعدة البيانات");
    return true;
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

    const likedSet = loadLikedIds();

    function renderLoading() {
      listEl.innerHTML = `
        <div class="wish-card wish-state-card">
          <span class="material-symbols-rounded icon-gold" style="font-size: 28px; margin-bottom: 8px;" aria-hidden="true">hourglass_top</span>
          <p class="wish-card__text" style="margin-bottom: 0;">جارٍ تحميل دفتر تهاني العروسين...</p>
        </div>
      `;
    }

    function renderWishes() {
      if (!wishesState.length) {
        listEl.innerHTML = `
          <div class="wish-card wish-state-card">
            <span class="material-symbols-rounded icon-gold" style="font-size: 30px; margin-bottom: 8px;" aria-hidden="true">favorite</span>
            <p class="wish-card__text" style="margin-bottom: 0;">
              كونوا أول من يكتب دعوة وتهنئة جميلة تبقى ذكرى دائمة لعُمر ودنيا
            </p>
          </div>
        `;
        return;
      }

      const isAdminLoggedIn = Boolean(adminPassword);

      listEl.innerHTML = wishesState.map((w) => {
        const isLiked = likedSet.has(w.id);
        const dateLabel = formatArabicDate(w.createdAt || w.date);
        return `
          <article class="wish-card">
            <span class="wish-card__quote-mark" aria-hidden="true">❝</span>
            <p class="wish-card__text">${escapeHTML(w.message)}</p>
            <div class="wish-card__footer">
              <div class="wish-card__meta">
                <span class="wish-card__author">${escapeHTML(w.name)}</span>
                <span class="wish-card__date">${escapeHTML(dateLabel)}</span>
              </div>
              <div class="wish-card__controls">
                ${isAdminLoggedIn ? `
                  <button type="button" class="wish-admin-del-btn" data-inline-delete-id="${escapeHTML(w.id)}" title="حذف التعليق">
                    <span class="material-symbols-rounded icon-sm" aria-hidden="true">delete_outline</span>
                  </button>
                ` : ""}
                <button type="button" class="wish-like-btn ${isLiked ? "is-liked" : ""}" data-like-id="${escapeHTML(w.id)}" aria-label="إعجاب بالتهنئة">
                  <span class="material-symbols-rounded icon-sm ${isLiked ? "icon-filled" : ""}" aria-hidden="true">favorite</span>
                  <span>${Number(w.likes || 0).toLocaleString("ar-EG")}</span>
                </button>
              </div>
            </div>
          </article>
        `;
      }).join("");

      listEl.querySelectorAll("[data-like-id]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-like-id");
          const item = wishesState.find((x) => x.id === id);
          if (!item) return;

          const alreadyLiked = likedSet.has(id);
          const delta = alreadyLiked ? -1 : 1;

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
              const res = await fetch(API_WISHES, {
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
            saveLocalFallbackWishes(wishesState);
          }
        });
      });

      listEl.querySelectorAll("[data-inline-delete-id]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-inline-delete-id");
          if (!window.confirm("هل أنت متأكد من حذف هذا التعليق نهائياً؟")) return;
          try {
            await deleteWishById(id);
          } catch (err) {
            window.showToast && window.showToast(err.message || "تعذّر حذف التعليق");
          }
        });
      });
    }

    async function fetchWishesFromServer() {
      if (!isRemoteHttp) {
        usingDatabase = false;
        wishesState = loadLocalFallbackWishes();
        renderWishes();
        if (renderAdminListFn) renderAdminListFn();
        return;
      }

      renderLoading();
      try {
        const res = await fetch(API_WISHES, { cache: "no-store" });
        const data = await res.json();
        if (res.ok && data.ok && Array.isArray(data.wishes)) {
          usingDatabase = true;
          wishesState = data.wishes;
          renderWishes();
          if (renderAdminListFn) renderAdminListFn();
          return;
        }
        throw new Error(data.error || "API returned non-OK");
      } catch (err) {
        console.error("Falling back to local wishes:", err);
        usingDatabase = false;
        wishesState = loadLocalFallbackWishes();
        renderWishes();
        if (renderAdminListFn) renderAdminListFn();
      }
    }

    renderMainWishesFn = renderWishes;
    reloadWishesFn = fetchWishesFromServer;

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
        window.showToast && window.showToast("اكتب اسمك وتهنئتك الجميلة للعروسين");
        return;
      }

      const originalBtnHTML = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="material-symbols-rounded icon-sm" aria-hidden="true">hourglass_top</span> <span>جارٍ حفظ التهنئة...</span>`;
      }

      try {
        if (isRemoteHttp) {
          const res = await fetch(API_WISHES, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, message })
          });
          const data = await res.json();

          if (!res.ok || !data.ok || !data.wish) {
            throw new Error(data.error || "تعذّر حفظ التهنئة");
          }

          usingDatabase = true;
          wishesState.unshift(data.wish);
          renderWishes();
          if (renderAdminListFn) renderAdminListFn();
          msgInput.value = "";

          if (window.WeddingParticles) {
            window.WeddingParticles.burstCelebration(window.innerWidth / 2, window.innerHeight * 0.55, 75);
          }
          window.showToast && window.showToast("تم حفظ تهنئتك للأبد في دفتر العروسين");
        } else {
          const newWish = {
            id: "local-" + Date.now(),
            name,
            message,
            createdAt: new Date().toISOString(),
            likes: 0
          };
          wishesState.unshift(newWish);
          saveLocalFallbackWishes(wishesState);
          renderWishes();
          if (renderAdminListFn) renderAdminListFn();
          msgInput.value = "";

          if (window.WeddingParticles) {
            window.WeddingParticles.burstCelebration(window.innerWidth / 2, window.innerHeight * 0.55, 70);
          }
          window.showToast && window.showToast("أُضيفت تهنئتك بكل محبة");
        }
      } catch (err) {
        console.error("Failed to submit wish:", err);
        window.showToast && window.showToast(err.message || "حدث خطأ مؤقت، يرجى المحاولة مرة أخرى");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHTML;
        }
      }
    });

    fetchWishesFromServer();
    initAdminPanel();
  }

  /* --------------------------------------------------------------------------
     2. تابة الإدارة السرية الخاصة بالعريس فقط (لا تظهر أبداً للعامة!)
     طرق الفتح السرية:
       - فتح الرابط مع ?admin=1
       - أو الضغط ٥ مرات سريعة على اسم "عمر & دنيا" في أسفل الصفحة
     -------------------------------------------------------------------------- */
  function initAdminPanel() {
    const modal = document.getElementById("admin-panel-modal");
    const closeBtn = document.getElementById("admin-close-btn");
    const loginView = document.getElementById("admin-login-view");
    const manageView = document.getElementById("admin-manage-view");
    const loginForm = document.getElementById("admin-login-form");
    const passInput = document.getElementById("admin-password-input");
    const errorEl = document.getElementById("admin-login-error");
    const listEl = document.getElementById("admin-wishes-list");
    const countEl = document.getElementById("admin-wishes-count");
    const refreshBtn = document.getElementById("admin-refresh-btn");
    const logoutBtn = document.getElementById("admin-logout-btn");
    const footerSecretTrigger = document.getElementById("footer-monogram");

    if (!modal || !loginView || !manageView) return;

    function syncViews() {
      const authed = Boolean(adminPassword);
      loginView.hidden = authed;
      manageView.hidden = !authed;
      if (authed) renderAdminList();
    }

    function openAdminModal() {
      syncViews();
      modal.classList.add("is-open");
      if (!adminPassword && passInput) {
        setTimeout(() => passInput.focus(), 120);
      }
    }

    function closeAdminModal() {
      modal.classList.remove("is-open");
      if (errorEl) errorEl.hidden = true;
    }

    function renderAdminList() {
      if (!listEl) return;
      if (countEl) {
        countEl.textContent = `${wishesState.length.toLocaleString("ar-EG")} تعليق`;
      }
      if (!wishesState.length) {
        listEl.innerHTML = `<p class="admin-empty">لا توجد تعليقات حالياً في قاعدة البيانات.</p>`;
        return;
      }

      listEl.innerHTML = wishesState.map((w) => `
        <div class="admin-wish-row">
          <div class="admin-wish-row__body">
            <div class="admin-wish-row__head">
              <strong>${escapeHTML(w.name)}</strong>
              <span>${escapeHTML(formatArabicDate(w.createdAt || w.date))}</span>
            </div>
            <p>${escapeHTML(w.message)}</p>
          </div>
          <button type="button" class="admin-delete-btn" data-admin-del-id="${escapeHTML(w.id)}" aria-label="حذف التعليق">
            <span class="material-symbols-rounded icon-sm" aria-hidden="true">delete_outline</span>
            <span>حذف</span>
          </button>
        </div>
      `).join("");

      listEl.querySelectorAll("[data-admin-del-id]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-admin-del-id");
          if (!window.confirm("تأكيد حذف هذا التعليق نهائياً من قاعدة البيانات؟")) return;
          btn.disabled = true;
          try {
            await deleteWishById(id);
          } catch (err) {
            btn.disabled = false;
            window.showToast && window.showToast(err.message || "تعذّر حذف التعليق");
          }
        });
      });
    }

    renderAdminListFn = renderAdminList;

    // 1) التحقق من فتح الرابط السري ?admin=1
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("admin") === "1" || params.get("manage") === "1") {
        // إخفاء شاشة الظرف عند دخول العريس مباشرة للإدارة لتسهيل الاستخدام
        const splash = document.getElementById("splash-overlay");
        if (splash) splash.classList.add("is-revealed");
        document.body.classList.remove("is-locked");
        setTimeout(openAdminModal, 200);
      }
    } catch (_) {}

    // 2) طريقة سرية من الموبايل: ٥ نقرات سريعة على اسم "عمر & دنيا" في أسفل الصفحة
    if (footerSecretTrigger) {
      let tapCount = 0;
      let tapTimer = null;
      footerSecretTrigger.addEventListener("click", () => {
        tapCount += 1;
        clearTimeout(tapTimer);
        if (tapCount >= 5) {
          tapCount = 0;
          openAdminModal();
        } else {
          tapTimer = setTimeout(() => { tapCount = 0; }, 2200);
        }
      });
    }

    if (loginForm) {
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const candidate = (passInput.value || "").trim();
        if (!candidate) return;

        const btn = loginForm.querySelector('button[type="submit"]');
        if (btn) btn.disabled = true;
        if (errorEl) errorEl.hidden = true;

        try {
          const res = await fetch(API_ADMIN_AUTH, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password: candidate })
          });
          const data = await res.json().catch(() => ({}));

          if (!res.ok || !data.ok) {
            throw new Error(data.error || "كلمة المرور غير صحيحة");
          }

          adminPassword = candidate;
          try { sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, candidate); } catch (_) {}
          passInput.value = "";
          syncViews();
          if (renderMainWishesFn) renderMainWishesFn();
          window.showToast && window.showToast("أهلاً بك يا عُمر — تم تفعيل صلاحية إدارة التعليقات");
        } catch (err) {
          if (errorEl) {
            errorEl.textContent = err.message || "كلمة المرور غير صحيحة";
            errorEl.hidden = false;
          }
        } finally {
          if (btn) btn.disabled = false;
        }
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        if (reloadWishesFn) reloadWishesFn();
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        adminPassword = "";
        try { sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION); } catch (_) {}
        syncViews();
        if (renderMainWishesFn) renderMainWishesFn();
        closeAdminModal();
        window.showToast && window.showToast("تم تسجيل الخروج من لوحة الإدارة");
      });
    }

    if (closeBtn) closeBtn.addEventListener("click", closeAdminModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeAdminModal();
    });
  }

  /* --------------------------------------------------------------------------
     3. صانع رابط الدعوة الخاصة باسم كل ضيف (?guest=...)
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

    function getActiveVersion() {
      return window.WEDDING_ACTIVE_VERSION === "friends" ? "friends" : "family";
    }

    function updateGeneratedLink() {
      const guestName = input.value.trim();
      const version = getActiveVersion();
      const baseUrl = window.location.origin === "null"
        ? window.location.href.split("?")[0]
        : `${window.location.origin}${window.location.pathname}`;

      const params = new URLSearchParams();
      if (version === "friends") {
        params.set("v", "friends");
      }
      if (guestName) {
        params.set("guest", guestName);
      }

      const queryString = params.toString();
      const finalUrl = queryString ? `${baseUrl}?${queryString}` : baseUrl;

      output.textContent = finalUrl;

      const couple = window.WEDDING_CONFIG.couple;
      const evt = window.WEDDING_CONFIG.event;
      const venue = window.WEDDING_CONFIG.venue;
      const greetingLine = version === "friends"
        ? (guestName
            ? `أهلاً يا *${guestName}* 🤍\nمستنيينك تشاركنا فرحة عمرنا في حفل زفاف *${couple.groomName} و ${couple.brideName}* يوم ${evt.displayDay} ${evt.displayDate} في ${venue.name} - ${venue.city}.`
            : `بكل الحب والبهجة 🤍\nنتشرف بدعوتكم لمشاركتنا أجمل ليالي العمر في حفل زفاف *${couple.groomName} و ${couple.brideName}* يوم ${evt.displayDay} ${evt.displayDate} في ${venue.name} - ${venue.city}.`)
        : (guestName
            ? `دعوة خاصة إلى *${guestName}*\nيتشرف الأستاذ حسن محمد عنبر وحرمه، والأستاذ وليد محمد عجمي وحرمه بدعوتكم لحضور حفل زفاف نجليهما *${couple.groomName} و ${couple.brideName}* يوم ${evt.displayDay} ${evt.displayDate} في ${venue.name} - ${venue.city}.`
            : `دعوة زفاف *${couple.groomName} و ${couple.brideName}*\nيتشرف الأستاذ حسن محمد عنبر وحرمه، والأستاذ وليد محمد عجمي وحرمه بدعوتكم لحضور حفل زفاف نجليهما يوم ${evt.displayDay} ${evt.displayDate} في ${venue.name} - ${venue.city}.`);

      const inviteMsg = `${greetingLine}\nافتحوا الظرف لمشاهدة الدعوة من هنا:\n${finalUrl}`;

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
          window.showToast && window.showToast("تم نسخ رابط الدعوة بنجاح");
        } catch (_) {
          const temp = document.createElement("textarea");
          temp.value = text;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
          window.showToast && window.showToast("تم نسخ الرابط بنجاح");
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
