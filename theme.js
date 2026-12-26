(function () {
  var root = document.documentElement;
  root.classList.add("js");

  try {
    var saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") {
      root.setAttribute("data-theme", saved);
    }
  } catch (e) {}

  // Frame-buster (GitHub Pages does not support HTTP X-Frame-Options or frame-ancestors headers)
  try {
    if (window.self !== window.top) {
      root.style.display = "none";
      window.top.location = window.self.location;
    }
  } catch (e) {
    root.style.display = "none";
  }
})();
