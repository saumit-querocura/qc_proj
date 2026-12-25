var STORAGE_KEY = 'qc-theme';
var root = document.documentElement;
var SUN_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4.2" stroke="#f2f0f8" stroke-width="1.7"/><path d="M12 3v2.2M12 18.8V21M21 12h-2.2M5.2 12H3M18.4 5.6l-1.5 1.5M7.1 16.9l-1.5 1.5M18.4 18.4l-1.5-1.5M7.1 7.1L5.6 5.6" stroke="#f2f0f8" stroke-width="1.7" stroke-linecap="round"/></svg>';
var MOON_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" stroke="#2a1238" stroke-width="1.7" stroke-linejoin="round"/></svg>';
function applyTheme(dark) {
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  try { localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light'); } catch (e) {}
  var icon = document.getElementById('theme-toggle-icon');
  if (icon) icon.innerHTML = dark ? SUN_ICON : MOON_ICON;
}
window.toggleTheme = function () { applyTheme(root.getAttribute('data-theme') !== 'dark'); };
if (root.getAttribute('data-theme') === 'dark') applyTheme(true);

function qcToggleEye(btn) {
  const input = btn.closest(".field-inner").querySelector("input");
  input.type = input.type === "password" ? "text" : "password";
  btn.innerHTML = input.type === "password" ? "&#128065;" : "&#128584;";
}

function qcCheckStrength(v) {
  const bar = document.getElementById("qc-pw-bar");
  let s = 0;
  if (v.length >= 8) s += 25;
  if (v.length >= 12) s += 15;
  if (/[A-Z]/.test(v)) s += 20;
  if (/[0-9]/.test(v)) s += 20;
  if (/[^A-Za-z0-9]/.test(v)) s += 20;
  s = Math.min(100, s);
  bar.style.width = s + "%";
  bar.style.background = s < 40 ? "#d24f28" : s < 70 ? "#c98a10" : "#0e8f83";
}

const API_AUTH = "https://app.querocura.com/api/auth";
let emailCheckTimer = null;

function qcCheckEmail(v) {
  const badge = document.getElementById("qc-email-badge");
  const wrap = document.getElementById("qc-email-wrap");
  clearTimeout(emailCheckTimer);
  const clean = v.trim().toLowerCase();

  if (!clean.includes("@") || clean.length < 5) {
    badge.className = "field-badge";
    wrap.classList.remove("has-ok", "has-err");
    return;
  }

  badge.className = "field-badge chk";
  badge.textContent = "⋯";

  emailCheckTimer = setTimeout(() => {
    fetch(API_AUTH + "/check-email?email=" + encodeURIComponent(clean))
      .then(r => r.json())
      .then(d => {
        if (d.available) {
          badge.className = "field-badge ok";
          badge.textContent = "✓ available";
          wrap.classList.add("has-ok");
          wrap.classList.remove("has-err");
        } else {
          badge.className = "field-badge err";
          badge.textContent = "✕ taken";
          wrap.classList.add("has-err");
          wrap.classList.remove("has-ok");
        }
      })
      .catch(() => { badge.className = "field-badge"; });
  }, 420);
}

const form = document.getElementById("qc-register-form");
const errBox = document.getElementById("qc-error");
const btn = document.getElementById("qc-submit-btn");
const btnLabel = btn.querySelector(".btn-label");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errBox.style.display = "none";
  btn.disabled = true;
  btnLabel.textContent = "Creating account…";

  const consentBox = document.getElementById("qc-consent");
  if (consentBox && !consentBox.checked) {
    btn.disabled = false;
    btnLabel.textContent = "Create account";
    errBox.textContent = "Please tick the box to agree to the privacy notice.";
    errBox.style.display = "block";
    return;
  }
  const display_name = document.getElementById("qc-name").value.trim();
  const email = document.getElementById("qc-email").value.trim();
  const password = document.getElementById("qc-password").value;

  try {
    const regRes = await fetch(API_AUTH + "/register", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, display_name, accept_terms: !!(consentBox && consentBox.checked), website: (document.getElementById("qc-website") || {}).value || "" }),
    });
    const regData = await regRes.json();

    if (!regRes.ok || !regData.ok) {
      throw new Error(regData.message || "Couldn't create your account. Please try again.");
    }

    // Registration doesn't start a session by itself — log in right away
    // with the same credentials so the person lands straight in their
    // dashboard instead of hitting a second sign-in step.
    btnLabel.textContent = "Signing you in…";
    const loginRes = await fetch(API_AUTH + "/login", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const loginData = await loginRes.json();

    if (!loginRes.ok || !loginData.ok) {
      window.location.href = "../login/?justRegistered=1";
      return;
    }

    // Brand-new accounts always need the profile wizard first.
    window.location.href = "../onboarding/";
  } catch (err) {
    errBox.textContent = err.message || "Something went wrong. Please try again.";
    errBox.style.display = "block";
    btn.disabled = false;
    btnLabel.textContent = "Create account";
  }
});
