(function () {
  var root = document.documentElement;
  root.classList.add("js");

  // Apply saved theme before first paint
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") {
      root.setAttribute("data-theme", saved);
    }
  } catch (e) {}

  // Prevent embedding in iframes
  try {
    if (window.self !== window.top) {
      root.style.display = "none";
      window.top.location = window.self.location;
    }
  } catch (e) {
    root.style.display = "none";
  }
})();
