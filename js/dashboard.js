/**
 * ============================================================================
 *  لوحة تحكم العريس المتكاملة (Groom Full Dashboard)
 *  تعديل مباشر لكل تفاصيل الدعوة وحفظها في MongoDB Atlas + إدارة الروابط والتهاني
 * ============================================================================
 */

(function () {
  const SESSION_KEY = "wedding_admin_password";
  let adminPassword = "";
  let state = null;
  let allWishes = [];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj || {}));
  }

  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str || "";
    return d.innerHTML;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("dash-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-shown"), 3200);
  }

  /* --------------------------------------------------------------------------
     مودال تأكيد الحذف أو إعادة التعيين (بديل احترافي عن window.confirm)
     -------------------------------------------------------------------------- */
  let confirmResolve = null;
  function openConfirmModal({ title, message, confirmText = "تأكيد الحذف" }) {
    const modal = document.getElementById("dash-confirm-modal");
    const titleEl = document.getElementById("dash-confirm-title");
    const msgEl = document.getElementById("dash-confirm-message");
    const okTextEl = document.getElementById("dash-confirm-ok-text");
    if (!modal) return Promise.resolve(false);

    if (titleEl) titleEl.textContent = title || "تأكيد الإجراء";
    if (msgEl) msgEl.textContent = message || "هل أنت متأكد؟";
    if (okTextEl) okTextEl.textContent = confirmText;

    modal.classList.add("is-open");
    return new Promise((resolve) => {
      confirmResolve = resolve;
    });
  }

  function closeConfirmModal(result) {
    const modal = document.getElementById("dash-confirm-modal");
    if (modal) modal.classList.remove("is-open");
    if (typeof confirmResolve === "function") {
      const fn = confirmResolve;
      confirmResolve = null;
      fn(Boolean(result));
    }
  }

  /* --------------------------------------------------------------------------
     مودال إضافة عنصر جديد (محطة حكاية / فقرة برنامج / صورة ألبوم)
     -------------------------------------------------------------------------- */
  let currentAddType = null;
  function openAddModal(type) {
    const modal = document.getElementById("dash-add-modal");
    const titleEl = document.getElementById("dash-add-title");
    const fieldsEl = document.getElementById("dash-add-fields");
    if (!modal || !fieldsEl) return;

    currentAddType = type;

    if (type === "story") {
      if (titleEl) titleEl.textContent = "إضافة محطة جديدة في حكايتنا";
      fieldsEl.innerHTML = `
        <div class="grid-2">
          <div class="field">
            <label for="add-story-date">التاريخ / الفترة</label>
            <input id="add-story-date" type="text" class="input" placeholder="مثال: شتاء ٢٠٢٦" required />
          </div>
          <div class="field">
            <label for="add-story-title">عنوان المحطة</label>
            <input id="add-story-title" type="text" class="input" placeholder="مثال: كتب الكتاب" required />
          </div>
        </div>
        <div class="field">
          <label for="add-story-text">الوصف</label>
          <textarea id="add-story-text" rows="3" class="input" placeholder="اكتب تفاصيل هذه الذكرى الجميلة..." required></textarea>
        </div>
        <div class="field">
          <label for="add-story-icon">الأيقونة (Material Symbol)</label>
          <input id="add-story-icon" type="text" class="input input--ltr" value="favorite" />
          <div class="quick-chips" style="margin-top: 6px;">
            <button type="button" class="chip-btn" data-pick-icon="favorite">♥ favorite</button>
            <button type="button" class="chip-btn" data-pick-icon="auto_awesome">✦ auto_awesome</button>
            <button type="button" class="chip-btn" data-pick-icon="diamond">◆ diamond</button>
            <button type="button" class="chip-btn" data-pick-icon="celebration">🎉 celebration</button>
          </div>
        </div>
      `;
    } else if (type === "schedule") {
      if (titleEl) titleEl.textContent = "إضافة فقرة جديدة لبرنامج الحفل";
      fieldsEl.innerHTML = `
        <div class="field">
          <label for="add-sched-title">اسم الفقرة</label>
          <input id="add-sched-title" type="text" class="input" placeholder="مثال: الرقصة الأولى للعروسين" required />
        </div>
        <div class="field">
          <label for="add-sched-icon">الأيقونة (Material Symbol)</label>
          <input id="add-sched-icon" type="text" class="input input--ltr" value="auto_awesome" />
          <div class="quick-chips" style="margin-top: 6px;">
            <button type="button" class="chip-btn" data-pick-icon="music_note">music_note</button>
            <button type="button" class="chip-btn" data-pick-icon="restaurant">restaurant</button>
            <button type="button" class="chip-btn" data-pick-icon="cake">cake</button>
            <button type="button" class="chip-btn" data-pick-icon="photo_camera">photo_camera</button>
            <button type="button" class="chip-btn" data-pick-icon="celebration">celebration</button>
          </div>
        </div>
      `;
    } else if (type === "gallery") {
      if (titleEl) titleEl.textContent = "إضافة صورة جديدة للألبوم";
      fieldsEl.innerHTML = `
        <img id="add-gal-preview" class="modal-preview-img" src="assets/images/couple-hero.svg" alt="معاينة الصورة" />
        <div class="field">
          <label for="add-gal-src">مسار أو رابط الصورة</label>
          <input id="add-gal-src" type="text" class="input input--ltr" value="assets/images/couple-hero.svg" required />
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="add-gal-subtitle">العنوان الصغير</label>
            <input id="add-gal-subtitle" type="text" class="input" placeholder="مثال: جلسة التصوير" />
          </div>
          <div class="field">
            <label for="add-gal-caption">التعليق أسفل الصورة</label>
            <input id="add-gal-caption" type="text" class="input" placeholder="مثال: لحظة لا تُنسى" required />
          </div>
        </div>
      `;

      const srcInput = document.getElementById("add-gal-src");
      const preview = document.getElementById("add-gal-preview");
      srcInput?.addEventListener("input", () => {
        if (preview && srcInput.value.trim()) preview.src = srcInput.value.trim();
      });
    }

    fieldsEl.querySelectorAll("[data-pick-icon]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-pick-icon");
        const target = fieldsEl.querySelector("#add-story-icon, #add-sched-icon");
        if (target) target.value = val;
      });
    });

    modal.classList.add("is-open");
    const firstInput = fieldsEl.querySelector("input, textarea");
    if (firstInput) setTimeout(() => firstInput.focus(), 100);
  }

  function closeAddModal() {
    const modal = document.getElementById("dash-add-modal");
    if (modal) modal.classList.remove("is-open");
    currentAddType = null;
  }

  function setVal(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value == null ? "" : String(value);
  }

  function getVal(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function isoToDatetimeLocal(iso) {
    if (!iso) return "";
    const m = String(iso).match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/);
    return m ? m[1] : "";
  }

  function datetimeLocalToIso(localVal, fallbackIso) {
    if (!localVal) return fallbackIso || "2027-03-31T19:00:00+02:00";
    return `${localVal}:00+02:00`;
  }

  function mergeConfig(base, incoming) {
    const out = clone(base);
    if (!incoming || typeof incoming !== "object") return out;
    ["couple", "event", "venue", "music", "heroImage"].forEach((k) => {
      if (incoming[k] && typeof incoming[k] === "object") {
        out[k] = { ...(out[k] || {}), ...incoming[k] };
      }
    });
    if (incoming.invitationVersions && typeof incoming.invitationVersions === "object") {
      out.invitationVersions = out.invitationVersions || {};
      if (incoming.invitationVersions.family) {
        out.invitationVersions.family = {
          ...(out.invitationVersions.family || {}),
          ...incoming.invitationVersions.family
        };
      }
      if (incoming.invitationVersions.friends) {
        out.invitationVersions.friends = {
          ...(out.invitationVersions.friends || {}),
          ...incoming.invitationVersions.friends
        };
      }
    }
    if (Array.isArray(incoming.story) && incoming.story.length) out.story = clone(incoming.story);
    if (Array.isArray(incoming.schedule) && incoming.schedule.length) out.schedule = clone(incoming.schedule);
    if (Array.isArray(incoming.gallery) && incoming.gallery.length) out.gallery = clone(incoming.gallery);
    return out;
  }

  /* --------------------------------------------------------------------------
     1. المصادقة وتسجيل الدخول
     -------------------------------------------------------------------------- */
  async function verifyPassword(pw) {
    const res = await fetch("/api/admin-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      throw new Error(data.error || "كلمة المرور غير صحيحة");
    }
    return true;
  }

  function showDashboard() {
    document.getElementById("dash-login-screen").hidden = true;
    document.getElementById("dash-app").hidden = false;
    loadInitialData();
  }

  function showLogin() {
    document.getElementById("dash-login-screen").hidden = false;
    document.getElementById("dash-app").hidden = true;
  }

  /* --------------------------------------------------------------------------
     2. تحميل الإعدادات والتهاني من MongoDB
     -------------------------------------------------------------------------- */
  async function loadInitialData() {
    const statusEl = document.getElementById("dash-sync-status");
    if (statusEl) statusEl.textContent = "جاري جلب البيانات من قاعدة البيانات...";

    const defaults = window.WEDDING_CONFIG || {};
    state = clone(defaults);

    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.ok && data.settings) {
        state = mergeConfig(defaults, data.settings);
        if (statusEl) {
          const dt = data.updatedAt ? new Date(data.updatedAt).toLocaleString("ar-EG") : "";
          statusEl.textContent = dt ? `متصل بقاعدة البيانات • آخر حفظ: ${dt}` : "متصل بقاعدة البيانات";
        }
      } else if (statusEl) {
        statusEl.textContent = "متصل بقاعدة البيانات • يعمل بالإعدادات الافتراضية";
      }
    } catch (_) {
      if (statusEl) statusEl.textContent = "تعذّر الاتصال بالسيرفر — يرجى تشغيل npm start";
    }

    populateFormFromState();
    updateLinkBuilder();
    loadWishes();
  }

  /* --------------------------------------------------------------------------
     3. تعبئة الحقول من الحالة (State -> UI)
     -------------------------------------------------------------------------- */
  function populateFormFromState() {
    const c = state.couple || {};
    const v = state.invitationVersions || {};
    const fam = v.family || {};
    const fr = v.friends || {};
    const e = state.event || {};
    const ven = state.venue || {};
    const m = state.music || {};
    const h = state.heroImage || {};

    // العروسان
    setVal("f-groomName", c.groomName);
    setVal("f-brideName", c.brideName);
    setVal("f-monogramArabic", c.monogramArabic);
    setVal("f-bismillah", c.bismillah);
    setVal("f-quranVerse", c.quranVerse);
    setVal("f-quranSurah", c.quranSurah);
    setVal("f-closingDua", c.closingDua);

    // نسختا الدعوة
    setVal("f-fam-intro", fam.intro);
    setVal("f-fam-groomHost", fam.groomHost);
    setVal("f-fam-brideHost", fam.brideHost);
    setVal("f-fam-outro", fam.outro);
    setVal("f-fam-quote", fam.quote);

    setVal("f-fr-intro", fr.intro);
    setVal("f-fr-headline", fr.headline);
    setVal("f-fr-quote", fr.quote);

    // الموعد والقاعة
    setVal("f-isoDate", isoToDatetimeLocal(e.isoDate));
    setVal("f-displayDay", e.displayDay);
    setVal("f-displayDate", e.displayDate);
    setVal("f-numericDate", e.numericDate);
    setVal("f-displayHijri", e.displayHijri);
    setVal("f-displayTime", e.displayTime);
    setVal("f-calendarTitle", e.calendarTitle);

    setVal("f-venueName", ven.name);
    setVal("f-venueCity", ven.city);
    setVal("f-venueAddress", ven.address);
    setVal("f-venueMapsUrl", ven.googleMapsUrl);
    setVal("f-venueEmbedUrl", ven.googleMapsEmbedUrl);

    // الوسائط والموسيقى
    setVal("f-heroSrc", h.src);
    setVal("f-heroAlt", h.alt);
    setVal("f-musicPath", m.customAudioPath);
    setVal("f-musicTitle", m.trackTitle);
    const volPct = Math.round((typeof m.volume === "number" ? m.volume : 0.6) * 100);
    setVal("f-musicVolume", volPct);
    const volLabel = document.getElementById("f-musicVolume-val");
    if (volLabel) volLabel.textContent = `${volPct}%`;
    const autoEl = document.getElementById("f-musicAutoplay");
    if (autoEl) autoEl.checked = m.autoPlayOnOpen !== false;

    renderStoryEditor();
    renderScheduleEditor();
    renderGalleryEditor();
  }

  /* --------------------------------------------------------------------------
     4. محررات القوائم الديناميكية (حكايتنا / البرنامج / الألبوم)
     -------------------------------------------------------------------------- */
  function renderStoryEditor() {
    const container = document.getElementById("story-editor-list");
    if (!container) return;
    const list = state.story || [];

    container.innerHTML = list.map((item, idx) => `
      <div class="repeater-item" data-story-idx="${idx}">
        <div class="repeater-item__top">
          <span class="repeater-item__num">محطة #${idx + 1}</span>
          <div class="repeater-item__btns">
            <button type="button" class="icon-btn" data-move-story="${idx}:-1" title="لأعلى">
              <span class="material-symbols-rounded">arrow_upward</span>
            </button>
            <button type="button" class="icon-btn" data-move-story="${idx}:1" title="لأسفل">
              <span class="material-symbols-rounded">arrow_downward</span>
            </button>
            <button type="button" class="icon-btn icon-btn--danger" data-del-story="${idx}" title="حذف">
              <span class="material-symbols-rounded">delete</span>
            </button>
          </div>
        </div>
        <div class="grid-2">
          <div class="field">
            <label>التاريخ / الفترة</label>
            <input type="text" class="input" data-story-field="date" value="${escapeHtml(item.date)}" />
          </div>
          <div class="field">
            <label>عنوان المحطة</label>
            <input type="text" class="input" data-story-field="title" value="${escapeHtml(item.title)}" />
          </div>
        </div>
        <div class="grid-2">
          <div class="field">
            <label>الوصف</label>
            <textarea rows="2" class="input" data-story-field="text">${escapeHtml(item.text)}</textarea>
          </div>
          <div class="field">
            <label>أيقونة Material Symbol (مثل: favorite, diamond, celebration)</label>
            <input type="text" class="input input--ltr" data-story-field="icon" value="${escapeHtml(item.icon || "favorite")}" />
          </div>
        </div>
      </div>
    `).join("");

    container.querySelectorAll("[data-story-idx]").forEach((row) => {
      const idx = Number(row.getAttribute("data-story-idx"));
      row.querySelectorAll("[data-story-field]").forEach((input) => {
        const field = input.getAttribute("data-story-field");
        input.addEventListener("input", () => {
          state.story[idx][field] = input.value;
        });
      });
    });

    container.querySelectorAll("[data-del-story]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const idx = Number(btn.getAttribute("data-del-story"));
        const title = (state.story[idx] && state.story[idx].title) || `محطة #${idx + 1}`;
        const ok = await openConfirmModal({
          title: "حذف محطة من حكايتنا",
          message: `هل تريد حذف «${title}» من قائمة حكايتنا؟`,
          confirmText: "حذف المحطة"
        });
        if (!ok) return;
        state.story.splice(idx, 1);
        renderStoryEditor();
        showToast("تم حذف المحطة — لا تنسَ الضغط على حفظ التغييرات");
      });
    });

    container.querySelectorAll("[data-move-story]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [i, dir] = btn.getAttribute("data-move-story").split(":").map(Number);
        const j = i + dir;
        if (j < 0 || j >= state.story.length) return;
        [state.story[i], state.story[j]] = [state.story[j], state.story[i]];
        renderStoryEditor();
      });
    });
  }

  function renderScheduleEditor() {
    const container = document.getElementById("schedule-editor-list");
    if (!container) return;
    const list = state.schedule || [];

    container.innerHTML = list.map((item, idx) => `
      <div class="repeater-item" data-sched-idx="${idx}">
        <div class="repeater-item__top">
          <span class="repeater-item__num">فقرة #${idx + 1}</span>
          <div class="repeater-item__btns">
            <button type="button" class="icon-btn" data-move-sched="${idx}:-1" title="لأعلى">
              <span class="material-symbols-rounded">arrow_upward</span>
            </button>
            <button type="button" class="icon-btn" data-move-sched="${idx}:1" title="لأسفل">
              <span class="material-symbols-rounded">arrow_downward</span>
            </button>
            <button type="button" class="icon-btn icon-btn--danger" data-del-sched="${idx}" title="حذف">
              <span class="material-symbols-rounded">delete</span>
            </button>
          </div>
        </div>
        <div class="grid-2">
          <div class="field">
            <label>اسم الفقرة</label>
            <input type="text" class="input" data-sched-field="title" value="${escapeHtml(item.title)}" />
          </div>
          <div class="field">
            <label>أيقونة Material Symbol (مثل: music_note, cake, restaurant)</label>
            <input type="text" class="input input--ltr" data-sched-field="icon" value="${escapeHtml(item.icon || "auto_awesome")}" />
          </div>
        </div>
      </div>
    `).join("");

    container.querySelectorAll("[data-sched-idx]").forEach((row) => {
      const idx = Number(row.getAttribute("data-sched-idx"));
      row.querySelectorAll("[data-sched-field]").forEach((input) => {
        const field = input.getAttribute("data-sched-field");
        input.addEventListener("input", () => {
          state.schedule[idx][field] = input.value;
        });
      });
    });

    container.querySelectorAll("[data-del-sched]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const idx = Number(btn.getAttribute("data-del-sched"));
        const title = (state.schedule[idx] && state.schedule[idx].title) || `فقرة #${idx + 1}`;
        const ok = await openConfirmModal({
          title: "حذف فقرة من برنامج الحفل",
          message: `هل تريد حذف فقرة «${title}»؟`,
          confirmText: "حذف الفقرة"
        });
        if (!ok) return;
        state.schedule.splice(idx, 1);
        renderScheduleEditor();
        showToast("تم حذف الفقرة — لا تنسَ الضغط على حفظ التغييرات");
      });
    });

    container.querySelectorAll("[data-move-sched]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [i, dir] = btn.getAttribute("data-move-sched").split(":").map(Number);
        const j = i + dir;
        if (j < 0 || j >= state.schedule.length) return;
        [state.schedule[i], state.schedule[j]] = [state.schedule[j], state.schedule[i]];
        renderScheduleEditor();
      });
    });
  }

  function renderGalleryEditor() {
    const container = document.getElementById("gallery-editor-list");
    if (!container) return;
    const list = state.gallery || [];

    container.innerHTML = list.map((item, idx) => `
      <div class="repeater-item" data-gal-idx="${idx}">
        <div class="repeater-item__top">
          <span class="repeater-item__num">صورة #${idx + 1}</span>
          <div class="repeater-item__btns">
            <button type="button" class="icon-btn" data-move-gal="${idx}:-1" title="لأعلى">
              <span class="material-symbols-rounded">arrow_upward</span>
            </button>
            <button type="button" class="icon-btn" data-move-gal="${idx}:1" title="لأسفل">
              <span class="material-symbols-rounded">arrow_downward</span>
            </button>
            <button type="button" class="icon-btn icon-btn--danger" data-del-gal="${idx}" title="حذف">
              <span class="material-symbols-rounded">delete</span>
            </button>
          </div>
        </div>
        <div class="gallery-thumb-row">
          <img class="gallery-thumb" src="${escapeHtml(item.src)}" alt="" />
          <div>
            <div class="field">
              <label>مسار أو رابط الصورة</label>
              <input type="text" class="input input--ltr" data-gal-field="src" value="${escapeHtml(item.src)}" />
            </div>
            <div class="grid-2">
              <div class="field">
                <label>العنوان الصغير</label>
                <input type="text" class="input" data-gal-field="subtitle" value="${escapeHtml(item.subtitle || "")}" />
              </div>
              <div class="field">
                <label>التعليق أسفل الصورة</label>
                <input type="text" class="input" data-gal-field="caption" value="${escapeHtml(item.caption || "")}" />
              </div>
            </div>
          </div>
        </div>
      </div>
    `).join("");

    container.querySelectorAll("[data-gal-idx]").forEach((row) => {
      const idx = Number(row.getAttribute("data-gal-idx"));
      const thumb = row.querySelector(".gallery-thumb");
      row.querySelectorAll("[data-gal-field]").forEach((input) => {
        const field = input.getAttribute("data-gal-field");
        input.addEventListener("input", () => {
          state.gallery[idx][field] = input.value;
          if (field === "src" && thumb) thumb.src = input.value;
        });
      });
    });

    container.querySelectorAll("[data-del-gal]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const idx = Number(btn.getAttribute("data-del-gal"));
        const caption = (state.gallery[idx] && (state.gallery[idx].subtitle || state.gallery[idx].caption)) || `صورة #${idx + 1}`;
        const ok = await openConfirmModal({
          title: "حذف صورة من الألبوم",
          message: `هل تريد حذف «${caption}» من ألبوم الصور؟`,
          confirmText: "حذف الصورة"
        });
        if (!ok) return;
        state.gallery.splice(idx, 1);
        renderGalleryEditor();
        showToast("تم حذف الصورة — لا تنسَ الضغط على حفظ التغييرات");
      });
    });

    container.querySelectorAll("[data-move-gal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [i, dir] = btn.getAttribute("data-move-gal").split(":").map(Number);
        const j = i + dir;
        if (j < 0 || j >= state.gallery.length) return;
        [state.gallery[i], state.gallery[j]] = [state.gallery[j], state.gallery[i]];
        renderGalleryEditor();
      });
    });
  }

  /* --------------------------------------------------------------------------
     5. جمع البيانات من الواجهة وحفظها في MongoDB
     -------------------------------------------------------------------------- */
  function collectStateFromForm() {
    const groomHost = getVal("f-fam-groomHost");
    const brideHost = getVal("f-fam-brideHost");
    const famIntro = getVal("f-fam-intro");
    const famOutro = getVal("f-fam-outro");
    const frIntro = getVal("f-fr-intro");
    const frHeadline = getVal("f-fr-headline");

    const updated = {
      couple: {
        groomName: getVal("f-groomName"),
        brideName: getVal("f-brideName"),
        monogramArabic: getVal("f-monogramArabic"),
        monogramLatin: (state.couple && state.couple.monogramLatin) || "O & D",
        bismillah: getVal("f-bismillah"),
        quranVerse: getVal("f-quranVerse"),
        quranSurah: getVal("f-quranSurah"),
        invitationSubtitle: `${famIntro} ${groomHost}، و${brideHost} ${famOutro}`.trim(),
        closingDua: getVal("f-closingDua"),
        heroQuote: getVal("f-fam-quote")
      },
      invitationVersions: {
        family: {
          label: "نسخة الأهل والكبار",
          intro: famIntro,
          groomHost,
          brideHost,
          outro: famOutro,
          subtitle: `${famIntro} ${groomHost}، و${brideHost} ${famOutro}`.trim(),
          quote: getVal("f-fam-quote"),
          cardLines: [
            `${famIntro} ${groomHost}`.trim(),
            `و${brideHost} ${famOutro}`.trim()
          ]
        },
        friends: {
          label: "نسخة الأصدقاء والشباب",
          intro: frIntro,
          headline: frHeadline,
          subtitle: `${frIntro}، ${frHeadline}`.trim(),
          quote: getVal("f-fr-quote"),
          cardLines: [frIntro, frHeadline].filter(Boolean)
        }
      },
      event: {
        isoDate: datetimeLocalToIso(getVal("f-isoDate"), state.event && state.event.isoDate),
        isoEndDate: (state.event && state.event.isoEndDate) || "2027-04-01T00:30:00+02:00",
        displayDay: getVal("f-displayDay"),
        displayDate: getVal("f-displayDate"),
        numericDate: getVal("f-numericDate"),
        displayHijri: getVal("f-displayHijri"),
        displayTime: getVal("f-displayTime"),
        calendarTitle: getVal("f-calendarTitle"),
        calendarDescription: (state.event && state.event.calendarDescription) || ""
      },
      venue: {
        name: getVal("f-venueName"),
        city: getVal("f-venueCity"),
        address: getVal("f-venueAddress"),
        googleMapsUrl: getVal("f-venueMapsUrl"),
        googleMapsEmbedUrl: getVal("f-venueEmbedUrl")
      },
      music: {
        customAudioPath: getVal("f-musicPath"),
        trackTitle: getVal("f-musicTitle"),
        volume: Number(getVal("f-musicVolume") || 60) / 100,
        autoPlayOnOpen: Boolean(document.getElementById("f-musicAutoplay")?.checked)
      },
      heroImage: {
        src: getVal("f-heroSrc"),
        alt: getVal("f-heroAlt")
      },
      story: state.story || [],
      schedule: state.schedule || [],
      gallery: state.gallery || []
    };

    state = updated;
    return updated;
  }

  async function saveSettings() {
    const btns = [
      document.getElementById("dash-save-top-btn"),
      document.getElementById("dash-save-bottom-btn")
    ].filter(Boolean);

    btns.forEach((b) => (b.disabled = true));
    try {
      const payload = collectStateFromForm();
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword
        },
        body: JSON.stringify({ settings: payload })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "تعذّر حفظ الإعدادات");
      }

      const statusEl = document.getElementById("dash-sync-status");
      if (statusEl) {
        statusEl.textContent = `تم الحفظ بنجاح • ${new Date().toLocaleTimeString("ar-EG")}`;
      }
      updateLinkBuilder();
      showToast("تم حفظ ونشر جميع التغييرات على الموقع بنجاح! ✨");
    } catch (err) {
      showToast(err.message || "حدث خطأ أثناء الحفظ");
    } finally {
      btns.forEach((b) => (b.disabled = false));
    }
  }

  async function resetSettings() {
    const ok = await openConfirmModal({
      title: "استعادة الإعدادات الافتراضية",
      message: "سيتم حذف جميع التعديلات المخصصة والعودة للإعدادات الأصلية. هل تريد المتابعة؟",
      confirmText: "نعم، استعادة الافتراضي"
    });
    if (!ok) return;
    try {
      const res = await fetch("/api/settings", {
        method: "DELETE",
        headers: { "x-admin-password": adminPassword }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "تعذّر إعادة التعيين");
      state = clone(window.WEDDING_CONFIG || {});
      populateFormFromState();
      updateLinkBuilder();
      showToast("تمت استعادة الإعدادات الافتراضية بنجاح");
    } catch (err) {
      showToast(err.message || "تعذّر إعادة التعيين");
    }
  }

  /* --------------------------------------------------------------------------
     6. صانع روابط الدعوة الحصري للعريس (الأهل والكبار / الأصدقاء)
     -------------------------------------------------------------------------- */
  function updateLinkBuilder() {
    const urlEl = document.getElementById("dash-generated-url");
    const waEl = document.getElementById("dash-wa-share-btn");
    const guestInput = document.getElementById("dash-guest-name");
    const checkedRadio = document.querySelector('input[name="dash-link-version"]:checked');
    if (!urlEl || !guestInput) return;

    const version = checkedRadio ? checkedRadio.value : "family";
    const guestName = guestInput.value.trim();

    const base = `${window.location.origin}/`;
    const params = new URLSearchParams();
    if (version === "friends") params.set("v", "friends");
    if (guestName) params.set("guest", guestName);

    const qs = params.toString();
    const finalUrl = qs ? `${base}?${qs}` : base;
    urlEl.textContent = finalUrl;

    const c = (state && state.couple) || window.WEDDING_CONFIG.couple;
    const e = (state && state.event) || window.WEDDING_CONFIG.event;
    const v = (state && state.venue) || window.WEDDING_CONFIG.venue;
    const fam = (state && state.invitationVersions && state.invitationVersions.family) || {};

    const hostLine = fam.groomHost && fam.brideHost
      ? `يتشرف ${fam.groomHost}، و${fam.brideHost} بدعوتكم لحضور حفل زفاف نجليهما`
      : "يسعدنا ويشرفنا دعوتكم لحضور حفل زفاف";

    const msg = version === "friends"
      ? (guestName
          ? `أهلاً يا *${guestName}* 🤍\nمستنيينك تشاركنا فرحة عمرنا في حفل زفاف *${c.groomName} و ${c.brideName}* يوم ${e.displayDay} ${e.displayDate} في ${v.name} - ${v.city}.\nافتح الظرف من هنا:\n${finalUrl}`
          : `بكل الحب والبهجة 🤍\nنتشرف بدعوتكم لمشاركتنا أجمل ليالي العمر في حفل زفاف *${c.groomName} و ${c.brideName}* يوم ${e.displayDay} ${e.displayDate} في ${v.name} - ${v.city}.\nافتحوا الظرف من هنا:\n${finalUrl}`)
      : (guestName
          ? `دعوة خاصة إلى *${guestName}*\n${hostLine} *${c.groomName} و ${c.brideName}* يوم ${e.displayDay} ${e.displayDate} في ${v.name} - ${v.city}.\nافتحوا الظرف من هنا:\n${finalUrl}`
          : `دعوة زفاف *${c.groomName} و ${c.brideName}*\n${hostLine} يوم ${e.displayDay} ${e.displayDate} في ${v.name} - ${v.city}.\nافتحوا الظرف من هنا:\n${finalUrl}`);

    if (waEl) {
      waEl.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    }
  }

  /* --------------------------------------------------------------------------
     7. إدارة التهاني (جلب / بحث / حذف)
     -------------------------------------------------------------------------- */
  async function loadWishes() {
    const listEl = document.getElementById("dash-wishes-list");
    const countEl = document.getElementById("dash-wishes-count");
    if (!listEl) return;

    listEl.innerHTML = `<p style="color:#BFA995;text-align:center;padding:18px;">جاري تحميل التهاني...</p>`;
    try {
      const res = await fetch("/api/wishes", { cache: "no-store" });
      const data = await res.json();
      allWishes = (res.ok && data.ok && Array.isArray(data.wishes)) ? data.wishes : [];
      if (countEl) countEl.textContent = String(allWishes.length);
      renderWishesList();
    } catch (_) {
      listEl.innerHTML = `<p style="color:#FF9EAA;text-align:center;padding:18px;">تعذّر تحميل التهاني حالياً</p>`;
    }
  }

  function renderWishesList() {
    const listEl = document.getElementById("dash-wishes-list");
    const searchVal = (document.getElementById("dash-wishes-search")?.value || "").trim().toLowerCase();
    if (!listEl) return;

    const filtered = searchVal
      ? allWishes.filter((w) =>
          (w.name || "").toLowerCase().includes(searchVal) ||
          (w.message || "").toLowerCase().includes(searchVal)
        )
      : allWishes;

    if (filtered.length === 0) {
      listEl.innerHTML = `<p style="color:#BFA995;text-align:center;padding:18px;">لا توجد تهاني مطابقة حالياً</p>`;
      return;
    }

    listEl.innerHTML = filtered.map((w) => `
      <div class="wish-admin-card">
        <div>
          <div class="wish-admin-card__name">${escapeHtml(w.name)}</div>
          <div class="wish-admin-card__msg">${escapeHtml(w.message)}</div>
          <div class="wish-admin-card__meta">♥ ${w.likes || 0} إعجاب • ${w.createdAt ? new Date(w.createdAt).toLocaleString("ar-EG") : ""}</div>
        </div>
        <button type="button" class="icon-btn icon-btn--danger" data-del-wish="${escapeHtml(w.id)}" title="حذف التهنئة">
          <span class="material-symbols-rounded">delete</span>
        </button>
      </div>
    `).join("");

    listEl.querySelectorAll("[data-del-wish]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-del-wish");
        const wishObj = allWishes.find((w) => w.id === id);
        const ok = await openConfirmModal({
          title: "حذف التهنئة نهائياً",
          message: `هل تريد حذف تهنئة «${(wishObj && wishObj.name) || "هذا الضيف"}» من قاعدة البيانات؟`,
          confirmText: "حذف التهنئة"
        });
        if (!ok) return;
        btn.disabled = true;
        try {
          const res = await fetch("/api/wishes", {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              "x-admin-password": adminPassword
            },
            body: JSON.stringify({ id })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) throw new Error(data.error || "فشل الحذف");
          allWishes = allWishes.filter((w) => w.id !== id);
          const countEl = document.getElementById("dash-wishes-count");
          if (countEl) countEl.textContent = String(allWishes.length);
          renderWishesList();
          showToast("تم حذف التهنئة بنجاح");
        } catch (err) {
          btn.disabled = false;
          showToast(err.message || "تعذّر حذف التهنئة");
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     8. تهيئة الأحداث عند فتح الصفحة
     -------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", async () => {
    // نموذج الدخول + زر العين لإظهار/إخفاء كلمة المرور
    const loginForm = document.getElementById("dash-login-form");
    const loginErr = document.getElementById("dash-login-error");
    const pwInput = document.getElementById("dash-password");
    const pwToggleBtn = document.getElementById("dash-password-toggle");
    const pwEyeIcon = document.getElementById("dash-password-eye-icon");

    pwToggleBtn?.addEventListener("click", () => {
      if (!pwInput) return;
      const isHidden = pwInput.type === "password";
      pwInput.type = isHidden ? "text" : "password";
      pwToggleBtn.setAttribute("aria-pressed", String(isHidden));
      if (pwEyeIcon) pwEyeIcon.textContent = isHidden ? "visibility_off" : "visibility";
    });

    // أحداث مودال تأكيد الحذف
    document.getElementById("dash-confirm-cancel")?.addEventListener("click", () => closeConfirmModal(false));
    document.getElementById("dash-confirm-ok")?.addEventListener("click", () => closeConfirmModal(true));
    document.getElementById("dash-confirm-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "dash-confirm-modal") closeConfirmModal(false);
    });

    // أحداث مودال الإضافة
    document.getElementById("dash-add-close")?.addEventListener("click", closeAddModal);
    document.getElementById("dash-add-cancel")?.addEventListener("click", closeAddModal);
    document.getElementById("dash-add-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "dash-add-modal") closeAddModal();
    });
    document.getElementById("dash-add-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (currentAddType === "story") {
        state.story = state.story || [];
        state.story.push({
          date: getVal("add-story-date"),
          title: getVal("add-story-title"),
          text: getVal("add-story-text"),
          icon: getVal("add-story-icon") || "favorite"
        });
        renderStoryEditor();
        showToast("تمت إضافة المحطة الجديدة — اضغط حفظ التغييرات لنشرها");
      } else if (currentAddType === "schedule") {
        state.schedule = state.schedule || [];
        state.schedule.push({
          title: getVal("add-sched-title"),
          icon: getVal("add-sched-icon") || "auto_awesome"
        });
        renderScheduleEditor();
        showToast("تمت إضافة الفقرة الجديدة — اضغط حفظ التغييرات لنشرها");
      } else if (currentAddType === "gallery") {
        state.gallery = state.gallery || [];
        state.gallery.push({
          src: getVal("add-gal-src"),
          subtitle: getVal("add-gal-subtitle"),
          caption: getVal("add-gal-caption")
        });
        renderGalleryEditor();
        showToast("تمت إضافة الصورة للألبوم — اضغط حفظ التغييرات لنشرها");
      }
      closeAddModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAddModal();
        closeConfirmModal(false);
      }
    });

    loginForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (loginErr) loginErr.hidden = true;
      const pw = (pwInput?.value || "").trim();
      if (!pw) return;

      const btn = document.getElementById("dash-login-btn");
      if (btn) btn.disabled = true;
      try {
        await verifyPassword(pw);
        adminPassword = pw;
        try { sessionStorage.setItem(SESSION_KEY, pw); } catch (_) {}
        showDashboard();
      } catch (err) {
        if (loginErr) {
          loginErr.textContent = err.message || "كلمة المرور غير صحيحة";
          loginErr.hidden = false;
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    // استعادة الجلسة تلقائياً إن كان مسجلاً
    let savedPw = "";
    try { savedPw = sessionStorage.getItem(SESSION_KEY) || ""; } catch (_) {}
    if (savedPw) {
      try {
        await verifyPassword(savedPw);
        adminPassword = savedPw;
        showDashboard();
      } catch (_) {
        try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
        showLogin();
      }
    }

    // التبويبات
    document.querySelectorAll(".dash-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-tab");
        document.querySelectorAll(".dash-tab").forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        document.querySelectorAll(".dash-panel").forEach((p) => {
          p.classList.toggle("is-active", p.getAttribute("data-panel") === key);
        });
      });
    });

    // أزرار الحفظ وإعادة التعيين وتسجيل الخروج
    document.getElementById("dash-save-top-btn")?.addEventListener("click", saveSettings);
    document.getElementById("dash-save-bottom-btn")?.addEventListener("click", saveSettings);
    document.getElementById("dash-reset-btn")?.addEventListener("click", resetSettings);
    document.getElementById("dash-logout-btn")?.addEventListener("click", () => {
      adminPassword = "";
      try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
      if (pwInput) pwInput.value = "";
      showLogin();
    });

    // إضافة عناصر جديدة عبر مودال أنيق
    document.getElementById("add-story-btn")?.addEventListener("click", () => openAddModal("story"));
    document.getElementById("add-schedule-btn")?.addEventListener("click", () => openAddModal("schedule"));
    document.getElementById("add-gallery-btn")?.addEventListener("click", () => openAddModal("gallery"));

    // اختصارات صورة الغلاف ومستوى الصوت
    document.querySelectorAll("[data-hero-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setVal("f-heroSrc", btn.getAttribute("data-hero-preset"));
      });
    });

    document.getElementById("f-musicVolume")?.addEventListener("input", (e) => {
      const label = document.getElementById("f-musicVolume-val");
      if (label) label.textContent = `${e.target.value}%`;
    });

    // صانع الروابط والتهاني
    document.querySelectorAll('input[name="dash-link-version"]').forEach((r) => {
      r.addEventListener("change", updateLinkBuilder);
    });
    document.getElementById("dash-guest-name")?.addEventListener("input", updateLinkBuilder);
    document.getElementById("dash-copy-url-btn")?.addEventListener("click", async () => {
      const text = document.getElementById("dash-generated-url")?.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
        showToast("تم نسخ رابط الدعوة بنجاح ✓");
      } catch (_) {
        showToast("تعذّر النسخ التلقائي — انسخ الرابط يدوياً");
      }
    });

    document.getElementById("dash-refresh-wishes-btn")?.addEventListener("click", loadWishes);
    document.getElementById("dash-wishes-search")?.addEventListener("input", renderWishesList);
  });
})();
