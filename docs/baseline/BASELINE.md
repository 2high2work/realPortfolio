# Phase 0 baseline

> Measured 2026-12-10 on branch `revamp/phase-0-baseline`. The application code was identical to `565dc65` ("Minimum mode"), the commit deployed to production at the time.
> Plan: [`docs/REVAMP_PLAN.md`](../REVAMP_PLAN.md), tasks 0.7 and 0.8. Finding IDs such as A11Y-03 refer to §2 of the plan.

These numbers are the reference point for the revamp. Violations recorded here were **not fixed** in Phase 0; only dead code and repository hygiene changed.

## 1. Environment

| Item | Value |
|---|---|
| Machine | GitHub Codespace, Linux x86_64, 2 vCPU, **no GPU** |
| Node / npm | 24.22.2 / 11.19.1 |
| Browser | Chrome for Testing 159.0.8154.6 (installed by Playwright) |
| Playwright | 1.65.2 |
| axe-core | 4.14.1 (via `@axe-core/playwright`) |
| Lighthouse | 13.8.0 (via `@lhci/cli` 0.17), simulated throttling |
| Server | `vite preview` serving the production build (gzip on) |

## 2. How to reproduce

```bash
npm ci
npx playwright install --with-deps chromium

# Screenshots and axe results (30 captures: 5 URLs x 2 languages x 3 viewports)
BASELINE_OUT=docs/baseline npx playwright test tests/baseline --workers=2

# Lighthouse, mobile and desktop, five English URLs
tests/baseline/lighthouse.sh

# Compact the Lighthouse reports and print the tables in this file
node tests/baseline/summarize.mjs

# Gate: compare a new capture against this baseline (exits 1 on any difference)
BASELINE_OUT=docs/baseline/after-cleanup npx playwright test tests/baseline --workers=2
node tests/baseline/compare.mjs docs/baseline docs/baseline/after-cleanup
```

Capture rules that keep screenshots deterministic (two consecutive runs are byte-identical):

- The Vanta WebGL `<canvas>` is hidden, because it animates continuously.
- CSS transitions are disabled before the screenshot. Spanish pages switch language just after mount, which starts a colour transition on the language switcher.
- `backdrop-filter` is disabled. It added ±1 anti-aliasing noise between runs. With the canvas hidden and the page at the top, only flat black sits behind the header, so this does not change what is shown.
- Spanish is selected by setting `localStorage.preferredLanguage = 'ES'` before load.
- axe runs **before** these styles are injected, so it sees the real page.

## 3. Contents of this folder

| Path | What it is |
|---|---|
| `screens/` | Full-page screenshots before cleanup, `<page>-<lang>-<width>x<height>.png` |
| `axe/` | axe violations and incomplete results for the same 30 captures |
| `lighthouse/` | Lighthouse HTML reports, `<page>-<mobile\|desktop>.report.html`. Each report embeds its full JSON result. Strings over 2,000 characters and arrays over 50 items are truncated (see §5.3). |
| `no-webgl/` | One Lighthouse report from a browser **without WebGL**, showing the blank page described in §7.1 |
| `after-cleanup/` | The same capture after the Phase 0 cleanup, used by the no-visible-change gate (§6) |

Baseline URLs: `/`, `/#projects`, `/#projects/proj-1`, `/#about`, `/#contact`. Viewports: 360×800, 768×1024, 1440×900 CSS px.

## 4. Build size

`vite build` inlines all JavaScript and CSS into a single `dist/index.html` (PERF-01).

| State | `dist/index.html` | gzip |
|---|---|---|
| `565dc65`, as measured in the plan (§1.6) | 1,016.54 kB | 275.04 kB |
| Before cleanup, with `docs/REVAMP_PLAN.md` in the repository | 1,017.88 kB | 275.20 kB |
| **After Phase 0 cleanup** | **1,014.14 kB** | **274.41 kB** |

The middle row is larger because Tailwind v4 scans every file that is not git-ignored for class names, including Markdown, reports and YAML. Phase 0 changed `src/index.css` to `@import "tailwindcss" source(none);` with explicit `@source` entries for `src/` and `index.html`, so documentation, tests and configuration no longer change the CSS.

### Images (`public/images`, after deleting `founder-glitch.webp`)

Total: **1.9 MB** in 8 files, down from 2.9 MB in 9 files.

| File | Format | Pixels | Size | Note |
|---|---|---|---|---|
| founder.webp | WebP | 659×660 | 130 KiB | Also used as the favicon |
| portrait1.webp | WebP | 659×1176 | 240 KiB | |
| portrait2.webp | WebP | 659×1176 | 178 KiB | |
| project1.webp | WebP | 563×297 | 16 KiB | Too small for its display size |
| project2.webp | **JPEG** with a `.webp` extension | 1886×727 | 515 KiB | |
| project3.webp | WebP lossless | 1860×807 | 747 KiB | Not used since `565dc65` (D-03) |
| project4.webp | WebP | 1876×748 | 32 KiB | Not used since `565dc65` (D-03) |
| project5.webp | WebP | 1918×781 | 59 KiB | |

## 5. Lighthouse (before cleanup)

One run per row, English, `vite preview`. Mobile uses the default mobile preset (simulated slow 4G, 4× CPU slowdown); desktop uses `--preset=desktop`.

| URL | Form factor | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS | Speed Index |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 67 | 100 | 96 | 92 | 2.1 s | 2.1 s | 82,910 ms | 0 | 2.5 s |
| `/` | desktop | 70 | 100 | 96 | 92 | 0.4 s | 0.4 s | 29,860 ms | 0 | 1.1 s |
| `/#projects` | mobile | 67 | 96 | 96 | 92 | 2.0 s | 2.2 s | 91,290 ms | 0 | 2.0 s |
| `/#projects` | desktop | 69 | 96 | 96 | 92 | 0.5 s | 0.9 s | 30,230 ms | 0 | 1.1 s |
| `/#projects/proj-1` | mobile | 62 | 100 | 96 | 92 | 2.2 s | 3.1 s | 87,190 ms | 0 | 2.2 s |
| `/#projects/proj-1` | desktop | 69 | 100 | 96 | 92 | 0.4 s | 0.8 s | 30,000 ms | 0 | 1.2 s |
| `/#about` | mobile | 68 | 100 | 96 | 92 | 2.0 s | 2.0 s | 89,780 ms | 0 | 2.1 s |
| `/#about` | desktop | 69 | 100 | 96 | 92 | 0.4 s | 0.7 s | 29,890 ms | 0 | 1.1 s |
| `/#contact` | mobile | 67 | 100 | 96 | 92 | 2.1 s | 2.1 s | 72,470 ms | 0 | 2.2 s |
| `/#contact` | desktop | 69 | 100 | 96 | 92 | 0.4 s | 0.7 s | 29,480 ms | 0 | 1.0 s |

Failing audits (score below 1; informative and not-applicable audits excluded):

| Category | Audit | Where | Finding |
|---|---|---|---|
| Accessibility | `color-contrast` | `/#projects` | A11Y-12: the 10 px "+2"/"+1" technology counters, `text-zinc-500` on black, 4.35:1 |
| Accessibility | `label-content-name-mismatch` | All URLs | A11Y-03 and others, see §6.1. **Weight 0**: it does not lower the score, which is why `/` scores 100 while failing it |
| Best Practices | `errors-in-console` | All URLs | Local only: `/_vercel/insights/script.js` returns 404 outside Vercel |
| Best Practices | `valid-source-maps` | All URLs | No source maps for the 1 MB inlined bundle |
| SEO | `robots-txt` | All URLs | SEO-01: there is no `robots.txt`; the SPA fallback returns `index.html` instead |

### 5.1 Reading the TBT numbers

The Total Blocking Time of 30 to 90 **seconds** comes from the measurement machine, not only from the site. With no GPU, Chrome renders the Vanta WebGL background in software (SwiftShader) on the CPU, and the animation never stops, so the main thread is busy for the whole trace. On a device with a GPU the number is far lower, but the cost does not disappear: Vanta "NET" recomputes its points and lines in JavaScript on every frame (PERF-02). Phase 4 measures the new site, which has no WebGL (D-04), so this caveat will not apply there.

### 5.2 Why Lighthouse runs with `--enable-unsafe-swiftshader`

Without that flag headless Chrome has no WebGL, Vanta throws, and the page is **blank** (§7.1). The first Lighthouse attempt measured that blank page: Performance 80 to 100, Accessibility 93 (`landmark-one-main` failed because there was no content at all). Those numbers were discarded. One such report is kept in `no-webgl/` as evidence.

### 5.3 Report compaction

The `robots-txt` audit embedded the whole 1 MB `index.html` (served by the SPA fallback) in every report. `summarize.mjs` truncates long strings and arrays and regenerates the HTML, bringing each report from 1.5 MB to about 0.5 MB. Scores and metrics are not affected. The `.report.json` files are git-ignored; the `.report.html` files embed the same compacted result.

## 6. axe-core (before cleanup)

Tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice` (the Phase 4 gate set). 30 captures.

| Rule | Impact | WCAG | URLs | Captures failing | Nodes (sum) |
|---|---|---|---|---|---|
| `label-content-name-mismatch` | serious | 2.5.3 (A) | All 5 | 30/30 | 39 |
| `color-contrast` | serious | 1.4.3 (AA) | `/#projects` | 6/30 | 12 |
| `region` | moderate | Best practice | All 5 | 30/30 | 30 |

Violations per URL (rules violated / affected nodes). The three viewports give identical results:

| URL | EN | ES |
|---|---|---|
| `/` | 2 / 2 | 2 / 2 |
| `/#projects` | 3 / 4 | 3 / 4 |
| `/#projects/proj-1` | 2 / 3 | 2 / 4 |
| `/#about` | 2 / 2 | 2 / 2 |
| `/#contact` | 2 / 2 | 2 / 2 |

### 6.1 What the nodes are

- `label-content-name-mismatch`
  - Every page: the site-name button shows "2HIGH2WORK" but is named "Skip to main content" / "Ir al contenido principal" (A11Y-03).
  - `/#projects/proj-1`: the external project link is named "Open external webpage…" (A11Y-15). In Spanish the "back" button also fails, because its name "Volver a la lista de proyectos" does not contain its visible text. That is the extra ES node.
- `color-contrast`: the "+2" and "+1" counters on the project cards (A11Y-12).
- `region`: the Vanta background container sits outside every landmark.

### 6.2 What automation does not see

axe and Lighthouse together flag only 3 rules. The plan's audit (§2.1) lists 20 accessibility findings, including the broken skip link (A11Y-02), cards that cannot be reached by keyboard (A11Y-04), the missing `<h1>` (A11Y-05), invisible focus rings (A11Y-06) and the unstoppable animation (A11Y-07). None of these is reported by either tool. This is why Phase 4 requires the manual protocol (plan Appendix B) in addition to the automated gates.

## 7. Findings discovered during Phase 0

### 7.1 Without WebGL the whole site is blank (new finding CODE-09)

`VantaBackground` calls `NET()` with no error handling. When the browser cannot create a WebGL context (WebGL disabled by policy or by the user, hardware acceleration off, blocklisted GPU drivers, some privacy-hardened browsers), Vanta throws "Error creating WebGL context". The component has no error boundary, so React unmounts the entire app and `#root` is left empty.

Reproduced with Playwright: a normal launch renders the page; a launch with `--disable-3d-apis` leaves `#root` with 0 children and logs the uncaught error. Evidence: `no-webgl/home-mobile.report.html`.

Phase 3 removes Vanta (D-04), which removes the problem. A guard (try/catch around `NET()`) was offered as an interim fix; the owner decided on 2026-12-10 not to apply it, because the background is going away.

### 7.2 Smaller observations

- At 360 px the "DETAILS"/"DETALLES" badge on the project cards overflows the card's right border (visible in `screens/projects-*-360x800.png`).
- Production is served at `https://www.2high2.work` through Cloudflare in front of Vercel. The apex domain and `real-portfolio-delta.vercel.app` 308-redirect to it (recorded as D-09 in the plan).

## 8. No-visible-change gate (Phase 0 exit criterion)

After the cleanup (tasks 0.3 to 0.5 plus the explicit Tailwind sources), the capture was repeated into `after-cleanup/`:

```
$ node tests/baseline/compare.mjs docs/baseline docs/baseline/after-cleanup
No difference: 30 screenshots pixel-identical, 30 axe results identical.
```

The screenshots are byte-identical to the baseline.
