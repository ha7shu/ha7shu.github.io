(function () {
  "use strict";

  var cfg = window.PORTFOLIO || {};
  var root = document.documentElement;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };

  var USERNAME = (cfg.githubUsername || "ha7shu").trim();
  var SITE_URL = (cfg.siteUrl || "https://ha7shu.github.io").replace(/\/$/, "");
  var CACHE_KEY = "gh_major_projects_v5_" + USERNAME.toLowerCase();
  var CACHE_TTL_MS = 20 * 60 * 1000;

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

  /* ---------- UI Icons ---------- */
  var IA = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" };
  var SUN = svgEl("svg", IA, [["circle", { cx: 12, cy: 12, r: 4 }], ["path", { d: "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" }]]);
  var MOON = svgEl("svg", IA, [["path", { d: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" }]]);
  var MENU = svgEl("svg", IA, [["path", { d: "M4 8h16M4 16h16" }]]);
  var CLOSE = svgEl("svg", IA, [["path", { d: "M6 6l12 12M18 6L6 18" }]]);
  var COPY = svgEl("svg", IA, [["rect", { x: 9, y: 9, width: 11, height: 11, rx: 2 }], ["path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" }]]);
  var CHECK = svgEl("svg", IA, [["path", { d: "M20 6L9 17l-5-5" }]]);

  /* ---------- Theme Toggle ---------- */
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

  /* ---------- Narrow-Mobile Nav Drawer ---------- */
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

  /* ---------- Toast & Copy Helper ---------- */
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

  /* ---------- Populate Config Content ---------- */
  $("year").textContent = String(new Date().getFullYear());
  if (cfg.firstName) $("heroFirst").textContent = cfg.firstName;
  if (cfg.lastName) $("heroLast").textContent = cfg.lastName;
  if (cfg.eyebrow) $("heroEyebrow").textContent = cfg.eyebrow;
  if (cfg.tagline) $("heroTagline").textContent = cfg.tagline;
  if (cfg.status) $("heroStatus").textContent = cfg.status;
  if (cfg.aboutLine) $("aboutLine").textContent = cfg.aboutLine;
  if (cfg.aboutExtra) $("aboutExtra").textContent = cfg.aboutExtra;
  if (cfg.contactLine) $("contactLine").textContent = cfg.contactLine;

  // Skills marquee (duplicate only when animating; clean wrapped row under reduced motion)
  (function buildMarquee() {
    var words = Array.isArray(cfg.marquee) && cfg.marquee.length > 0
      ? cfg.marquee
      : ["HTML", "CSS", "JavaScript", "UI Craft", "Accessibility", "Git"];
    var track = $("marqueeTrack");
    track.textContent = "";
    [0, 1].forEach(function (copyIdx) {
      words.forEach(function (w) {
        var sp = el("span", "", w);
        var sep = el("i", "", "·");
        sep.setAttribute("aria-hidden", "true");
        if (copyIdx === 1) {
          sp.setAttribute("data-dup", "true");
          sp.setAttribute("aria-hidden", "true");
          sep.setAttribute("data-dup", "true");
        }
        track.appendChild(sp);
        track.appendChild(sep);
      });
    });
    if (!calm) track.classList.add("looping");
  })();

  // Approach principles
  (function buildPrinciples() {
    var list = Array.isArray(cfg.principles) ? cfg.principles.filter(function (p) { return p && p.title; }) : [];
    var grid = $("principlesGrid");
    grid.textContent = "";
    list.forEach(function (p, i) {
      var li = el("li", "pr-item reveal rule-reveal");
      li.style.setProperty("--d", (i % 2) * 0.06 + "s");
      li.appendChild(el("span", "pr-num", "(" + pad2(i + 1) + ")"));
      li.appendChild(el("h3", "", p.title));
      if (p.text) li.appendChild(el("p", "", p.text));
      grid.appendChild(li);
    });
  })();

  // 3-column About notes
  (function buildNotes() {
    var list = Array.isArray(cfg.notes) ? cfg.notes.filter(function (n) { return n && n.label && n.text; }) : [];
    var grid = $("notesGrid");
    grid.textContent = "";
    list.forEach(function (item, i) {
      var col = el("div", "note-col reveal");
      col.style.setProperty("--d", (i * 0.06) + "s");
      col.appendChild(el("h3", "", item.label));
      col.appendChild(el("p", "", item.text));
      grid.appendChild(col);
    });
  })();

  // Compact supporting builds index
  (function buildOtherProjects() {
    var list = Array.isArray(cfg.otherProjects) ? cfg.otherProjects.filter(function (p) { return p && p.title; }) : [];
    var wrap = $("otherWrap");
    var ul = $("otherList");
    if (!list.length) { wrap.hidden = true; return; }
    ul.classList.add("rule-reveal");
    ul.textContent = "";
    list.forEach(function (p, i) {
      var li = el("li", "reveal");
      li.style.setProperty("--d", (i * 0.06) + "s");
      var href = safeUrl(p.url || p.liveUrl);
      var a = makeLink(href || "#work", "", "", !!href);
      a.appendChild(el("span", "ot-name", p.title));
      a.appendChild(el("span", "ot-desc", p.description || ""));
      a.appendChild(el("span", "ot-stack", p.stack || ""));
      var arr = el("span", "ot-arr", "↗");
      arr.setAttribute("aria-hidden", "true");
      a.appendChild(arr);
      li.appendChild(a);
      ul.appendChild(li);
    });
    wrap.hidden = false;
  })();

  // Extra socials
  if (Array.isArray(cfg.socials) && cfg.socials.length > 0) {
    var extra = $("extraSocials");
    cfg.socials.forEach(function (s) {
      var href = safeUrl(s && s.url);
      if (!href || !s.label) return;
      extra.appendChild(el("span", "sep", "·"));
      extra.appendChild(makeLink(href, s.label + " ↗", "copy-link", true));
    });
  }

  /* ---------- Email Obfuscation & Copy Icon Feedback ---------- */
  function decodeEmail(b64) {
    try { return atob(b64).split("").reverse().join(""); } catch (e) { return ""; }
  }

  function armMail(a) {
    if (a.getAttribute("data-armed")) return;
    var m = decodeEmail(cfg.encodedEmail || a.getAttribute("data-mail") || "");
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
    var m = decodeEmail(cfg.encodedEmail || copyBtn.getAttribute("data-mail-copy") || "");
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

  /* ---------- Word-by-Word Scroll Reveal for About Statement ---------- */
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

  /* ---------- Scroll Progress, Word Reveal, Sliding Nav Indicator & Bottom-of-Page Active State ---------- */
  var topbar = $("topbar");
  var primaryNav = $("primaryNav");
  var heroCopy = $("heroCopy");
  var heroIndexWrap = $("heroIndexWrap");
  var progressBar = $("progressBar");
  var floatTop = $("floatTop");
  var floatPct = $("floatPct");
  var navLinks = Array.prototype.slice.call(primaryNav.querySelectorAll("a"));
  var navTargets = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  var navInd = null;
  var activeIdx = -1;
  var lastPct = -1;
  var scrollQueued = false;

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
    if (progressBar) progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    if (pct !== lastPct) {
      lastPct = pct;
      if (floatPct) floatPct.textContent = pct + "%";
    }
    if (floatTop) floatTop.classList.toggle("show", y > 320);

    if (!calm) {
      if (y < vh * 1.1) {
        if (heroCopy) heroCopy.style.transform = "translate3d(0," + (y * 0.055).toFixed(1) + "px,0)";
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

  /* ---------- Accessible Project Detail Sheet (inert + focus trap + deep-linking) ---------- */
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

    // Optional mini case-study blocks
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

  /* ---------- Major Projects + Stale-While-Revalidate GitHub Enrichment ---------- */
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

    var list = Array.isArray(cfg.projects) ? cfg.projects.filter(function (p) { return p && p.title; }) : [];
    return list.map(function (p) {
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
      workList.appendChild(card);
    });

    observeReveals();
    onScrollFrame();
  }

  // Upgrade static HTML fallback immediately, then hydrate from cache / GitHub API.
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
