/**
 * ============================================================================
 *  تأكيد الحضور (RSVP) + دفتر التهاني والأمنيات + صانع رابط الدعوة الخاصة
 * ============================================================================
 */

(function () {
  const STORAGE_KEYS = {
    WISHES: "wedding_luxury_wishes_v1",
    LIKED: "wedding_luxury_liked_v1",
    RSVP: "wedding_luxury_rsvp_v1"
  };

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function buildWhatsAppUrl(message) {
    const phone = (window.WEDDING_CONFIG && window.WEDDING_CONFIG.whatsapp && window.WEDDING_CONFIG.whatsapp.phone) || "";
    const cleanPhone = phone.replace(/[^\d]/g, "");
    const encoded = encodeURIComponent(message);
    return cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }

  /* --------------------------------------------------------------------------
     1. نموذج تأكيد الحضور (RSVP)
     -------------------------------------------------------------------------- */
  function initRSVP(guestNameFromUrl) {
    const form = document.getElementById("rsvp-form");
    const successBox = document.getElementById("rsvp-success");
    const nameInput = document.getElementById("rsvp-name");
    const guestsGroup = document.getElementById("rsvp-guests-group");
    const whatsappBtn = document.getElementById("rsvp-whatsapp-btn");
    const editBtn = document.getElementById("rsvp-edit-btn");
    const successTitle = document.getElementById("rsvp-success-title");
    const successDesc = document.getElementById("rsvp-success-desc");

    if (!form) return;

    if (guestNameFromUrl && nameInput && !nameInput.value) {
      nameInput.value = guestNameFromUrl;
    }

    // إظهار أو إخفاء عدد المرافقين حسب حالة الحضور
    form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        if (!guestsGroup) return;
        const attending = form.querySelector('input[name="attendance"]:checked')?.value === "yes";
        guestsGroup.style.opacity = attending ? "1" : "0.45";
        const select = document.getElementById("rsvp-guests");
        if (select) select.disabled = !attending;
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (nameInput.value || "").trim();
      const attendance = form.querySelector('input[name="attendance"]:checked')?.value || "yes";
      const guests = document.getElementById("rsvp-guests")?.value || "1";
      const note = (document.getElementById("rsvp-note")?.value || "").trim();

      if (!name) {
        window.showToast && window.showToast("من فضلك اكتب اسمك الكريم أولاً 🤍");
        nameInput.focus();
        return;
      }

      const payload = { name, attendance, guests, note, savedAt: new Date().toISOString() };
      try {
        localStorage.setItem(STORAGE_KEYS.RSVP, JSON.stringify(payload));
      } catch (_) {}

      const couple = window.WEDDING_CONFIG.couple;
      const isAttending = attendance === "yes";

      if (successTitle) {
        successTitle.textContent = isAttending
          ? `يسعدنا ويشرفنا حضورك يا ${name}! 🤍`
          : `شكراً لتواصلك اللطيف يا ${name} 💐`;
      }
      if (successDesc) {
        successDesc.textContent = isAttending
          ? `تم تسجيل تأكيد حضورك (${guests} ${Number(guests) === 1 ? "شخص" : "أشخاص"}) بكل سرور. يمكنك أيضاً إرسال التأكيد مباشرة للعريس عبر واتساب.`
          : `نقدر ظروفك ونتمنى لك كل الخير، ودعواتك الغالية تسعد قلوبنا دائماً.`;
      }

      const waText = isAttending
        ? `السلام عليكم، معكم *${name}* 🤍\nأؤكد حضوري بكل سرور لحفل زفاف *${couple.groomName} و ${couple.brideName}* 💍✨\nعدد الحضور: ${guests}\n${note ? `ملاحظة: ${note}\n` : ""}بارك الله لكما وبارك عليكما وجمع بينكما في خير!`
        : `السلام عليكم، معكم *${name}* 💐\nأبارك للعروسين *${couple.groomName} و ${couple.brideName}* وأعتذر عن الحضور لظروف خاصة.\n${note ? `رسالتي لكما: ${note}\n` : ""}ألف مبروك وربنا يتمم على ألف خير 🤍`;

      if (whatsappBtn) {
        whatsappBtn.href = buildWhatsAppUrl(waText);
      }

      form.style.display = "none";
      if (successBox) successBox.classList.add("is-visible");

      if (window.WeddingParticles) {
        window.WeddingParticles.burstCelebration(window.innerWidth / 2, window.innerHeight * 0.5, 95);
      }
      window.showToast && window.showToast("تم تسجيل ردك بنجاح! شكراً لك ✨");
    });

    if (editBtn) {
      editBtn.addEventListener("click", () => {
        if (successBox) successBox.classList.remove("is-visible");
        form.style.display = "grid";
      });
    }
  }

  /* --------------------------------------------------------------------------
     2. دفتر التهاني والأمنيات (Guestbook / Wishes Wall)
     -------------------------------------------------------------------------- */
  function loadWishes() {
    const defaults = (window.WEDDING_CONFIG && window.WEDDING_CONFIG.initialWishes) || [];
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.WISHES) || "null");
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch (_) {}
    return [...defaults];
  }

  function saveWishes(wishes) {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHES, JSON.stringify(wishes));
    } catch (_) {}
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

  function initWishes(guestNameFromUrl) {
    const listEl = document.getElementById("wishes-list");
    const form = document.getElementById("wish-form");
    const nameInput = document.getElementById("wish-name");
    const msgInput = document.getElementById("wish-message");
    const quickChips = document.querySelectorAll("[data-quick-dua]");

    if (!listEl || !form) return;

    if (guestNameFromUrl && nameInput && !nameInput.value) {
      nameInput.value = guestNameFromUrl;
    }

    let wishes = loadWishes();
    const likedSet = loadLikedIds();

    function renderWishes() {
      listEl.innerHTML = wishes.map((w) => {
        const isLiked = likedSet.has(w.id);
        return `
          <article class="wish-card">
            <span class="wish-card__quote-mark" aria-hidden="true">❝</span>
            <p class="wish-card__text">${escapeHTML(w.message)}</p>
            <div class="wish-card__footer">
              <div>
                <span class="wish-card__author">${escapeHTML(w.name)}</span>
                <span class="wish-card__date">${escapeHTML(w.date || "الآن")}</span>
              </div>
              <button type="button" class="wish-like-btn ${isLiked ? "is-liked" : ""}" data-like-id="${escapeHTML(w.id)}" aria-label="إعجاب بالتهنئة">
                <span>♥</span>
                <span>${w.likes || 0}</span>
              </button>
            </div>
          </article>
        `;
      }).join("");

      listEl.querySelectorAll("[data-like-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-like-id");
          const item = wishes.find((x) => x.id === id);
          if (!item) return;

          if (likedSet.has(id)) {
            likedSet.delete(id);
            item.likes = Math.max(0, (item.likes || 1) - 1);
          } else {
            likedSet.add(id);
            item.likes = (item.likes || 0) + 1;
          }
          saveLikedIds(likedSet);
          saveWishes(wishes);
          renderWishes();
        });
      });
    }

    quickChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        if (!msgInput) return;
        msgInput.value = chip.getAttribute("data-quick-dua") || chip.textContent;
        msgInput.focus();
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (nameInput.value || "").trim();
      const message = (msgInput.value || "").trim();

      if (!name || !message) {
        window.showToast && window.showToast("اكتب اسمك وتهنئتك الجميلة للعروسين 🤍");
        return;
      }

      const newWish = {
        id: "w-" + Date.now(),
        name,
        message,
        date: "الآن",
        likes: 1
      };

      wishes.unshift(newWish);
      likedSet.add(newWish.id);
      saveWishes(wishes);
      saveLikedIds(likedSet);
      renderWishes();

      msgInput.value = "";
      if (window.WeddingParticles) {
        window.WeddingParticles.burstCelebration(window.innerWidth / 2, window.innerHeight * 0.55, 60);
      }
      window.showToast && window.showToast("أُضيفت تهنئتك إلى دفتر العروسين بكل محبة 💐");
    });

    renderWishes();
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
    initRSVP,
    initWishes,
    initGuestLinkModal
  };
})();
