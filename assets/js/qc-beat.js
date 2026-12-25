/* Tap along with your pulse and the stream on every page moves at your rhythm (assets/js/qc-flow.js reads qc-beat).
 * The rhythm lives in this tab only: nothing is sent, and it is gone when the tab closes.  It is for delight, not a reading. */
(function () {
  "use strict";
  var pad = document.getElementById("beat-pad"), box = document.getElementById("beat"), KEY = "qc-beat", NEED = 7;
  if (!pad || !box) return;
  var say = box.querySelector("[data-beat-say]"), num = box.querySelector("[data-beat-num]"), out = box.querySelector("[data-beat-out]"), stop = box.querySelector("[data-beat-stop]"), end = document.querySelectorAll("[data-beat-end]");
  var taps = [];
  function show(b) {
    box.classList.toggle("on", !!b); out.hidden = stop.hidden = !b; say.hidden = !!b;
    if (b) num.textContent = Math.round(b.bpm);
    document.documentElement.style.setProperty("--beat", b ? (60 / b.bpm).toFixed(3) + "s" : "0s");
    end.forEach(function (e) { e.hidden = !b; });
  }
  function set(b) {
    try { if (b) sessionStorage.setItem(KEY, JSON.stringify(b)); else sessionStorage.removeItem(KEY); } catch (e) {}
    show(b); dispatchEvent(new CustomEvent("qc-beat", { detail: b }));
  }
  function tap() {
    var n = performance.now();
    if (taps.length && n - taps[taps.length - 1] > 2200) taps = [];       // a long pause: begin again
    if (taps.length && n - taps[taps.length - 1] < 250) return;           // a bounce, not a beat
    taps.push(n); if (taps.length > 12) taps.shift();
    pad.classList.remove("hit"); void pad.offsetWidth; pad.classList.add("hit");
    pad.style.setProperty("--p", Math.min(1, taps.length / NEED));
    if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) {}
    if (taps.length < NEED) { if (!box.classList.contains("on")) say.textContent = taps.length < 4 ? "Good. Keep tapping with each beat." : "Nearly there."; return; }
    var gaps = taps.slice(1).map(function (t, i) { return t - taps[i]; }).sort(function (a, b) { return a - b; }), m = gaps.slice(1, -1), avg = m.reduce(function (a, b) { return a + b; }, 0) / m.length;
    set({ bpm: 60000 / avg, at: Date.now() });
  }
  pad.addEventListener("pointerdown", function (e) { if (e.button) return; tap(); });
  pad.addEventListener("click", function (e) { if (!e.detail) tap(); });   // the keyboard
  pad.addEventListener("keydown", function (e) { if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault(); });
  stop.addEventListener("click", function () { taps = []; pad.style.setProperty("--p", 0); say.textContent = "Tap each time you feel a beat."; set(null); pad.focus({ preventScroll: true }); });
  try { var b = JSON.parse(sessionStorage.getItem(KEY)); if (b && b.bpm > 25 && b.bpm < 245) { pad.style.setProperty("--p", 1); show(b); } } catch (e) {}
})();
