/* The opening: a day at one table.  The light follows the visitor's own clock; drag the sun and the room, the greeting and the
 * talk on the phone move through the day.  Every reply is a question or plain words, never advice on medicines. */
(function () {
  "use strict";
  var H = ["dawn", "day", "gold", "night"], root = document.documentElement;
  var TALK = [
    ["I keep waking up at 3 in the morning.", "That is hard, night after night. How long has it been going on?", "A few days", "Weeks"],
    ["Headache since Tuesday, and I'm not sleeping well.", "That sounds tiring. Is it on one side, or both?", "One side", "Both sides"],
    ["Mum feels dizzy when she stands up.", "I'm glad you asked. Has she fainted, or had any chest pain?", "No", "Yes"],
    ["My blood report says vitamin D is 14.", "Let's read it together. That is below the usual range. Shall I put it in plain words?", "Yes, please", "Save it"]
  ];
  var HI = ["You're up early.", "Good morning.", "Good evening.", "Still up?"];
  var day = document.getElementById("hello-day"), scr = document.getElementById("hello-screen"), fig = document.querySelector(".morning"), hi = document.getElementById("hello-hi");
  if (!day || !scr || !fig) return;
  var range = day.querySelector("input"), sun = day.querySelector(".sun"), btns = [].slice.call(day.querySelectorAll("[data-h]"));
  var parts = ["[data-me]", "[data-q]", "[data-a]", "[data-b]"].map(function (s) { return scr.querySelector(s); });
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, lays = null, at = -1, v = 0, raf = 0;

  function layers() {          // the other three pictures are fetched only when they may be wanted
    if (lays) return;
    lays = H.map(function (h) { var i = document.createElement("i"); i.className = "lay lay-" + h; i.setAttribute("aria-hidden", "true"); fig.insertBefore(i, fig.firstChild); return i; });
    H.forEach(function (h, k) { fig.insertBefore(lays[k], fig.children[k]); });
    light();
  }
  function light() {
    if (!lays) return;
    var lo = Math.min(2, Math.floor(v)), f = v - lo;
    lays.forEach(function (l, k) { l.style.opacity = k === lo ? 1 : k === lo + 1 ? f : 0; });
  }
  function say(k, quiet) {
    if (k === at) return;
    at = k; root.setAttribute("data-hour", H[k]);
    btns.forEach(function (b, i) { b.setAttribute("aria-pressed", i === k ? "true" : "false"); });
    range.setAttribute("aria-valuetext", btns[k].textContent.replace(/\s+/g, " ").trim());
    if (quiet !== 2 && hi) hi.textContent = HI[k];
    if (quiet && k === 1) return;                         // the page already holds this talk
    parts.forEach(function (p, i) { p.textContent = TALK[k][i]; });
    if (!quiet) { scr.classList.remove("talk"); void scr.offsetWidth; scr.classList.add("talk"); }
  }
  function put(x, quiet) {
    v = Math.min(3, Math.max(0, x)); var u = (v + 0.5) / 4, d = (u - 0.5) * 2;
    sun.style.left = u * 100 + "%"; sun.style.top = (12 + 62 * d * d) + "px"; day.style.setProperty("--moon", Math.min(1, Math.max(0, (v - 2.35) / 0.4)));
    range.value = Math.round(v * 100); say(Math.round(v), quiet); light();
  }
  function go(to) {
    layers(); cancelAnimationFrame(raf); if (calm) return put(to);
    var from = v, t0 = 0, ms = 500 + 380 * Math.abs(to - from);
    raf = requestAnimationFrame(function step(n) { t0 = t0 || n; var t = Math.min(1, (n - t0) / ms), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(2 - 2 * t, 2) / 2; put(from + (to - from) * e); if (t < 1) raf = requestAnimationFrame(step); });
  }
  range.addEventListener("input", function () { day.classList.add("used"); layers(); cancelAnimationFrame(raf); put(range.value / 100); });
  range.addEventListener("change", function () { go(Math.round(v)); });
  range.addEventListener("keydown", function (e) {
    var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -9, End: 9 }[e.key]; if (!d) return;
    e.preventDefault(); day.classList.add("used"); go(Math.min(3, Math.max(0, at + d)));
  });
  btns.forEach(function (b, k) { b.addEventListener("click", function () { day.classList.add("used"); go(k); }); });
  ["pointerenter", "touchstart", "focusin"].forEach(function (e) { day.addEventListener(e, layers, { once: true, passive: true }); });

  put(Math.max(0, H.indexOf(root.getAttribute("data-hour"))), 2);
  var h = new Date().getHours(); if (hi) hi.textContent = h < 5 || h > 20 ? "Still up?" : h < 8 ? "You're up early." : h < 12 ? "Good morning." : h < 17 ? "Good afternoon." : "Good evening.";
  // the dark switch turns the lamp on, the light one brings the day back
  var dark = root.getAttribute("data-theme") === "dark";
  new MutationObserver(function () { var d = root.getAttribute("data-theme") === "dark"; if (d === dark) return; dark = d; if (d) go(3); else if (at === 3) go(1); }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
})();
