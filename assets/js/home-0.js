/* Home page: apply the saved colour theme before first paint (light unless the visitor picked dark). */
(function () {
  try {
    if (localStorage.getItem("qc-theme") === "dark") document.documentElement.setAttribute("data-theme", "dark");
  } catch (e) {}
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("calm");
})();
/* the opening picture follows the visitor's clock (assets/js/home-hello.js), set before the first paint */
(function () {
  var h = new Date().getHours(), r = document.documentElement;
  r.setAttribute("data-hour", r.getAttribute("data-theme") === "dark" || h < 5 || h > 18 ? "night" : h < 8 ? "dawn" : h < 15 ? "day" : "gold");
})();
