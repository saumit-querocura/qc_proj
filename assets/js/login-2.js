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

const API_BASE = "https://app.querocura.com/api/auth";
const form = document.getElementById("qc-login-form");
const errBox = document.getElementById("qc-error");
const btn = document.getElementById("qc-submit-btn");
const btnLabel = btn.querySelector(".btn-label");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errBox.style.display = "none";
  btn.disabled = true;
  btnLabel.textContent = "Signing in…";

  const email = document.getElementById("qc-email").value.trim();
  const password = document.getElementById("qc-password").value;

  try {
    const res = await fetch(API_BASE + "/login", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (!res.ok || !data.ok) {
      throw new Error(data.message || "Couldn't sign you in. Check your email and password.");
    }

    // Route returning users straight to their dashboard, but send anyone
    // who never finished the profile wizard back to it first.
    btnLabel.textContent = "Just a sec…";
    let goTo = "../dashboard/";
    // back to the page that sent them here (only our own pages: a path on this site, never another site)
    try {
      const nx = new URLSearchParams(location.search).get("next") || "";
      if (/^\/(?![\/\\])[A-Za-z0-9\-_\/.?=&%]*$/.test(nx) && nx.indexOf("..") < 0 && !/^\/login/.test(nx)) goTo = nx;
    } catch (e) {}
    try {
      const profRes = await fetch(API_BASE.replace("/auth", "") + "/profile", { credentials: "include" });
      const profData = await profRes.json();
      if (profData.ok && profData.profile && !profData.profile.wizard_done) {
        goTo = "../onboarding/";
      }
    } catch (e) {
      // If the profile check fails for any reason, fall back to the
      // dashboard — it does its own wizard_done check on load anyway.
    }
    window.location.href = goTo;
  } catch (err) {
    errBox.textContent = err.message || "Something went wrong. Please try again.";
    errBox.style.display = "block";
    btn.disabled = false;
    btnLabel.textContent = "Sign in";
  }
});
