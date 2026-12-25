/* The hospital and doctor pages: buttons choose which screen the tablet on the desk shows. */
document.querySelectorAll(".pro-show").forEach(function (g) {
  var scene = document.querySelector(".scene"); if (!scene) return;
  g.addEventListener("click", function (e) {
    var b = e.target.closest("[data-show]"); if (!b) return;
    g.querySelectorAll("[data-show]").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
    scene.querySelectorAll("[data-screen]").forEach(function (s) { s.hidden = s.getAttribute("data-screen") !== b.getAttribute("data-show"); });
  });
});
