# Harsh Sharma

Minimal, type-led portfolio for [ha7shu.github.io](https://ha7shu.github.io) featuring **waysaver**, **Bingo**, and **def1nitionbot** (plus **mrscd**, **manjaro-zsh**, and **matrix** under *More builds*). Plain HTML, CSS, and JavaScript—no frameworks, no bundler, no build step.

## Highlights

- Shape-free editorial typography (`DM Serif Display`, `Fraunces` italic, `Inter`, and `Geist Mono`) with light/dark theme toggle, faint hero dot-grid texture, `§` section dividers, and matching `404.html` + `og-image.png`
- Static HTML fallbacks for all projects and the real-stack marquee so content is readable without JavaScript
- Layered subtle animations (staggered entrances, drawn hairline rules and headline underline, gentle hero scroll parallax, card sheen sweep & `Details` peek, pop-in copy check, theme icon spin, floating back-to-top chip, and full `prefers-reduced-motion` support)
- Accessible project detail sheet (`inert` background, focus trap, `Esc` keycap hint, `#project=...` deep-linking, `problem`/`solution`/`highlights` blocks, and GitHub stale-while-revalidate caching)
- Narrow-mobile navigation drawer, 2px top reading-progress hairline, obfuscated email, and strict `<meta>` CSP (`script-src 'self'`)

## Customize

Edit [`config.js`](config.js) to update `marquee` skills, project summaries/case-study fields/tags/live URLs, `otherProjects`, `principles`, `notes`, `status`, `aboutExtra`, or extra `socials`.

## Local preview

Open `index.html` directly, or run `python3 -m http.server 8000`.

## License

Released under the [MIT License](LICENSE).
