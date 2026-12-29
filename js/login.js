/**
 * ============================================================================
 *  صفحة تسجيل دخول العريس المستقلة (login.html)
 *  مع زر العين لإظهار كلمة المرور + لودر على زر الدخول + تحويل تلقائي للداشبورد
 * ============================================================================
 */

(function () {
  const SESSION_KEY = "wedding_admin_password";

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

  function setLoading(isLoading) {
    const btn = document.getElementById("dash-login-btn");
    const spinner = document.getElementById("dash-login-spinner");
    const icon = document.getElementById("dash-login-icon");
    const text = document.getElementById("dash-login-text");
    const pwInput = document.getElementById("dash-password");

    if (btn) btn.disabled = isLoading;
    if (pwInput) pwInput.disabled = isLoading;
    if (spinner) spinner.hidden = !isLoading;
    if (icon) icon.hidden = isLoading;
    if (text) text.textContent = isLoading ? "جاري التحقق والدخول..." : "دخول لوحة التحكم";
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const form = document.getElementById("dash-login-form");
    const pwInput = document.getElementById("dash-password");
    const errEl = document.getElementById("dash-login-error");
    const toggleBtn = document.getElementById("dash-password-toggle");
    const eyeIcon = document.getElementById("dash-password-eye-icon");

    // زر العين لإظهار وإخفاء كلمة المرور
    toggleBtn?.addEventListener("click", () => {
      if (!pwInput) return;
      const isHidden = pwInput.type === "password";
      pwInput.type = isHidden ? "text" : "password";
      toggleBtn.setAttribute("aria-pressed", String(isHidden));
      if (eyeIcon) eyeIcon.textContent = isHidden ? "visibility_off" : "visibility";
    });

    // إذا كانت الجلسة صالحة بالفعل يتم التحويل مباشرة إلى الداشبورد
    let savedPw = "";
    try { savedPw = sessionStorage.getItem(SESSION_KEY) || ""; } catch (_) {}
    if (savedPw) {
      setLoading(true);
      try {
        await verifyPassword(savedPw);
        window.location.replace("dashboard.html");
        return;
      } catch (_) {
        try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
        setLoading(false);
      }
    }

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (errEl) errEl.hidden = true;
      const pw = (pwInput?.value || "").trim();
      if (!pw) return;

      setLoading(true);
      try {
        await verifyPassword(pw);
        try { sessionStorage.setItem(SESSION_KEY, pw); } catch (_) {}
        window.location.replace("dashboard.html");
      } catch (err) {
        setLoading(false);
        if (errEl) {
          errEl.textContent = err.message || "كلمة المرور غير صحيحة";
          errEl.hidden = false;
        }
        pwInput?.focus();
      }
    });
  });
})();
