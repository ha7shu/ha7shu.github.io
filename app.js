(function () {
  "use strict";

  var root = document.documentElement;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var $ = function (id) { return document.getElementById(id); };

  var USERNAME = "ha7shu";
  var SITE_URL = "https://ha7shu.github.io";
  var CACHE_KEY = "gh_major_projects_v5_" + USERNAME.toLowerCase();
  var CACHE_TTL_MS = 20 * 60 * 1000;

  // Site content data
  var NOTES = [
    {
      label: "Languages",
      tags: ["C", "C++", "JavaScript", "TypeScript", "Python", "Rust", "HTML / CSS", "Bash / Zsh"]
    },
    {
      label: "Tools",
      tags: ["Linux", "Git", "Node.js", "SQLite", "WebSockets", "Wayland"]
    },
    {
      label: "Currently",
      text: "Focused on personal projects and open-source contributions—shipping small tools, thoughtful fixes, and clear docs.",
      sub: "Always open to collaborating"
    }
  ];

  var PRINCIPLES = [
    {
      title: "Start simple",
      text: "Ship the smallest clear version first. Add weight only when a real problem earns it."
    },
    {
      title: "Own the edge cases",
      text: "Reconnection, unicode normalization, battery pacing, and clean failure paths are part of the build."
    },
    {
      title: "Minimal dependencies",
      text: "Lean binaries, build-free clients, and readable code that stays easy to come back to."
    },
    {
      title: "Tactile polish",
      text: "Good typography, thoughtful keyboard support, and subtle feedback make small tools a joy to use."
    }
  ];

  var PROJECTS = [
    {
      title: "waysaver",
      slug: "waysaver",
      repo: "waysaver",
      label: "Rust · Wayland",
      year: "2026",
      summary: "Native Wayland screensaver and clock in Rust with four vector faces.",
      problem: "Wayland lacks an XScreenSaver-style hook for arbitrary screensavers, leaving users on compositors like KDE Plasma 6 and Sway without a lightweight standalone overlay clock.",
      solution: "Built directly on wlr-layer-shell and ext-idle-notify-v1 (with fractional-scale and viewporter support), honoring MPRIS2 media, D-Bus/logind, and active audio inhibitors with battery-aware 60/30/1 Hz pacing.",
      highlights: [
        "Four vector clock faces (seven-seg, minimal, analog, flip) plus 6 presets and countdown timers.",
        "Interactive waysaver setup wizard with inline Kitty PNG previews and Braille fallback.",
        "Embedded JetBrains Mono NL Light with 14-locale dates, live config.toml reload, and systemd unit."
      ],
      tags: ["Rust", "Wayland", "Linux", "MIT"],
      sourceUrl: "https://github.com/ha7shu/waysaver",
      liveUrl: "https://github.com/ha7shu/waysaver/releases",
      liveLabel: "Releases ↗"
    },
    {
      title: "Bingo",
      slug: "bingo",
      repo: "Bingo",
      label: "Node.js · WebSockets",
      year: "2026",
      summary: "Private two-player WebSocket Bingo with invite rooms, chat, and reconnect.",
      problem: "Quick head-to-head games shouldn't need accounts, matchmaking lobbies, or a heavy frontend bundle just to play with a friend across the internet.",
      solution: "Paired a Node.js + Express + ws server (in-memory rooms with disk snapshots and heartbeat checks) with a build-free three-file client in vanilla HTML, CSS, and JS.",
      highlights: [
        "6-character private rooms, one-click invite links, and kraft-paper cover hiding the opponent's sheet.",
        "Seamless reconnection restoring seat, board, and turn—plus duplicate-tab handling.",
        "Optimistic red-ink X marks, pencil scratch audio, room chat with reactions, mutual rematch, and full keyboard play."
      ],
      tags: ["Node.js", "WebSockets", "Express", "JavaScript"],
      sourceUrl: "https://github.com/ha7shu/Bingo",
      liveUrl: "https://bingo-9k1s.onrender.com/",
      liveLabel: "Play live ↗"
    },
    {
      title: "def1nitionbot",
      slug: "def1nitionbot",
      repo: "def1nitionbot",
      label: "JavaScript · Telegram Serverless",
      year: "2026",
      summary: "Serverless Telegram dictionary bot with Hindi meanings and PDF export.",
      problem: "Chat dictionary bots often break on slow upstream APIs, cross-reference redirects, missing translations, or require running a dedicated server and webhook.",
      solution: "Built on Telegram Serverless with built-in SQLite (30-day cached lookups, per-chat history), hedged dual dictionary providers, Wiktionary/Google Hindi fallback, and a zero-dependency PDF writer.",
      highlights: [
        "Hedged requests across freedictionaryapi.com and dictionaryapi.dev (second fires after 1.0s).",
        "Hindi meanings via Wiktionary with Devanagari-validated fallback and retry without re-fetching English.",
        "Inline mode, /recent, /stats, /clear with confirmation, loop-safe redirects, and /pdf table export."
      ],
      tags: ["JavaScript", "Telegram Serverless", "SQLite", "PDF"],
      sourceUrl: "https://github.com/ha7shu/def1nitionbot",
      liveUrl: "https://t.me/def1nitionbot",
      liveLabel: "Try @def1nitionbot ↗"
    }
  ];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  function el(tag, className, text) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function svgEl(tag, attrs, kids) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (var k in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, String(attrs[k]));
    }
    (kids || []).forEach(function (kid) { n.appendChild(svgEl(kid[0], kid[1], kid[2])); });
    return n;
  }

  // Reject unsafe URL protocols
  function safeUrl(raw, allowRelative) {
    if (typeof raw !== "string") return "";
    var s = raw.trim();
    if (!s) return "";
    if (allowRelative && (/^\.\//.test(s) || /^\/(?!\/)/.test(s) || /^[a-z0-9._-]+\/[a-z0-9._/-]+$/i.test(s) || /^[a-z0-9._-]+\.[a-z0-9]+$/i.test(s))) {
      return s;
    }
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(s)) s = "https://" + s;
    try {
      var u = new URL(s, window.location.href);
      if (u.protocol === "https:" || u.protocol === "http:" || u.protocol === "mailto:") return u.href;
    } catch (e) {}
    return "";
  }

  function makeLink(href, text, className, ext) {
    var a = el("a", className || "", text);
    a.setAttribute("href", href);
    if (ext) { a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener noreferrer"); }
    return a;
  }

  function pad2(n) { return n < 10 ? "0" + n : String(n); }
  function slugify(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  var IA = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" };
  var SUN = svgEl("svg", IA, [["circle", { cx: 12, cy: 12, r: 4 }], ["path", { d: "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" }]]);
  var MOON = svgEl("svg", IA, [["path", { d: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" }]]);
  var MENU = svgEl("svg", IA, [["path", { d: "M4 8h16M4 16h16" }]]);
  var CLOSE = svgEl("svg", IA, [["path", { d: "M6 6l12 12M18 6L6 18" }]]);
  var COPY = svgEl("svg", IA, [["rect", { x: 9, y: 9, width: 11, height: 11, rx: 2 }], ["path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" }]]);
  var CHECK = svgEl("svg", IA, [["path", { d: "M20 6L9 17l-5-5" }]]);

  // Theme toggle
  var themeBtn = $("themeToggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function isDark() {
    var t = root.getAttribute("data-theme");
    return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function paintTheme() {
    var d = isDark();
    themeBtn.textContent = "";
    themeBtn.appendChild((d ? SUN : MOON).cloneNode(true));
    themeBtn.setAttribute("aria-label", d ? "Switch to light theme" : "Switch to dark theme");
    if (themeMeta) themeMeta.setAttribute("content", d ? "#111110" : "#f5f3ee");
  }

  themeBtn.addEventListener("click", function () {
    var next = isDark() ? "light" : "dark";
    root.setAttribute("data-theme", next);
    lsSet("theme", next);
    paintTheme();
    if (!calm) {
      themeBtn.classList.remove("spun");
      void themeBtn.offsetWidth;
      themeBtn.classList.add("spun");
    }
  });

  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  if (mq.addEventListener) mq.addEventListener("change", paintTheme);
  paintTheme();

  // Mobile navigation drawer
  var menuBtn = $("menuToggle");
  var drawer = $("mobileDrawer");
  var menuOpen = false;

  function setMenu(open) {
    menuOpen = open;
    drawer.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    menuBtn.textContent = "";
    menuBtn.appendChild((open ? CLOSE : MENU).cloneNode(true));
  }

  setMenu(false);
  menuBtn.addEventListener("click", function () { setMenu(!menuOpen); });
  drawer.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest("a")) setMenu(false);
  });
  window.addEventListener("resize", function () {
    if (menuOpen && window.innerWidth > 608) setMenu(false);
  });

  // Toast and clipboard copy
  var toastEl = $("toast");
  var toastTimer = 0;

  function showToast(msg) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }

  function copyText(txt, doneMsg, onDone) {
    if (!txt) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(
        function () { showToast(doneMsg); if (onDone) onDone(true); },
        function () { showToast(txt); if (onDone) onDone(false); }
      );
      return;
    }
    var ta = document.createElement("textarea");
    ta.value = txt; ta.setAttribute("readonly", ""); document.body.appendChild(ta); ta.select();
    try {
      document.execCommand("copy");
      showToast(doneMsg);
      if (onDone) onDone(true);
    } catch (e) {
      showToast(txt);
      if (onDone) onDone(false);
    }
    document.body.removeChild(ta);
  }

  $("year").textContent = String(new Date().getFullYear());

  // Duplicate marquee items for seamless looping
  (function buildMarquee() {
    var track = $("marqueeTrack");
    if (!track || calm) return;
    Array.prototype.slice.call(track.children).forEach(function (node) {
      var clone = node.cloneNode(true);
      clone.setAttribute("data-dup", "true");
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });
    track.classList.add("looping");
  })();

  // Render approach cards, about notes, and reveal classes
  (function buildPrinciples() {
    var grid = $("principlesGrid");
    grid.textContent = "";
    PRINCIPLES.forEach(function (p, i) {
      var li = el("li", "pr-item reveal rule-reveal");
      li.style.setProperty("--d", (i % 2) * 0.06 + "s");
      li.appendChild(el("span", "pr-num", "(" + pad2(i + 1) + ")"));
      li.appendChild(el("h3", "", p.title));
      if (p.text) li.appendChild(el("p", "", p.text));
      grid.appendChild(li);
    });
  })();

  (function buildNotes() {
    var grid = $("notesGrid");
    grid.textContent = "";
    NOTES.forEach(function (item, i) {
      var col = el("div", "note-col reveal");
      col.style.setProperty("--d", (i * 0.06) + "s");
      var head = el("div", "note-head");
      head.appendChild(el("h3", "", item.label));
      head.appendChild(el("span", "note-idx", pad2(i + 1)));
      col.appendChild(head);
      if (Array.isArray(item.tags)) {
        var ul = el("ul", "note-tags");
        item.tags.forEach(function (t) { ul.appendChild(el("li", "", t)); });
        col.appendChild(ul);
      } else if (item.text) {
        col.appendChild(el("p", "", item.text));
        if (item.sub) col.appendChild(el("p", "note-sub", item.sub));
      }
      grid.appendChild(col);
    });
  })();

  (function initOtherProjects() {
    var ul = $("otherList");
    if (!ul) return;
    ul.classList.add("rule-reveal");
    Array.prototype.forEach.call(ul.children, function (li, i) {
      li.classList.add("reveal");
      li.style.setProperty("--d", (i * 0.06) + "s");
    });
  })();

  // Decode email on interaction and handle copy feedback
  function decodeEmail(b64) {
    try { return atob(b64).split("").reverse().join(""); } catch (e) { return ""; }
  }

  function armMail(a) {
    if (a.getAttribute("data-armed")) return;
    var m = decodeEmail(a.getAttribute("data-mail") || "");
    if (m && m.indexOf("@") > 0) { a.setAttribute("href", "mailto:" + m); a.setAttribute("data-armed", "1"); }
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-mail]"), function (a) {
    ["pointerenter", "focus", "touchstart"].forEach(function (ev) {
      a.addEventListener(ev, function () { armMail(a); }, { passive: true });
    });
    a.addEventListener("click", function () { armMail(a); });
  });

  var copyBtn = $("copyBtn");
  var copyIcon = $("copyIcon");
  var copyLabel = $("copyLabel");
  var copyTimer = 0;

  function setCopyVisual(iconWrap, copied) {
    if (!iconWrap) return;
    iconWrap.textContent = "";
    iconWrap.appendChild((copied ? CHECK : COPY).cloneNode(true));
    iconWrap.classList.toggle("pop", !!copied && !calm);
  }

  setCopyVisual(copyIcon, false);
  copyBtn.addEventListener("click", function () {
    var m = decodeEmail(copyBtn.getAttribute("data-mail-copy") || "");
    if (!m) return;
    clearTimeout(copyTimer);
    copyText(m, "Email copied", function (ok) {
      if (!ok) return;
      setCopyVisual(copyIcon, true);
      copyLabel.textContent = "Copied";
      copyTimer = setTimeout(function () {
        setCopyVisual(copyIcon, false);
        copyLabel.textContent = "Copy email";
      }, 2000);
    });
  });

  // Split hero headline and subtitle into animatable spans
  var heroTitleEl = $("heroTitle");
  var heroSubEl = document.querySelector(".hero-sub");
  var heroLetters = [];
  if (!calm && heroTitleEl) {
    var lineEls = heroTitleEl.querySelectorAll(".hero-line");
    var fullName = [];
    var charIdx = 0;
    Array.prototype.forEach.call(lineEls, function (line) {
      var text = line.textContent;
      fullName.push(text);
      line.textContent = "";
      line.classList.add("split");
      line.setAttribute("aria-hidden", "true");
      text.split("").forEach(function (chr, li) {
        var ch = el("span", "ch", chr);
        ch.style.setProperty("--i", String(charIdx++));
        line.appendChild(ch);
        if (li > 0) heroLetters.push({ el: ch, x: 0, y: 0, w: 400, wr: 400 });
      });
    });
    heroTitleEl.setAttribute("aria-label", fullName.join(" "));
  }

  if (!calm && heroSubEl) {
    var subWords = heroSubEl.textContent.trim().split(/\s+/);
    heroSubEl.textContent = "";
    heroSubEl.classList.add("split");
    subWords.forEach(function (word, i) {
      var mask = el("span", "hw");
      var inner = el("span", "hwi", word);
      inner.style.setProperty("--i", String(i));
      mask.appendChild(inner);
      heroSubEl.appendChild(mask);
      if (i < subWords.length - 1) heroSubEl.appendChild(document.createTextNode(" "));
    });
  }

  // Split about headline into words for scroll fade
  var aboutLineEl = $("aboutLine");
  var scrubWords = [];
  if (!calm && aboutLineEl) {
    var aboutWords = aboutLineEl.textContent.trim().split(/\s+/);
    aboutLineEl.textContent = "";
    aboutWords.forEach(function (w, i) {
      var sp = el("span", "sw", w);
      aboutLineEl.appendChild(sp);
      scrubWords.push(sp);
      if (i < aboutWords.length - 1) aboutLineEl.appendChild(document.createTextNode(" "));
    });
    aboutLineEl.classList.add("scrub-ready");
  }

  // Hero parallax, word reveal, and active nav indicator
  var topbar = $("topbar");
  var primaryNav = $("primaryNav");
  var heroCopy = $("heroCopy");
  var heroIndexWrap = $("heroIndexWrap");
  var floatTop = $("floatTop");
  var floatPct = $("floatPct");
  var navLinks = Array.prototype.slice.call(primaryNav.querySelectorAll("a"));
  var navTargets = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  var navInd = null;
  var activeIdx = -1;
  var lastPct = -1;
  var scrollQueued = false;

  function heroOffset(sy, vh) {
    return Math.min(sy, vh * 1.1) * 0.055;
  }

  if (floatTop) {
    floatTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    });
  }

  if (!calm && navLinks.length > 0) {
    navInd = el("span", "nav-ind");
    navInd.setAttribute("aria-hidden", "true");
    primaryNav.appendChild(navInd);
    primaryNav.classList.add("has-ind");
  }

  function placeIndicator(instant) {
    if (!navInd) return;
    if (activeIdx < 0 || !navLinks[activeIdx]) {
      navInd.classList.remove("show");
      return;
    }
    var navRect = primaryNav.getBoundingClientRect();
    var linkRect = navLinks[activeIdx].getBoundingClientRect();
    if (!linkRect.width) return;
    if (instant) navInd.style.transition = "none";
    navInd.style.width = linkRect.width.toFixed(1) + "px";
    navInd.style.transform = "translate3d(" + (linkRect.left - navRect.left).toFixed(1) + "px,0,0)";
    navInd.classList.add("show");
    if (instant) {
      void navInd.offsetWidth;
      navInd.style.transition = "";
    }
  }

  function onScrollFrame() {
    scrollQueued = false;
    var y = window.scrollY;
    var vh = window.innerHeight || 800;
    var docH = document.documentElement.scrollHeight;
    var maxS = Math.max(0, docH - vh);
    var ratio = maxS > 0 ? Math.min(1, Math.max(0, y / maxS)) : 0;
    var pct = Math.round(ratio * 100);

    topbar.classList.toggle("scrolled", y > 36);
    if (pct !== lastPct) {
      lastPct = pct;
      if (floatPct) floatPct.textContent = pct + "%";
    }
    if (floatTop) floatTop.classList.toggle("show", y > 320);

    if (!calm) {
      if (y < vh * 1.1) {
        if (heroCopy) heroCopy.style.transform = "translate3d(0," + heroOffset(y, vh).toFixed(1) + "px,0)";
        if (heroIndexWrap) heroIndexWrap.style.transform = "translate3d(0," + (y * 0.03).toFixed(1) + "px,0)";
      }
      if (scrubWords.length > 0 && aboutLineEl) {
        var ar = aboutLineEl.getBoundingClientRect();
        var prog = Math.max(0, Math.min(1, (vh * 0.88 - ar.top) / (vh * 0.55 + ar.height * 0.55)));
        var lit = prog * scrubWords.length;
        for (var wi = 0; wi < scrubWords.length; wi++) {
          scrubWords[wi].style.opacity = Math.max(0.16, Math.min(1, 0.16 + (lit - wi) * 0.84)).toFixed(2);
        }
      }
    }

    var probe = y + vh * 0.35;
    var cur = -1;
    navTargets.forEach(function (sec, i) { if (sec && sec.offsetTop <= probe) cur = i; });
    if (docH > vh && y + vh >= docH - 4) cur = navTargets.length - 1;

    if (cur !== activeIdx) {
      var first = activeIdx < 0;
      activeIdx = cur;
      navLinks.forEach(function (a, i) {
        var on = i === cur;
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
      placeIndicator(first);
    }
  }

  function queueScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(onScrollFrame);
  }

  window.addEventListener("scroll", queueScroll, { passive: true });
  window.addEventListener("resize", function () { placeIndicator(true); queueScroll(); });
  onScrollFrame();

  // Pointer-proximity font-weight swell on headline letters (matches commit 25e2123)
  if (!calm && fine && heroLetters.length > 0) {
    var BASE_W = 400, PEAK_W = 540;
    var M = { px: 0, py: 0, inside: false, intro: false, run: false, radius: 120 };

    function measureHeroLetters() {
      if (!heroTitleEl) return;
      M.radius = (parseFloat(getComputedStyle(heroTitleEl).fontSize) || 120) * 0.9;
      if (!M.intro) return;
      var sy = window.scrollY;
      var off = heroOffset(sy, window.innerHeight || 800);
      heroLetters.forEach(function (it) {
        var b = it.el.getBoundingClientRect();
        it.x = b.left + b.width / 2;
        it.y = b.top + sy - off + b.height / 2;
      });
    }

    function motionFrame() {
      M.run = false;
      var busy = false;
      var sy = window.scrollY;
      var vh = window.innerHeight || 800;
      var off = heroOffset(sy, vh);
      var active = M.inside && sy < vh;

      for (var i = 0; i < heroLetters.length; i++) {
        var it = heroLetters[i];
        var tg = BASE_W;
        if (active) {
          var d = Math.hypot(M.px - it.x, M.py - (it.y - sy + off));
          var k = Math.max(0, 1 - d / M.radius);
          tg = BASE_W + (PEAK_W - BASE_W) * k * k * (3 - 2 * k);
        }
        it.w += (tg - it.w) * 0.14;
        if (Math.abs(tg - it.w) > 0.4) {
          busy = true;
        } else {
          it.w = tg;
        }
        var rw = Math.round(it.w / 8) * 8;
        if (rw !== it.wr) {
          it.el.style.fontWeight = String(rw);
          it.wr = rw;
        }
      }

      if (busy) kickMotion();
    }

    function kickMotion() {
      if (!M.run) {
        M.run = true;
        requestAnimationFrame(motionFrame);
      }
    }

    function enableHeroMeasure() {
      if (M.intro) return;
      M.intro = true;
      measureHeroLetters();
      kickMotion();
    }

    heroLetters[heroLetters.length - 1].el.addEventListener("animationend", enableHeroMeasure, { once: true });
    setTimeout(enableHeroMeasure, 1900);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { measureHeroLetters(); });
    }

    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      M.px = e.clientX;
      M.py = e.clientY;
      M.inside = true;
      kickMotion();
    }, { passive: true });
    root.addEventListener("mouseleave", function () { M.inside = false; kickMotion(); });
    window.addEventListener("resize", function () { measureHeroLetters(); kickMotion(); });
  }

  // Magnetic pointer pull on primary buttons and icon controls
  function bindMagnetic(node, strength) {
    if (calm || !fine || !node) return;
    node.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = node.getBoundingClientRect();
      var dx = Math.max(-6, Math.min(6, (e.clientX - (r.left + r.width / 2)) * strength));
      var dy = Math.max(-6, Math.min(6, (e.clientY - (r.top + r.height / 2)) * strength));
      node.style.setProperty("--tx", dx.toFixed(1) + "px");
      node.style.setProperty("--ty", dy.toFixed(1) + "px");
    });
    node.addEventListener("pointerleave", function () {
      node.style.removeProperty("--tx");
      node.style.removeProperty("--ty");
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll(".pill"), function (p) { bindMagnetic(p, 0.14); });

  // Subtle 3D tilt and cursor spotlight on project cards
  function bindCardTilt(card) {
    if (calm || !fine || !card) return;
    card.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "touch") return;
      card.classList.add("tilting");
    });
    card.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = card.getBoundingClientRect();
      var x = e.clientX - r.left;
      var y = e.clientY - r.top;
      var u = r.width ? x / r.width : 0.5;
      var v = r.height ? y / r.height : 0.5;
      card.style.setProperty("--mx", x.toFixed(1) + "px");
      card.style.setProperty("--my", y.toFixed(1) + "px");
      card.style.setProperty("--rx", ((0.5 - v) * 5.5).toFixed(2) + "deg");
      card.style.setProperty("--ry", ((u - 0.5) * 6.5).toFixed(2) + "deg");
    });
    function resetTilt() {
      card.classList.remove("tilting");
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    }
    card.addEventListener("pointerleave", resetTilt);
    card.addEventListener("pointercancel", resetTilt);
  }

  // Project detail dialog, focus trap, and hash deep-linking
  var sheetWrap = $("sheetWrap");
  var sheet = $("sheet");
  var sheetClose = $("sheetClose");
  sheetClose.appendChild(CLOSE.cloneNode(true));
  var bgNodes = [topbar, $("main"), $("siteFooter"), floatTop].filter(Boolean);
  var lastFocused = null;
  var closeTimer = 0;
  var activeItems = [];

  function setBackgroundInert(on) {
    bgNodes.forEach(function (node) {
      if (on) {
        if ("inert" in node) node.inert = true;
        node.setAttribute("aria-hidden", "true");
      } else {
        if ("inert" in node) node.inert = false;
        node.removeAttribute("aria-hidden");
      }
    });
  }

  function deepLinkFor(item) {
    var base = window.location.protocol === "file:" ? SITE_URL : window.location.href.split("#")[0];
    return base + "#project=" + encodeURIComponent(item.slug);
  }

  function updateHash(slug) {
    try {
      if (!window.history || !window.history.replaceState) return;
      var base = window.location.href.split("#")[0];
      window.history.replaceState(null, "", slug ? base + "#project=" + encodeURIComponent(slug) : base);
    } catch (e) {}
  }

  function openSheet(item, idx, skipHash) {
    clearTimeout(closeTimer);
    if (sheetWrap.hidden) lastFocused = document.activeElement;

    var parts = [pad2(idx + 1), item.label || "Major Project"];
    if (item.year) parts.push(item.year);
    $("sheetMeta").textContent = parts.join(" · ");
    $("sheetTitle").textContent = item.title;
    $("sheetDesc").textContent = item.summary || "View the repository on GitHub for source code, updates, and documentation.";

    var caseEl = $("sheetCase");
    caseEl.textContent = "";
    var hasCase = false;
    function addCaseBlock(heading, bodyText, itemsList) {
      var blk = el("div", "sc-block");
      blk.appendChild(el("h4", "", heading));
      if (itemsList) {
        var ul = el("ul");
        itemsList.forEach(function (it) { ul.appendChild(el("li", "", it)); });
        blk.appendChild(ul);
      } else {
        blk.appendChild(el("p", "", bodyText));
      }
      caseEl.appendChild(blk);
      hasCase = true;
    }
    if (item.problem) addCaseBlock("Problem", item.problem, null);
    if (item.solution) addCaseBlock("Approach", item.solution, null);
    if (Array.isArray(item.highlights) && item.highlights.length > 0) addCaseBlock("Highlights", "", item.highlights);
    caseEl.hidden = !hasCase;

    var statsEl = $("sheetStats");
    var stats = [];
    if (item.stars > 0) stats.push("★ " + item.stars);
    if (item.forks > 0) stats.push("⑂ " + item.forks);
    if (item.updated) stats.push("Updated " + item.updated);
    if (stats.length > 0) {
      statsEl.textContent = stats.join("  ·  ");
      statsEl.hidden = false;
    } else {
      statsEl.hidden = true;
    }

    var tagsEl = $("sheetTags");
    tagsEl.textContent = "";
    if (Array.isArray(item.tags) && item.tags.length > 0) {
      item.tags.forEach(function (t) { tagsEl.appendChild(el("li", "", t)); });
      tagsEl.hidden = false;
    } else {
      tagsEl.hidden = true;
    }

    var act = $("sheetActions");
    act.textContent = "";
    var live = safeUrl(item.liveUrl);
    var src = safeUrl(item.sourceUrl);
    if (live) act.appendChild(makeLink(live, item.liveLabel || "Visit live ↗", "pill pill-solid", true));
    if (src) act.appendChild(makeLink(src, "Source on GitHub ↗", live ? "pill pill-ghost" : "pill pill-solid", true));

    var cp = el("button", "pill pill-ghost");
    cp.type = "button";
    var cpIc = el("span", "btn-ic");
    cpIc.setAttribute("aria-hidden", "true");
    setCopyVisual(cpIc, false);
    var cpLbl = el("span", "", "Copy link");
    cp.appendChild(cpIc);
    cp.appendChild(cpLbl);
    cp.addEventListener("click", function () {
      copyText(deepLinkFor(item), "Link copied", function (ok) {
        if (!ok) return;
        setCopyVisual(cpIc, true);
        cpLbl.textContent = "Copied";
        setTimeout(function () { setCopyVisual(cpIc, false); cpLbl.textContent = "Copy link"; }, 2000);
      });
    });
    act.appendChild(cp);
    Array.prototype.forEach.call(act.querySelectorAll(".pill"), function (p) { bindMagnetic(p, 0.14); });

    setBackgroundInert(true);
    sheetWrap.hidden = false;
    document.body.style.overflow = "hidden";
    if (!skipHash) updateHash(item.slug);
    requestAnimationFrame(function () {
      sheetWrap.classList.add("open");
      sheetClose.focus();
    });
  }

  function closeSheet() {
    if (sheetWrap.hidden) return;
    sheetWrap.classList.remove("open");
    document.body.style.overflow = "";
    setBackgroundInert(false);
    updateHash("");
    closeTimer = setTimeout(function () {
      sheetWrap.hidden = true;
      if (lastFocused && lastFocused.focus && document.body && document.body.contains(lastFocused)) {
        lastFocused.focus();
      }
    }, calm ? 0 : 280);
  }

  sheetClose.addEventListener("click", closeSheet);
  $("sheetBackdrop").addEventListener("click", closeSheet);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!sheetWrap.hidden) { closeSheet(); return; }
      if (menuOpen) { setMenu(false); menuBtn.focus(); return; }
    }
    if (e.key === "Tab" && !sheetWrap.hidden) {
      var focusable = Array.prototype.slice.call(
        sheet.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter(function (n) { return !n.hidden; });
      if (focusable.length === 0) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  function checkDeepLink() {
    var hash = window.location.hash || "";
    var match = hash.match(/^#project=([a-z0-9-]+)$/i);
    if (!match) return;
    var slug = decodeURIComponent(match[1]).toLowerCase();
    for (var i = 0; i < activeItems.length; i++) {
      if (activeItems[i].slug === slug) {
        openSheet(activeItems[i], i, true);
        return;
      }
    }
  }

  // Merge GitHub repo metadata with local project data
  function normalizeKey(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function mergeProjects(repos) {
    var byExact = {};
    var byNorm = {};
    (Array.isArray(repos) ? repos : []).forEach(function (r) {
      if (!r || !r.name) return;
      byExact[r.name.toLowerCase()] = r;
      byNorm[normalizeKey(r.name)] = r;
    });

    return PROJECTS.map(function (p) {
      var key = String(p.repo || p.title).toLowerCase();
      var m = byExact[key] || byNorm[normalizeKey(key)] || null;
      var tags = Array.isArray(p.tags) && p.tags.length > 0 ? p.tags.slice() : [];
      if (tags.length === 0 && m) {
        if (m.language) tags.push(m.language);
        if (Array.isArray(m.topics)) {
          m.topics.slice(0, 3).forEach(function (t) {
            if (tags.indexOf(t) < 0) tags.push(t);
          });
        }
      }
      var rawDate = m && (m.pushed_at || m.updated_at) ? (m.pushed_at || m.updated_at) : "";
      var year = p.year || (rawDate ? String(new Date(rawDate).getFullYear()) : "");
      var updated = "";
      if (rawDate) {
        try { updated = new Intl.DateTimeFormat("en", { year: "numeric", month: "short" }).format(new Date(rawDate)); } catch (e) {}
      }
      return {
        title: p.title,
        slug: slugify(p.slug || p.repo || p.title),
        label: p.label || "Major Project",
        year: year,
        updated: updated,
        stars: m ? (m.stargazers_count || 0) : 0,
        forks: m ? (m.forks_count || 0) : 0,
        summary: p.summary || (m && m.description) || "",
        problem: p.problem || "",
        solution: p.solution || "",
        highlights: Array.isArray(p.highlights) ? p.highlights : [],
        tags: tags,
        sourceUrl: (m && m.html_url) || p.sourceUrl || "",
        liveUrl: p.liveUrl || (m && m.homepage) || "",
        liveLabel: p.liveLabel || ""
      };
    });
  }

  var revealObserver = null;
  function observeReveals() {
    var nodes = document.querySelectorAll(".reveal:not(.in), .rule-reveal:not(.in)");
    if (calm || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(nodes, function (n) { n.classList.add("in"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add("in");
          revealObserver.unobserve(en.target);
        });
      }, { threshold: 0.1 });
    }
    Array.prototype.forEach.call(nodes, function (n) { revealObserver.observe(n); });
  }

  function renderProjects(items) {
    activeItems = items;
    var heroIndex = $("heroIndex");
    var workList = $("workList");
    $("heroCount").textContent = pad2(items.length);
    heroIndex.textContent = "";
    workList.textContent = "";

    items.forEach(function (item, idx) {
      var hiLi = el("li", "reveal");
      hiLi.style.setProperty("--d", (0.24 + idx * 0.07) + "s");
      var hiBtn = el("button");
      hiBtn.type = "button";
      hiBtn.appendChild(el("span", "hi-num", pad2(idx + 1)));
      hiBtn.appendChild(el("span", "hi-name", item.title));
      var hiArr = el("span", "hi-arr", "↗");
      hiArr.setAttribute("aria-hidden", "true");
      hiBtn.appendChild(hiArr);
      hiBtn.addEventListener("click", function () { openSheet(item, idx); });
      hiLi.appendChild(hiBtn);
      heroIndex.appendChild(hiLi);

      var card = el("button", "pcard reveal");
      card.type = "button";
      card.style.setProperty("--d", (idx * 0.06) + "s");

      var grid = el("span", "pc-grid");
      grid.appendChild(el("span", "pc-num", pad2(idx + 1)));

      var head = el("span", "pc-head");
      var kicker = item.label + (item.year ? " · " + item.year : "");
      head.appendChild(el("span", "pc-kicker", kicker));
      head.appendChild(el("span", "pc-title", item.title));
      grid.appendChild(head);

      var body = el("span", "pc-body");
      if (item.summary) body.appendChild(el("span", "pc-summary", item.summary));
      if (item.tags.length > 0) {
        var tagWrap = el("span", "pc-tags");
        item.tags.forEach(function (t) { tagWrap.appendChild(el("span", "pc-tag", t)); });
        body.appendChild(tagWrap);
      }
      grid.appendChild(body);

      var right = el("span", "pc-right");
      right.appendChild(el("span", "pc-peek", "Details"));
      var arr = el("span", "pc-arr", "↗");
      arr.setAttribute("aria-hidden", "true");
      right.appendChild(arr);
      grid.appendChild(right);

      card.appendChild(grid);
      card.addEventListener("click", function () { openSheet(item, idx); });
      bindCardTilt(card);
      workList.appendChild(card);
    });

    observeReveals();
    onScrollFrame();
  }

  // Render from cache first, then refresh from GitHub API
  var staleRaw = lsGet(CACHE_KEY) || ssGet(CACHE_KEY);
  var freshCache = false;
  if (staleRaw) {
    try {
      var parsed = JSON.parse(staleRaw);
      if (parsed && Array.isArray(parsed.repos)) {
        renderProjects(mergeProjects(parsed.repos));
        freshCache = !!(parsed.ts && (Date.now() - parsed.ts < CACHE_TTL_MS));
      } else {
        renderProjects(mergeProjects([]));
      }
    } catch (e) {
      renderProjects(mergeProjects([]));
    }
  } else {
    renderProjects(mergeProjects([]));
  }
  checkDeepLink();

  if (!freshCache) {
    fetch("https://api.github.com/users/" + encodeURIComponent(USERNAME) + "/repos?per_page=100&sort=updated", {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
      .then(function (repos) {
        if (Array.isArray(repos)) {
          var payload = JSON.stringify({ ts: Date.now(), repos: repos });
          ssSet(CACHE_KEY, payload);
          lsSet(CACHE_KEY, payload);
          renderProjects(mergeProjects(repos));
          if (!sheetWrap.hidden) {
            var curHash = window.location.hash || "";
            var hm = curHash.match(/^#project=([a-z0-9-]+)$/i);
            if (hm) {
              var slug = decodeURIComponent(hm[1]).toLowerCase();
              for (var i = 0; i < activeItems.length; i++) {
                if (activeItems[i].slug === slug) { openSheet(activeItems[i], i, true); break; }
              }
            }
          }
        }
      })
      .catch(function () {});
  }
})();
