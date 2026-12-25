/* The opening: press how you feel and the phone on the table answers. Every reply is a question or plain words, never advice on medicines. */
(function () {
  "use strict";
  var TALK = {
    head: ["Headache since Tuesday, and I'm not sleeping well.", "That sounds tiring. Is it on one side, or both?", "One side", "Both sides"],
    sleep: ["I keep waking up at 3 in the morning.", "That is hard, night after night. How long has it been going on?", "A few days", "Weeks"],
    report: ["My blood report says vitamin D is 14.", "Let's read it together. That is below the usual range. Shall I put it in plain words?", "Yes, please", "Save it"],
    mum: ["Mum feels dizzy when she stands up.", "I'm glad you asked. Has she fainted, or had any chest pain?", "No", "Yes"]
  };
  var group = document.getElementById("hello-feel"), scr = document.getElementById("hello-screen");
  if (!group || !scr) return;
  var parts = ["[data-me]", "[data-q]", "[data-a]", "[data-b]"].map(function (s) { return scr.querySelector(s); });
  group.addEventListener("click", function (e) {
    var b = e.target.closest("button"), t = b && TALK[b.getAttribute("data-say")];
    if (!t) return;
    group.querySelectorAll("button").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
    parts.forEach(function (p, i) { p.textContent = t[i]; });
    scr.classList.remove("talk"); void scr.offsetWidth; scr.classList.add("talk");
  });
})();
