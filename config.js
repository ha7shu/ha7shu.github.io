/*
 * Portfolio configuration for ha7shu.github.io
 * Pre-populated from github.com/ha7shu (no location or clock included).
 */
window.PORTFOLIO = {
  githubUsername: "ha7shu",
  siteUrl: "https://ha7shu.github.io",
  firstName: "Harsh",
  lastName: "Sharma",
  eyebrow: "@ha7shu · Linux & Web",
  status: "Maintaining waysaver",
  tagline: "Computer Science graduate building practical tools, bots, and web apps for Linux and the web.",

  // About statement and supporting paragraph.
  aboutLine: "I’m Harsh Sharma — building practical, lightweight software for Linux and the web.",
  aboutExtra: "I work mostly with fundamentals—C, C++, Linux, and Shell—alongside JavaScript, TypeScript, and Rust. Outside of code, puzzles, music, and staying active keep me grounded in things that reward patience.",

  // 3-column summary beneath About (verified from github.com/ha7shu/ha7shu).
  notes: [
    {
      label: "Languages",
      text: "C, C++, JavaScript, TypeScript, Python, Rust, HTML/CSS, and Bash/Zsh."
    },
    {
      label: "Tools & Environment",
      text: "Linux, Git, Node.js, SQLite, WebSockets, and Wayland protocols."
    },
    {
      label: "What I’m working on",
      text: "Maintaining waysaver (compositor reports and PRs welcome) and preparing to contribute fixes and docs to open source."
    }
  ],

  // Compact numbered approach section (02 · Approach).
  principles: [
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
  ],

  // Horizontal marquee: real languages & tools from github.com/ha7shu/ha7shu.
  marquee: [
    "Rust",
    "TypeScript",
    "JavaScript",
    "C",
    "C++",
    "Python",
    "Bash / Zsh",
    "HTML / CSS",
    "Linux",
    "Wayland",
    "Node.js",
    "SQLite",
    "Git"
  ],

  // Major projects (enriched live from GitHub API for stars/forks/updated date).
  projects: [
    {
      title: "waysaver",
      slug: "waysaver",
      repo: "waysaver",
      label: "Rust · Wayland",
      year: "2026",
      summary: "A small, native Wayland screensaver and clock in Rust with four vector faces, interactive terminal previews, and ~2.6 MB Linux release binaries.",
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
      summary: "Private two-player Bingo over WebSockets with 6-character invite rooms, hidden opponent boards, room chat, reconnect support, and a paper-and-ink UI.",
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
      summary: "Serverless Telegram dictionary bot with structured definitions, Hindi meanings, inline lookup, SQLite chat history, and dependency-free PDF export.",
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
  ],

  // Compact supporting builds index (verified from github.com/ha7shu/ha7shu).
  otherProjects: [
    {
      title: "mrscd",
      stack: "TypeScript",
      description: "Telegram bot built with grammY for converting between plain text and International Morse code, with inline mode and auto-detection.",
      url: "https://github.com/ha7shu/mrscd",
      liveUrl: "https://t.me/mrscdbot"
    },
    {
      title: "manjaro-zsh",
      stack: "Shell",
      description: "Portable Manjaro Zsh configuration and Powerlevel10k setup with an install script that leaves system files untouched.",
      url: "https://github.com/ha7shu/manjaro-zsh"
    },
    {
      title: "matrix",
      stack: "C",
      description: "Lightweight C program implementing core matrix operations like transpose, determinant, addition, and multiplication.",
      url: "https://github.com/ha7shu/matrix"
    }
  ],

  // Contact line beneath "Let's talk."
  contactLine: "Open to interesting ideas, compositor reports on waysaver, and collaborations.",

  // Reversed base64 email address (kept out of raw HTML).
  encodedEmail: "bW9jLmxpYW1nQDY5ODlhbXJhaHN1aHNyYWg=",

  // Optional extra links: [{ label: "X", url: "https://x.com/..." }]
  socials: []
};
