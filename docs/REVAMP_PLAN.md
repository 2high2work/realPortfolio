# Portfolio Revamp: Master Plan

> **Version** 1.0. Written 2026-12-10 against commit `565dc65` ("Minimum mode") on `main`.
> **Audience:** an AI coding agent or developer starting with **no prior context**, plus the site owner.
> **Status:** this file is the single source of truth for the revamp. Read it in full before starting, re-read the current phase before each work session, and keep the status tracker (§0.1) up to date.

## TL;DR

The portfolio is a bilingual (EN/ES) personal site built with React 19, Vite 7 and Tailwind 4, hosted on Vercel. It will be rebuilt in six phases, **strictly in order**:

| # | Phase | Changes the live site? | Main output |
|---|---|---|---|
| 0 | Baseline and housekeeping | No visible change | Measurements, dead code removed, tooling, CI skeleton |
| 1 | Style sheet (design system) | **No. Documented only, not applied** | Style guide, tokens, logo set, specimen page, page mockups, reference images, non-technical QA checklist |
| 2 | Content revamp | Copy and structure only | Owner-approved EN/ES copy deck, new content model, all flavour text removed |
| 3 | Visual revamp | Yes | UI rebuilt to the style guide on a static multi-page architecture |
| 4 | Back end, performance, accessibility | Yes | Hardened contact form, performance budgets met, WCAG 2.2 AA plus an AAA subset, Lighthouse 100 |
| 5 | Iteration and release | Yes | Feedback loop until the owner approves, then the release checklist |

---

## 0. How to use this document

### 0.1 Status tracker

Update this table at the start and end of every phase.

| Phase | Status | Branch | PR | Owner sign-off (date) | Notes |
|---|---|---|---|---|---|
| 0 Baseline and housekeeping | Done | `revamp/phase-0-baseline` | [#2](https://github.com/2high2work/realPortfolio/pull/2) | 2026-12-10 | Node 24.x confirmed; hotfix 0.5 approved; D-01 and D-09 decided. Gate: 30/30 screenshots pixel-identical. CODE-09 (blank page without WebGL) left unfixed by owner decision: Vanta goes in Phase 3. The owner merges PR #2. |
| 1 Style sheet | Not started | | | | |
| 2 Content revamp | Not started | | | | |
| 3 Visual revamp | Not started | | | | |
| 4 Back end, performance, accessibility | Not started | | | | |
| 5 Iteration and release | Not started | | | | |

Allowed status values: `Not started`, `In progress`, `Awaiting owner review`, `Done`.

### 0.2 Rules of engagement (hard rules)

1. **Phase order is mandatory.** Do not start phase *N+1* until phase *N* meets its exit criteria **and** the owner's sign-off is recorded in §0.1.
2. **One branch per phase:** `revamp/phase-<n>-<slug>`, created from an up-to-date `main`. Open one PR per phase. **Never push to `main`, merge, deploy to production or force-push unless the owner explicitly says so.**
3. **Commits:** Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`, `perf:`). Keep them small and focused.
4. **Never invent facts.** Names, dates, employers, roles, responsibilities, metrics, technologies and URLs come only from the owner or from verifiable public pages. When something is unknown, write `TODO(owner): <question>` in the copy deck and add the question to the owner questionnaire (Appendix G). From the end of Phase 3, any remaining `TODO(owner)` fails the build.
5. **Phase 1 touches documentation only.** It must not change anything under `src/`, `public/`, `api/`, `index.html` or `server.js` (verification command in §6.9).
6. **No new third-party runtime requests.** No CDNs, no Google Fonts, no external APIs, no embeds. All assets are self-hosted. The only off-origin traffic allowed is a link the user clicks. Vercel Web Analytics is same-origin and allowed only if decision D-11 keeps it.
7. **No cookies, fingerprinting, tracking pixels, hidden routes, easter eggs, secret codes, jokes, or fake UI** (fake chat, fake terminal, fake "system status").
8. **Language parity.** Every user-visible string exists in EN and ES, and the type system enforces it (§7.3).
9. **The style guide is the source of truth for visuals.** If an implementation needs something the guide does not define, update the guide first (with owner approval and a version bump), then the code.
10. **Decisions (§4).** If a decision says "Owner must decide", stop and ask. If it has a default, apply the default and list it in the PR description so the owner can object.
11. **Evidence.** Each PR description contains the summarised output of that phase's gate commands, plus before/after screenshots where visuals changed.
12. **Privacy.** Do not put the owner's personal data into code, commits or external services beyond what the owner approves for publication.

### 0.3 Terms used in this plan

| Term | Meaning |
|---|---|
| Owner | The person whose portfolio this is. They approve decisions, facts and phase exits. |
| Gate | A set of commands and checks that must all pass before a phase can exit. |
| Token | A named design value, such as a colour, size or spacing step, defined once in `tokens.json` and used everywhere by name. |
| Template | A page layout, such as Home or Project detail, defined in the style guide (T01 to T10). |
| Component | A reusable UI part, such as a button or project card, defined in the style guide (C01 onwards). |
| Copy deck | The approved document containing every user-visible string in both languages. |
| CSS px | Browser layout pixels. On a 2x (Retina) screen, 1 CSS px = 2 device pixels. |

---

## 1. Project briefing (what exists today)

### 1.1 What the site is

A personal portfolio for the owner. Its public brand is "2High2Work" (GitHub org `2high2work`, repo `realPortfolio`). It presents game development (Unity/C#), web development and QA automation work, in English and Spanish. It is deployed on **Vercel**. This is inferred from the `@vercel/analytics` dependency and the Vercel Function signature in `api/contact.ts`; there is no `vercel.json`. Confirmed in Phase 0 (2026-12-10): Vercel deploys every push to `main` to Production; the public URL is `https://www.2high2.work` (behind Cloudflare).

### 1.2 Current stack

| Concern | Today |
|---|---|
| UI | React 19.2.6. The entire UI is one component, `src/App.tsx` (823 lines). |
| Build | Vite 7.3.2 with `vite-plugin-singlefile`, which inlines all JS and CSS into one HTML file. |
| Styling | Tailwind CSS 4.1.17 utility classes inline in JSX, plus `src/index.css`. |
| Routing | Hash-based (`#projects/proj-1`), parsed in `src/App.tsx:29-50`. |
| i18n | EN/ES objects in `src/data/portfolioDataEN.ts` and `src/data/portfolioDataES.ts`, merged in `src/data/portfolioData.ts`. The language lives in React state and in `localStorage['preferredLanguage']`. |
| Background | Vanta.js "NET" WebGL effect on three.js (`src/components/VantaBackground.tsx`). |
| Icons | `lucide-react` |
| Analytics | `@vercel/analytics` `<Analytics />` (`src/App.tsx:818`) |
| Contact back end | Two separate implementations, both sending through nodemailer/SMTP: (a) `api/contact.ts`, a Vercel Function; (b) `server.js`, an Express server that serves `dist/` and `/api/contact`. |
| Tests, lint, CI | None |
| Node | Dev container runs Node v24.22.2 and npm 11.19.1. `.vscode/settings.json` still references `nvm alias default 20`. |

### 1.3 Repository map and disposition

| Path | Purpose today | Disposition (phase) |
|---|---|---|
| `.env.example` | SMTP variables | Rewrite (4A) |
| `.gitignore` | `node_modules`, `.env`, `dist` | Extend (0) |
| `.vscode/settings.json` | Owner's editor setting | Leave as is |
| `api/contact.ts` | Vercel Function for the contact form | Replace (4A) |
| `dist/**` | **Committed** build output, despite `.gitignore` | Untrack (0) |
| `index.html` | Vite entry and meta tags | Replace (3) |
| `package.json` | Name `react-vite-tailwind`, version `0.0.0` | Rename and clean scripts/deps (0, 3, 4) |
| `public/images/founder-glitch.webp` | 1 MB asset used only by the removed "glitch" easter egg | Delete (0) |
| `public/images/founder.webp`, `portrait1.webp`, `portrait2.webp` | Portraits; `founder.webp` is also the favicon | Decide per D-08 (2) |
| `public/images/project1.webp` | Night of Wolves cover, **563×297, too small** | Replace with a source ≥ 1600 px wide (2) |
| `public/images/project2.webp` | Gooblin site cover. **A 515 KiB JPEG with a .webp extension.** | Re-encode (3) |
| `public/images/project3.webp`, `project4.webp` | Covers of projects removed in `565dc65` (747 + 32 KiB) | Delete unless D-03 restores them (2) |
| `public/images/project5.webp` | Pong in Caroteo cover | Keep and re-encode (3) |
| `server.js` | Express server | Delete (4A, D-06) |
| `src/App.tsx` | The entire UI | Replace (3) |
| `src/main.tsx` | React entry | Replace (3) |
| `src/index.css` | Tailwind import plus leftover glitch, key-cursor and theme-highlight CSS (lines 3-30) | Strip leftovers (0), replace (3) |
| `src/components/FakeAiChat.tsx` | **Dead.** Fake AI chat with secret codes. | Delete (0) |
| `src/components/DynamicStatsGrid.tsx` | **Dead.** Visitor IP, VPN, browser and fingerprint grid. | Delete (0) |
| `src/utils/getUserSystemInfo.ts` | **Dead.** Canvas fingerprinting and visitor IP sent to `ipapi.co`. | Delete (0) |
| `src/utils/cn.ts` | Unused | Delete (0), uninstall `clsx` and `tailwind-merge` |
| `src/components/PortraitOutline.tsx` | Framed portrait | Replace (3) |
| `src/components/VantaBackground.tsx` | WebGL animated background | Delete (3, D-04) |
| `src/data/*.ts` | Content and UI strings | Replace with the new content model (2) |
| `tsconfig.json`, `vite.config.ts` | Build configuration | Replace (3) |

### 1.4 How to run it today

```bash
npm ci
npm run dev       # Vite on http://localhost:5173; /api is proxied to http://localhost:3000
npm run serve     # Express on :3000 (needs a built dist/ and a .env with SMTP_* to send mail)
npm run build     # produces dist/index.html (single inlined file) + dist/images
npm run start     # build + serve
```

### 1.5 History you need to know

- Commit `565dc65` ("Minimum mode", 2026-08-14) removed from the UI: the Skills and Experience sections; the VanLifeRentals and Shopify Academy projects; a fake AI chat widget with secret codes (colour themes, "glitch", "key" cursor, "the tower"); a fake cookie banner; a visitor IP, browser and fingerprint grid; and ASCII art.
- It left behind dead files (see §1.3), leftover CSS, and the `#tower` route (`src/App.tsx:797-805`).
- The removed content can be recovered with `git show 3c39847:src/data/portfolioDataEN.ts` (and `...ES.ts`). Use it **only as a source of candidate facts for the owner to verify**. Never reuse its tone.

### 1.6 Baseline numbers (measured 2026-12-10 on `565dc65`)

- `vite build` produces a single `dist/index.html` of **1,016.54 kB (275.04 kB gzip)**. React, three.js, Vanta and the CSS are all inlined, so nothing is cacheable between deploys.
- `public/images` totals **2.9 MB** across 9 files:

| File | Format | Pixels | Size |
|---|---|---|---|
| founder-glitch.webp | WebP (animated) | 300×300 | 1006 KiB |
| founder.webp | WebP | 659×660 | 130 KiB |
| portrait1.webp | WebP | 659×1176 | 240 KiB |
| portrait2.webp | WebP | 659×1176 | 178 KiB |
| project1.webp | WebP | 563×297 | 16 KiB |
| project2.webp | **JPEG** | 1886×727 | 515 KiB |
| project3.webp | WebP lossless | 1860×807 | 747 KiB |
| project4.webp | WebP | 1876×748 | 32 KiB |
| project5.webp | WebP | 1918×781 | 59 KiB |

- `npx tsc --noEmit -p .` **fails with 2 errors** (`DynamicStatsGrid.tsx:22`, `FakeAiChat.tsx:18`), because the dead components reference data keys that were removed.
- Lighthouse and axe have not been measured yet. Measuring them is a Phase 0 task.

---

## 2. Audit of the current site

Each finding has an ID that later phases refer to. WCAG references use WCAG 2.2 success-criterion numbers and levels.

### 2.1 Accessibility

| ID | Finding | Evidence | WCAG |
|---|---|---|---|
| A11Y-01 | `<html lang="en">` never changes, even when Spanish is selected. | `index.html:2`, `src/App.tsx:77-80` | 3.1.1 (A) |
| A11Y-02 | **The skip link is broken.** `href="#main-content"` changes the hash, the hash router does not recognise `main-content`, and the user is sent to Home. Keyboard users who use the skip link on any page lose their place. | `src/App.tsx:190`, `29-50`, `110-127` | 2.4.1 (A) |
| A11Y-03 | The site-name button's accessible name is "Skip to main content", but the button navigates to Home. | `src/App.tsx:202-209` | 2.5.3 (A), 4.1.2 (A) |
| A11Y-04 | Project cards are `<div onClick role="article">`. They are not focusable and cannot be opened with the keyboard. | `src/App.tsx:513-518` | 2.1.1 (A), 4.1.2 (A) |
| A11Y-05 | No page has an `<h1>`. Section `<h2>`s are visually hidden, and the visible titles are `<h3>`/`<h4>`. | e.g. `src/App.tsx:336-343` | 1.3.1 (A), 2.4.6 (AA), 2.4.10 (AAA) |
| A11Y-06 | The focus ring is invisible on white buttons (`focus:ring-white` on a white background), and `focus:outline-none` removes the indicator in Windows forced-colours mode. | `src/App.tsx:357`, `422`, `742`; nav buttons `279` | 2.4.7 (AA), 1.4.11 (AA), 2.4.13 (AAA) |
| A11Y-07 | The animated WebGL background starts automatically, runs forever, reacts to the pointer, cannot be paused, and ignores `prefers-reduced-motion`. Content panels sit over it at 90% opacity. | `src/components/VantaBackground.tsx:48-63` | 2.2.2 (A), 2.3.3 (AAA) |
| A11Y-08 | The document title is always "2High2Work". Route changes neither move focus nor announce anything. | `index.html:6`, `src/App.tsx:110-127`, `164-182` | 2.4.2 (A) |
| A11Y-09 | Navigation is made of `<button>`s that set `location.hash`, not links: they cannot be opened in a new tab or copied. An `aria-label` ("Navigate to 01 // HOME") overrides the visible text, so screen readers say "slash slash". | `src/App.tsx:274-287`, `306-322` | Best practice; 2.5.3 |
| A11Y-10 | On mobile the menu container is a `<div>`, so there is no navigation landmark. Escape does not close it, and the button's name changes instead of only its state. | `src/App.tsx:243-254`, `294` | 1.3.1 (A), 4.1.2 (A) |
| A11Y-11 | Contact form: success and error messages are not announced. There is no `autocomplete`, errors are not linked to their fields, placeholders duplicate the labels, and fields are disabled while sending (focus is lost). | `src/App.tsx:683-737` | 4.1.3 (AA), 1.3.5 (AA), 3.3.1 (A) |
| A11Y-12 | Text at 10 px (`text-[10px]`). `text-zinc-500` (#71717B) on black is **4.35:1**, which fails AA. | `src/App.tsx:531`, `555`, `560`, `643` | 1.4.3 (AA) |
| A11Y-13 | Every portrait is exposed as a `role="region"` landmark, and its caption is repeated as alt text (landmark noise, double announcement). | `src/components/PortraitOutline.tsx:24-27` | 1.3.1, 1.1.1 quality |
| A11Y-14 | Decorative icons lack `aria-hidden`. | `src/App.tsx:360`, `375`, `565`, `777` | Best practice |
| A11Y-15 | External links open new tabs, and the warning exists only inside an invisible `aria-label`. | `src/App.tsx:430`, `772` | 3.2.5 (AAA) |
| A11Y-16 | The language switcher shows "EN"/"ES" with no full language names and no `lang`. Switching changes content in place with no URL change. | `src/App.tsx:218-240` | 3.1.2 (AA) |
| A11Y-17 | The sticky header is 140-190 px tall and can cover focused elements. | `src/App.tsx:197` | 2.4.11 (AA) risk |
| A11Y-18 | Hover motion (`-translate-y-1`, `scale-105`, `translate-x-1`) is not removed for reduced motion. `animate-fade-in` is used but never defined. | `src/App.tsx:515`, `542`, `563` | 2.3.3 (AAA) |
| A11Y-19 | Readability: all-caps text with wide letter-spacing, monospace body text, and underscores in titles (`NIGHT_OF_WOLVES` is read aloud as "night underscore of underscore wolves"). | `src/data/*` | 3.1.5 (AAA), best practice |
| A11Y-20 | A hidden route `#tower` ("SECRET ACCESS GRANTED") is reachable by URL. | `src/App.tsx:797-805` | Content policy |

### 2.2 Performance

| ID | Finding | Evidence |
|---|---|---|
| PERF-01 | `vite-plugin-singlefile` inlines everything into a 1.0 MB HTML file, so nothing is cacheable and JS parsing blocks rendering. | `vite.config.ts:13` |
| PERF-02 | three.js and Vanta make up most of the JS, only for decoration. The continuous WebGL `requestAnimationFrame` loop drains CPU, GPU and battery, including on mobile. | `src/components/VantaBackground.tsx` |
| PERF-03 | Client-side rendering only: `<div id="root">` is empty, so LCP waits for the JS. There is no content without JS, and crawlers see nothing. | `index.html:19-20` |
| PERF-04 | Images have no `width`/`height` (causing CLS) and no `srcset`/`sizes`. Card and detail images are not lazy-loaded. 1.8 MB of unused or oversized files. The favicon is a 130 KiB photo. | `src/App.tsx:452-456`, `539-543`; `index.html:8` |
| PERF-05 | The language preference is read in `useEffect` after the first paint, so Spanish users see English first and then a full re-render. | `src/App.tsx:59`, `70-75` |
| PERF-06 | No caching headers, no preload of the LCP resource. | No `vercel.json` |

### 2.3 Back end, security and privacy

| ID | Finding | Evidence |
|---|---|---|
| SEC-01 | Two contact handlers have diverged: Express and the Vercel Function differ in validation, messages and 405 handling. | `server.js:30-67`, `api/contact.ts:28-61` |
| SEC-02 | **HTML injection into the owner's inbox.** `name`, `email` and `message` are inserted into the email `html` unescaped, so anyone can send arbitrary HTML (phishing links, tracking pixels). | `server.js:58`, `api/contact.ts:53` |
| SEC-03 | Validation only checks that fields are present: no type, length or email-format checks. `name` flows into the Subject line. | Same handlers |
| SEC-04 | No abuse controls (honeypot, rate limit, origin check). The form works as an open relay into the owner's inbox and SMTP quota. | Same handlers |
| SEC-05 | The recipient address is hard-coded in two places. | `server.js:24`, `api/contact.ts:10` |
| SEC-06 | `api/contact.ts` uses `VercelRequest`/`VercelResponse` without importing them, and `tsconfig.json` `include` does not cover `api/`, so it is never type-checked. It imports the entire front-end data module to get four strings. | `api/contact.ts:2`, `28`; `tsconfig.json:24` |
| SEC-07 | No security headers (CSP, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`). | No `vercel.json` |
| SEC-08 | Dead code implements canvas fingerprinting and sends the visitor's IP to a third party. It is not wired in now, but it must not ship or be revived (GDPR). | `src/utils/getUserSystemInfo.ts` |

### 2.4 Code quality and repository hygiene

| ID | Finding |
|---|---|
| CODE-01 | `tsc` fails (2 errors in dead files). |
| CODE-02 | `App.tsx` is an 823-line monolith with duplicated navigation markup and icon maps. |
| CODE-03 | No linter, formatter, tests, CI or README. The package name is `react-vite-tailwind` at version `0.0.0`, with no `engines` field. |
| CODE-04 | `dist/` is committed (`dist/index.html`, `dist/images/portrait1.webp`, `dist/images/portrait2.webp`) even though `.gitignore` lists it. |
| CODE-05 | Leftover easter-egg CSS (`src/index.css:3-30`). |
| CODE-06 | The content model mixes UI strings with entities, duplicates interfaces across EN and ES, uses non-semantic IDs in URLs (`proj-1`, `proj-2`, `proj-5`), and uses `placeholderText` as alt text. |
| CODE-07 | `vanta@0.5.24` is unmaintained and targets old three.js APIs (paired here with `three@0.184`). |
| CODE-08 | `clsx` and `tailwind-merge` are used only by the unused `cn.ts`. |
| CODE-09 | **Without WebGL the whole site is blank.** `VantaBackground` calls `NET()` with no error handling and there is no error boundary, so a failed WebGL context unmounts the entire app. Found in Phase 0; see `docs/baseline/BASELINE.md` §7.1. Owner decision 2026-12-10: no interim fix; resolved by D-04 in Phase 3. |

### 2.5 SEO and metadata

| ID | Finding | Evidence |
|---|---|---|
| SEO-01 | `og:image` and `twitter:image` are relative (they must be absolute). Twitter tags use `property=` instead of `name=`. The description is generic and the favicon is a photo. There is no canonical, `hreflang`, `robots.txt`, sitemap, web manifest, `apple-touch-icon` or `theme-color`. | `index.html:7-16` |
| SEO-02 | Hash URLs cannot be indexed separately, and both languages share one URL. | Routing design |

### 2.6 Content

| ID | Finding |
|---|---|
| CONTENT-01 | Flavour and stylised strings remain: numbered navigation ("01 // HOME"); "//" separators (subtitle, labels, and `// {tagline}` at `src/App.tsx:589`); underscore titles; `[+]` (`src/App.tsx:478`) and `>` (`src/App.tsx:612`) bullets; "SECRET ACCESS GRANTED / THE TOWER"; "Designed and developed by 2.2"; the "ABOUT THIS SITE" and "NAVIGATION" filler boxes; the "ENGINEERING PRINCIPLES" platitudes; "CORE PROFILE" pseudo-stats; interaction instructions ("Click a card…"). |
| CONTENT-02 | The owner is presented under the pseudonym "2.2" (decision D-01). Resolved by D-01: use "2High2Work". |
| CONTENT-03 | Claims have drifted between versions. Earlier copy said Night of Wolves' programming was done by the studio's lead developer, while the current copy and the "FOUNDER // LEAD DEVELOPER" label imply otherwise. The Gooblin site went from "built quickly, earlier stage" to "optimized static asset delivery". **Every claim needs owner verification.** |
| CONTENT-04 | The Spanish copy uses the gendered "Bienvenido" and mixes registers. |
| CONTENT-05 | Alt texts are placeholders ("Night of Wolves Screenshot"). |

---

## 3. Target state (definition of "done" for the whole revamp)

- A **static, prerendered, multi-page site.** Every page is real HTML at a real URL in both languages (`/…` for English, `/es/…` for Spanish).
- It **works fully without JavaScript.** The only client JS is (a) a tiny redirect for legacy `#hash` links on the home page and (b) Vercel Analytics, if D-11 keeps it.
- The visual system is defined by `docs/style-guide/` (v1.0.0) and enforced by tokens, Stylelint, a contrast script, aria snapshots and visual-regression screenshots.
- The content is factual, sober, owner-verified and identical in scope in EN and ES.
- There is a single hardened contact flow: a server-rendered form, a text-only email, server-side validation, anti-spam measures, and no CAPTCHA.
- No cookies, no third-party requests, and a privacy page plus an accessibility statement.

### 3.1 Quality targets (all are gates in Phase 4 and stay gates afterwards)

| Metric | Target | Tool |
|---|---|---|
| Lighthouse Accessibility | **100** on every URL, in both locales, on mobile and desktop | `@lhci/cli` |
| Lighthouse Best Practices | 100 | `@lhci/cli` |
| Lighthouse SEO | 100 | `@lhci/cli` |
| Lighthouse Performance | ≥ 95 required (100 expected), median of 3 runs, mobile preset | `@lhci/cli` |
| axe-core violations | **0**, with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`, on every URL × locale × theme × viewport | `@axe-core/playwright` |
| HTML validity | 0 errors | `html-validate` |
| WCAG 2.2 conformance | All Level A and AA criteria, plus the AAA criteria marked in Appendix A | Manual protocol (Appendix B) |
| LCP (lab, mobile) | ≤ 2.0 s | Lighthouse |
| CLS | ≤ 0.01 | Lighthouse |
| TBT (lab proxy for INP) | ≤ 50 ms | Lighthouse |
| JS per page | ≤ 15 kB gzip in total (only the analytics script if D-11 keeps it, plus the legacy redirect on Home) | Lighthouse `resource-summary` |
| Third-party requests | 0 | Playwright request listener and Lighthouse |
| Cookies set | 0 | Playwright `context.cookies()` |

> **Why Lighthouse 100 alone is not enough.** The Lighthouse accessibility score is a weighted average of **automated** axe-core audits, scored pass or fail. Its own documentation states that manual testing is still required. Automated tools catch only part of WCAG, so "100/100" in this project means: Lighthouse 100, **and** axe at zero, **and** the manual protocol in Appendix B passed. See the sources in Appendix H.

---

## 4. Decision register

The agent applies the default unless the owner overrides it. Decisions marked **Owner must decide** block the listed phase.

| ID | Decision | Options | Default / recommendation | Blocks | Status |
|---|---|---|---|---|---|
| D-01 | Public identity | (a) real full name as the primary identity, with "2High2Work" kept as the label for independent releases; (b) "2High2Work" brand only; (c) both, equally weighted | **Decided 2026-12-10: "2High2Work" is both the owner's public name and their brand.** The real full name is not used. The owner works at **Gooblin Studio**, which is the larger brand: present 2High2Work as a Gooblin Studio team member (exact role: Appendix G, question 3) and name the studio as the organisation on its projects. Do not use Gooblin Studio's logo or visual identity unless the owner supplies it and approves its use. The "2.2" pseudonym is retired. | Phase 1 (logo), Phase 2 | Decided |
| D-02 | Information architecture | Home, Projects (+ detail), About, Contact (+ sent), Privacy, Accessibility, Site map, 404. Should About include **Experience** and **Skills**? | Include Experience (facts only) and Skills (grouped plain lists, **no** self-rated levels such as "VERY ADVANCED") | Phase 2 | Open |
| D-03 | Projects shown | The current three, or also restore VanLifeRentals and Shopify Academy (removed in `565dc65`) | The current three. Restore others only if the owner asks. | Phase 2 | Open |
| D-04 | Animated background | Remove; or replace it with a static decorative pattern | **Remove.** As implemented it fails WCAG 2.2.2 (A) and costs most of the JS. | Phase 1, 3 | Default |
| D-05 | Rendering architecture | **A:** Astro with static output, `@astrojs/vercel` adapter, on-demand rendering only for the contact submission. **B:** keep React + Vite and add build-time prerendering (§8.10). | **A (Astro).** Zero JS by default, real HTML per URL, built-in i18n routing, sitemap and image optimisation (srcset, AVIF/WebP, width/height), per-route server rendering, first-class Vercel support. Phase 3 rewrites all markup anyway. | Phase 3 | Default |
| D-06 | Server | Vercel only (delete `server.js`, Express, dotenv); or keep a Node server | Vercel only | Phase 4A | Default |
| D-07 | Typeface | Atkinson Hyperlegible Next (body and headings) plus Atkinson Hyperlegible Mono (code and technology labels), self-hosted from Fontsource; or the system font stack (zero bytes) | Atkinson Hyperlegible Next + Mono. The Braille Institute designed them for legibility, they are OFL-licensed, and the Mono cut keeps a nod to the current monospace identity. | Phase 1 | Default |
| D-08 | Portraits | 0, 1 or several portraits, and on which pages | One portrait, on About only. The owner supplies the photo and approves its alt text. | Phase 2 | Open |
| D-09 | Production domain | — | **Decided 2026-12-10: `https://www.2high2.work`.** The apex `2high2.work` and `real-portfolio-delta.vercel.app` both 308-redirect to it; Cloudflare sits in front of Vercel. Use it for canonical, `og:url`, `hreflang`, the sitemap and `astro.config` `site`. | Phase 3 | Decided |
| D-10 | Styling approach | Plain CSS with custom properties, Astro scoped styles and Stylelint enforcement; or keep Tailwind v4 with its theme reset to the tokens | Plain CSS + Stylelint. Tailwind's arbitrary values (`text-[10px]`) are how the current inconsistencies crept in. | Phase 3 | Default |
| D-11 | Analytics | Keep Vercel Web Analytics (cookieless, same-origin) and disclose it on the privacy page; or remove it | Keep and disclose | Phase 3 | Default |
| D-12 | Colour themes | Light and dark via `prefers-color-scheme` with no toggle; or add a manual toggle | Both themes, no toggle | Phase 1 | Default |
| D-13 | Contact channels | Form plus visible email address plus GitHub | All three | Phase 2 | Default |
| D-14 | URL scheme | English at `/`, Spanish under `/es/`, the same path segments in both, no automatic language redirect | As stated. Localised segments (`/es/proyectos/`) are possible later. | Phase 3 | Default |
| D-15 | External links | Open in the same tab | Same tab: no `target="_blank"` anywhere | Phase 3 | Default |
| D-16 | CV/résumé | None; an HTML page; or a PDF | None unless the owner supplies one. A PDF must be tagged and accessible (PDF/UA). | Phase 2 | Default |

---

## 5. Phase 0: Baseline and housekeeping

**Goal:** measure the current site, remove dead code and fix repository hygiene **without any visible change**, and install the tooling every later phase will use.
**Branch:** `revamp/phase-0-baseline`.
**Execution order:** 0.1 → 0.2 → 0.6 → 0.7 (capture the **before** state) → 0.3 → 0.4 → 0.5 → re-run 0.7 into `docs/baseline/after-cleanup/` and compare → 0.8 → 0.9 → 0.10. The numbering below groups tasks by topic, not by order.

### Tasks

0.1 **Environment.** Run `node -v` (expect 24.x) and `npm ci`. Ask the owner to confirm the Vercel project, the production domain (D-09) and which Node version the Vercel project uses.

0.2 **Git hygiene.** Run `git rm -r --cached dist` and extend `.gitignore` with:
```
dist
.vercel
.astro
.env
.env.*
!.env.example
node_modules
test-results
playwright-report
.lighthouseci
coverage
.DS_Store
```

0.3 **Delete dead code** (no visible effect, because none of it is rendered):
- `src/components/FakeAiChat.tsx`, `src/components/DynamicStatsGrid.tsx`, `src/utils/getUserSystemInfo.ts`, `src/utils/cn.ts`
- Run `npm rm clsx tailwind-merge`.
- In `src/index.css`, delete lines 3-30 (`:root --theme-highlight-color`, `.theme-highlight-root`, `.glitch-root`, `@keyframes glitch-flicker`, `.key-cursor-root`). Keep `@import "tailwindcss";`. This is safe: `VantaBackground.tsx` reads `--theme-highlight-color` but falls back to `#ffffff`, which is the same value.
- `public/images/founder-glitch.webp`
- Verified on 2026-12-10: with these files removed, `tsc` exits 0 (CODE-01 is fixed).

0.4 **Package metadata.** Set `"name": "portfolio"`, `"version": "0.1.0"` and an `"engines": { "node": "<major>.x" }` that matches the Vercel project. Add a `.nvmrc` containing that major version.

0.5 **Security hotfix (requires owner approval; no visible change).** In both `server.js` and `api/contact.ts`, delete the `html:` property so the emails are text-only. This closes SEC-02 now; the full hardening happens in Phase 4A.

0.6 **Tooling (dev dependencies):** `@playwright/test`, `@axe-core/playwright`, `@lhci/cli`, `html-validate`. Run `npx playwright install --with-deps chromium`. Add these scripts:
```json
"typecheck": "tsc --noEmit -p .",
"test:e2e": "playwright test",
"lhci": "lhci autorun"
```

0.7 **Baseline capture** (informational: violations are recorded, **not** fixed):
- Create `playwright.config.ts` with `webServer` set to `npm run build && npx vite preview --port 4173`.
- Baseline URLs: `/`, `/#projects`, `/#projects/proj-1`, `/#about`, `/#contact`. Run each in EN, and in ES by setting `localStorage.preferredLanguage = 'ES'` through `page.addInitScript`.
- Create `tests/baseline/baseline.spec.ts`. For each URL × viewport (360×800, 768×1024, 1440×900), it saves a full-page screenshot to `docs/baseline/screens/` and writes the axe results to `docs/baseline/axe/<name>.json`. **Hide the Vanta canvas** before taking screenshots (`page.addStyleTag({ content: 'canvas{visibility:hidden!important}' })`), because it animates and would make screenshots non-deterministic.
- Run Lighthouse (mobile and desktop) on the five EN URLs and save the reports to `docs/baseline/lighthouse/`.

0.8 **`docs/baseline/BASELINE.md`.** Record the build size, the image table (§1.6), Lighthouse scores per URL, and axe violation counts per rule and per URL.

0.9 **CI skeleton** in `.github/workflows/ci.yml`. On `pull_request` and on `push` to `main`, run: checkout, `actions/setup-node` with `node-version-file: .nvmrc`, `npm ci`, `npm run typecheck`, `npm run build`. Later phases add jobs. Also add `.github/dependabot.yml` with weekly updates for `npm` and `github-actions`.

0.10 **`README.md`.** Cover what the project is, its requirements, the scripts, the environment variables (names only), and a link to this plan.

### Exit criteria (gate)

- `npm run typecheck` and `npm run build` pass, and CI is green.
- Screenshots taken before and after Phase 0 are pixel-identical for every baseline URL and viewport, which proves there was no visible change.
- `git ls-files dist` prints nothing.
- `docs/baseline/BASELINE.md` is committed.
- The owner's sign-off is recorded in §0.1.

---

## 6. Phase 1: Style sheet (design system specification). Not applied.

**Goal:** produce a complete, normative, **measurable** visual and writing style guide, plus brand assets. It must be precise enough that **a QA tester with no web knowledge can detect any deviation using only the guide, the QA checklist and the reference images.**
**Branch:** `revamp/phase-1-style-guide`.
**Hard constraint:** nothing under `src/`, `public/`, `api/`, `index.html` or `server.js` changes in this phase.

### 6.1 Inputs

D-01 (identity) is required before designing the logo (decided 2026-12-10: "2High2Work"). Apply D-04, D-07 and D-12 as defaults.

### 6.2 Deliverables

```
docs/style-guide/
  STYLE_GUIDE.md               normative spec (sections in §6.6)
  QA_CHECKLIST.md              procedure for non-technical QA, checklist, defect template (§6.7)
  CHANGELOG.md                 guide versions; v1.0.0 is frozen at the end of Phase 1
  tokens/tokens.json           source of truth (Design Tokens Community Group format: $value/$type)
  tokens/tokens.css            GENERATED CSS custom properties; never edit by hand
  tokens/contrast-pairs.json   every allowed foreground/background pair and its required ratio
  logo/                        SVG masters + exports/ (PNG, ICO)
  specimen/index.html          every token and every component state, static
  mockups/<template>.html      one static page per template (T01–T10)
  reference/<name>-<width>-<theme>.png   screenshots generated from the specimen and mockups
  qa-validation/seeded.html    a copy of one mockup with deliberate defects (§6.10)
  qa-validation/ANSWER_KEY.md  the list of seeded defects
scripts/
  build-tokens.mjs             tokens.json → tokens.css (also writes src/styles/tokens.css from Phase 3 on)
  check-contrast.mjs           verifies contrast-pairs.json against tokens.json; exit 1 on any failure
  build-logo.mjs               converts the wordmark text into outlined SVG paths (opentype.js)
  export-icons.mjs             SVG → favicon/app icons/OG images (sharp)
  capture-references.mjs       Playwright screenshots of the specimen and mockups
```

### 6.3 Design direction (constraints the guide must follow)

- **Tone:** sober, editorial and technical. A neutral monochrome palette carries over the current black-and-white identity, **without** the brutalist gimmicks: no offset "pressed" shadows, no terminal pastiche, no `//` decorations, no ASCII art, no glitch effects, no animated backgrounds.
- **Themes:** light and dark, following `prefers-color-scheme` (D-12). Also support `prefers-contrast: more` and `forced-colors: active`.
- **Type:** one family (D-07) with two weights only, 400 and 700. The Mono cut is reserved for code and technology names.
- **Shape:** square corners (radius 0) everywhere. No shadows. Borders are 1 px (decorative divider), 2 px (control) or 3 px (focus).
- **Motion:** only `color`, `background-color`, `border-color`, `opacity` and `text-decoration-thickness` transitions, at 150 ms. No transforms on hover. Everything drops to 0 ms under `prefers-reduced-motion: reduce`.
- **Accessibility built in:** text contrast ≥ **7:1** (AAA) in every allowed pair; non-text contrast ≥ 3:1; interactive targets ≥ **44×44 CSS px**; minimum text size **16 px**; a 3 px focus outline at 2 px offset that is never removed.
- **No hamburger menu.** With three navigation items plus a language link, the navigation is always visible and wraps onto a second row on small screens. This removes the need for any navigation JavaScript.
- **Header is not sticky,** which avoids WCAG 2.4.11 problems entirely.

### 6.4 Tokens

Start from the **verified** values in Appendix E. The guide must define these categories, with these name prefixes:

| Category | Prefix | Examples |
|---|---|---|
| Colour (per theme) | `--color-` | `--color-bg`, `--color-surface`, `--color-surface-2`, `--color-text`, `--color-text-muted`, `--color-border-strong`, `--color-border-subtle`, `--color-focus`, `--color-error`, `--color-success`, `--color-action-bg`, `--color-action-text`, `--color-action-bg-hover` |
| Font family | `--font-` | `--font-sans`, `--font-mono` |
| Type scale (per breakpoint) | `--text-<role>-size`, `--text-<role>-leading` | roles: `display`, `h2`, `h3`, `lede`, `body`, `small`, `mono` |
| Font weight | `--weight-` | `--weight-regular: 400`, `--weight-bold: 700` |
| Space | `--space-<px>` | `--space-4` … `--space-128` (values in rem; the name is the px value at the default 16 px root) |
| Size | `--size-` | `--size-target-min: 2.75rem /* 44px */`, `--size-control-height`, `--size-container`, `--size-measure` |
| Border | `--border-` | `--border-divider: 1px`, `--border-control: 2px` |
| Focus | `--focus-` | `--focus-width: 3px`, `--focus-offset: 2px` |
| Motion | `--duration-`, `--easing-` | `--duration-fast: 150ms`, `--easing-standard` |
| Breakpoints | documented constants (CSS custom properties cannot be used in media queries) | `sm < 640px`, `md 640–1023px`, `lg ≥ 1024px`, implemented as `40em`/`64em` |
| Z-index | `--z-` | `--z-skip-link` |

Rules: a token is never renamed without a guide version bump. Code outside `tokens.css` never contains a raw colour, font size or spacing value; Stylelint enforces this from Phase 3 on.

### 6.5 Logo system

- **Assets:** a horizontal wordmark, a square monogram, and a favicon. Per D-01 the wordmark reads "2High2Work".
- **Construction:** integer `viewBox`, built on a stated grid. All text is **converted to outlined paths** (`scripts/build-logo.mjs`, using opentype.js and the chosen OFL font). The files contain no `<text>`, `<image>`, raster data, gradients, filters or strokes: filled shapes only, in a single colour.
- **Colourways:** `#F2F2F2` on dark backgrounds and `#111111` on light backgrounds. The inline (header) variant uses `currentColor`. No other colours.
- **Clear space:** at least 1X on every side, where X is the cap height of the wordmark. Show it as a diagram in the guide.
- **Minimum size:** wordmark ≥ 120 CSS px wide; monogram ≥ 16 px. The monogram must stay legible as a 16×16 PNG viewed at 100%; include that PNG in the guide as proof.
- **Misuse gallery** (render each example in the specimen): stretched, rotated, recoloured, outlined, with a drop shadow, on a busy or low-contrast background, rearranged, glitched or animated, cropped, with an added tagline.
- **Exports** (`scripts/export-icons.mjs` → `docs/style-guide/logo/exports/`, copied to `public/` in Phase 3):
  - `favicon.svg`: the monogram, with an embedded `@media (prefers-color-scheme: dark)` style.
  - `favicon.ico` (32×32), `apple-touch-icon.png` (180×180, opaque background), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (all content inside the central 80% safe zone).
  - `og-image-en.png` and `og-image-es.png` (1200×630; wordmark plus role line; text ≥ 48 px; contrast ≥ 7:1).
- **Accessible use:** in the header, the wordmark sits inside `<a href="/">` as an inline SVG with `role="img"` and an accessible name equal to the visible name (WCAG 2.5.3).

### 6.6 `STYLE_GUIDE.md`: required sections (use these exact headings)

Every rule must be **measurable**: hex values, CSS px at a stated viewport, counts, or yes/no statements. Words like "nice", "balanced" or "appropriate" are not allowed.

0. **How to use this guide (QA primer).**
   - Reference environment: latest stable Chrome, browser zoom 100%, OS scaling noted.
   - Reference viewports: **360×800, 768×1024, 1440×900**.
   - Units: every px value is in CSS px. The specimen shows the screen's pixel ratio using CSS-only `@media (resolution: …)` labels; on a 2x screen, divide screenshot pixels by 2.
   - Tools: OS colour picker (Windows PowerToys Color Picker; macOS Digital Color Meter set to "Display in sRGB"), a screen ruler (PowerToys Screen Ruler; macOS ⌘⇧4 crosshair), and keyboard keys Tab, Shift+Tab, Enter, Space and Esc.
   - Tolerances: colours must match the hex value exactly (±1 per RGB channel allowed for rendering); dimensions ±1 px; positions ±2 px; text must be identical to the copy deck.
   - Severity definitions: Blocker, Major, Minor, Trivial.
1. **Brand and logo** (§6.5).
2. **Colour.** One table per theme: token, hex, RGB, usage, allowed backgrounds, contrast ratio. The contrast table is **generated** from the `check-contrast.mjs` output. Rules: no other colours; no opacity on text; no gradients; status is never shown by colour alone.
3. **Typography.** Families and weights. A scale table per breakpoint giving, for each role: size, line height, weight, letter spacing, case, family and maximum line length. Rules: sentence case everywhere; no all-caps passages (an allowlist of acronyms is in §13); body line length ≤ 68ch; minimum text size 16 px; no italic for passages longer than one sentence; underline is reserved for links.
4. **Layout.** Breakpoints; grid per breakpoint (columns, gutter, outer margin); container maximum width; reading measure; vertical rhythm (exact spacing between page header, sections, headings and paragraphs).
5. **Spacing.** The scale, plus usage rules stated as numbers, for example "label → input: 8 px", "input → hint: 8 px", "field → field: 24 px".
6. **Borders, radius, elevation.** Widths, where each is used, radius 0, no shadows.
7. **Iconography.** Source: Lucide (ISC licence), with the SVGs copied in. An allowlist of icons with one meaning each (e.g. `arrow-left` = back, `arrow-up-right` = external destination, `mail` = email). Brand icons such as GitHub come from their official mark, not Lucide. Sizes 20 px inline and 24 px standalone, 2 px stroke, `currentColor`. An icon is always paired with visible text and hidden from assistive technology.
8. **Imagery.** Aspect ratios (project cover 16:9, portrait 4:5); minimum source resolution (cover ≥ 1600 px wide, portrait ≥ 1000 px wide); no filters or effects; rules for alt text and captions.
9. **Motion** (§6.3).
10. **Global interaction states.** Exact visual spec for hover, focus-visible, active, current page (`aria-current`, shown with a non-colour indicator: a 3 px underline), visited (same as unvisited) and error. Disabled controls are not used.
11. **Components.** For each component: Purpose · Anatomy (labelled diagram) · Specs per breakpoint (table) · States (table) · Behaviour · Semantics and keyboard (HTML element, accessible name, keys) · Content rules (maximum characters) · Do / Don't (with images) · QA checks (IDs that map to `QA_CHECKLIST.md`). Required components:
    - C01 Skip link
    - C02 Site header (wordmark link, primary navigation, language link)
    - C03 Primary navigation
    - C04 Language link
    - C05 Footer (contact link for consistent help, email, GitHub, Privacy, Accessibility, Site map, ©)
    - C06 Page header (h1 + lede)
    - C07 Section heading (h2, h3)
    - C08 Body text and lists (p, ul, ol, dl)
    - C09 Inline text link
    - C10 Standalone link (with optional icon; external destinations named in the link text)
    - C11 Button (primary, secondary)
    - C12 Project card (only the title is a link; its clickable area extends over the whole card with a pseudo-element; no nested interactive elements)
    - C13 Technology tag (not interactive)
    - C14 Figure (image + caption)
    - C15 Portrait
    - C16 Facts list (`<dl>`: Role, Organisation, Period, Status)
    - C17 Experience entry
    - C18 Back link / breadcrumb
    - C19 Form field (text, email, textarea) with label, hint and error
    - C20 Error summary
    - C21 Status message (success, error)
    - C22 Not-found block
12. **Page templates:** T01 Home, T02 Projects, T03 Project detail, T04 About, T05 Contact, T06 Message sent, T07 Privacy, T08 Accessibility statement, T09 Site map, T10 404. For each template: region order, heading outline (h1/h2/h3 tree), components used, link to the mockup, and the reference screenshots for 3 viewports × 2 themes.
13. **Writing style.**
    - Voice: first person singular, factual, no humour, no hype words ("passionate", "ninja", "rockstar", "cutting-edge", "seamless").
    - Sentence case; sentences ≤ 25 words; active voice.
    - Banned patterns: the regex table from Appendix C.2.
    - Acronym allowlist: QA, CI/CD, E2E, HTML, CSS, API, UI, UX, PHP, SQL, JSON, 2D, 3D, K6.
    - Expand abbreviations on first use on each page.
    - Number and date formats per language (`2019–present` / `2019–actualidad`).
    - EN ↔ ES terminology glossary.
    - Link text rules (meaningful out of context; never "click here" or "read more").
    - Alt-text rules.
    - Error message pattern: what is wrong + how to fix it.
    - Page `<title>` format `{Page} — {Name}`.
    - Meta descriptions ≤ 155 characters.
    - Spanish uses `tú`, consistently, with gender-neutral phrasing.
14. **Accessibility rules summary:** a short list, linking to Appendix A of this plan.
15. **Glossary for QA:** plain-language definitions of CSS pixel, viewport, breakpoint, focus, hover, token, contrast ratio, screen reader, landmark and alt text.
16. **Versioning and change control.** Semantic versioning. Any change needs owner approval, a CHANGELOG entry, and regenerated tokens and reference images.

### 6.7 `QA_CHECKLIST.md`

- **Setup steps** for someone with no web knowledge: which browser, how to set the window size (a stated method, or the specimen's built-in size indicator), how to set zoom to 100%, how to switch the OS to light or dark mode, and how to turn on reduced motion.
- **Checks** grouped as Global → Components → Templates → Copy → Keyboard → Zoom → Themes → Reduced motion. Each check has: an ID, the steps in plain language, the **measurable** expected result, the guide section it comes from, a reference image, and the severity if it fails. Examples of the required precision:
  - `G-07` Press Tab once on any page. **Expected:** a box labelled "Skip to main content" appears at the top-left, with a 3 px outline in the focus colour (dark theme `#FFDD00`, light theme `#0B57D0`) drawn 2 px outside the box. Press Enter: the next Tab lands on the first link inside the main content, **not** in the header. (Guide §11 C01.)
  - `C11-03` Measure the primary button on the Contact page at 1440×900. **Expected:** height 48 px; text 18 px, bold, sentence case; background `#F2F2F2` (dark) or `#111111` (light); square corners. (Guide §11 C11.)
  - `W-02` Read every heading and button label on the page. **Expected:** none is written entirely in capital letters (except acronyms on the allowlist); none contains `//`, `_`, `[`, `]`, `>` or `!`. (Guide §13.)
- A **defect report template**: ID, URL, viewport, theme, browser, steps, expected (with the guide section), actual, screenshot, severity.

### 6.8 Specimen and mockups

- `specimen/index.html` is static HTML and CSS: **no JavaScript, no build step**. It links `../tokens/tokens.css` and shows:
  - colour swatches labelled with hex values and contrast ratios;
  - the type scale (live, with a table for every breakpoint);
  - a spacing ruler;
  - every component in every state. States are forced with modifier classes (`.is-hover`, `.is-focus`, `.is-active`, `[aria-invalid="true"]`) that sit alongside the real pseudo-classes;
  - logo variants and the misuse gallery;
  - a pixel-ratio indicator.
- `mockups/<template>.html`: one static page per template, using the specimen CSS. Copy may be provisional (the copy deck in Phase 2 is the copy reference), but the text **lengths** must be realistic.
- Both must themselves pass axe (0 violations) and `html-validate` (0 errors).

### 6.9 Reference screenshots and gates

`scripts/capture-references.mjs` (Playwright) screenshots the specimen and every mockup at 360×800, 768×1024 and 1440×900, in the light and dark themes (`page.emulateMedia({ colorScheme })`), with `reducedMotion: 'reduce'` and `deviceScaleFactor: 1`, after `document.fonts.ready`. It saves full-page PNGs to `reference/<name>-<width>-<theme>.png`.

**Gate:**
```bash
node scripts/build-tokens.mjs && git diff --exit-code docs/style-guide/tokens/tokens.css
node scripts/check-contrast.mjs                        # exit 0
npx html-validate "docs/style-guide/**/*.html"         # 0 errors
npx playwright test tests/style-guide                  # axe = 0 on specimen + mockups, all viewports and themes
git diff --name-only main...HEAD -- src public api index.html server.js   # MUST print nothing
```
Add a `style-guide` job to CI that runs the first four commands.

### 6.10 Proof that a non-technical QA can catch mistakes (acceptance test for this phase)

Create `qa-validation/seeded.html`, a copy of the Contact mockup with **at least 12 deliberate defects**, one for each class:
1. a wrong hex value off by a small amount;
2. a size off by 2 px;
3. a missing focus ring;
4. an all-caps label;
5. a stray `//`;
6. a spacing step off by one;
7. the wrong icon;
8. a target smaller than 44 px;
9. a misplaced footer link;
10. a heading level skipped;
11. a link underline removed;
12. an error shown by colour only.

List them in `ANSWER_KEY.md`. The owner, ideally helped by someone with no web knowledge, runs `QA_CHECKLIST.md` against the seeded page. **Pass criterion: 12 of 12 found.** If any defect is missed, improve the checklist and re-run. If no human tester is available, the agent records, for each seeded defect, the checklist ID that detects it, and the owner reviews that mapping.

### Exit criteria

The gate passes; the seeded-defect test passes; the owner approves the guide; `CHANGELOG.md` records **v1.0.0**; the owner's sign-off is recorded in §0.1.

---

## 7. Phase 2: Content revamp

**Goal:** replace all copy with factual, sober, owner-approved EN/ES content; delete all flavour text; move content into a framework-independent model. **The visual design stays as it is** in this phase. Markup changes only where sections are added or removed.
**Branch:** `revamp/phase-2-content`.

### 7.1 Collect facts

Send the owner the questionnaire in Appendix G. D-01, D-02, D-03 and D-08 must be answered before writing copy.

### 7.2 Copy deck: `docs/content/COPY_DECK.md`

- One section per page (template T01–T10), each with: URL (EN/ES), `<title>`, meta description, h1, and **every visible string**, keyed by a stable ID, in an `EN | ES | Source / verification` table.
- A **facts register** listing each claim, its evidence (owner confirmation with date, or a public URL), and its status.
- Alt text for every image, written by following guide §8 and §13.
- The owner approves it; record the date. The code is not changed until the deck is approved.

Calibration examples (tone only; the facts must come from the owner):

| Before | After (EN) | After (ES) |
|---|---|---|
| `01 // HOME` | Home | Inicio |
| `NIGHT_OF_WOLVES` | Night of Wolves | Night of Wolves |
| `PROGRAMMER // GAMEDEV // QA AUTOMATION` | QA automation, web and game development | Automatización de QA, desarrollo web y de videojuegos |
| `Welcome to 2High2Work — personal portfolio, development archive, and creative outlet of 2.2.` | *(deleted; the h1 is "2High2Work" (D-01) and the lede is a one-sentence factual role statement)* | *(eliminado)* |
| `SEND MESSAGE` | Send message | Enviar mensaje |
| `Message sent successfully. Thank you for reaching out!` | Your message has been sent. | Tu mensaje se ha enviado. |
| `OPEN LIVE PROJECT` | Night of Wolves on Steam | Night of Wolves en Steam |
| `← BACK TO PROJECTS` | All projects (the arrow is an icon, not text) | Todos los proyectos |

### 7.3 Content model (framework-independent TypeScript, no React imports)

```ts
// src/content/types.ts
export const LOCALES = ['en', 'es'] as const;
export type Locale = (typeof LOCALES)[number];
export type Localized<T = string> = Record<Locale, T>;   // missing translation = compile error

export interface ImageAsset { src: string; width: number; height: number; alt: Localized }
export type LinkKind = 'steam' | 'itch' | 'website' | 'repository' | 'other';
export interface ExternalLink { kind: LinkKind; url: string; label: Localized }  // label names the destination

export interface Project {
  slug: string;                       // kebab-case, stable, used in URLs (e.g. "night-of-wolves")
  title: string;                      // proper name, not localised
  kind: Localized;                    // e.g. "2D action game"
  organization?: string;              // e.g. "Gooblin Studio"
  role: Localized;                    // what the owner did, owner-verified
  period: { start: number; end?: number | 'present' };
  status: 'released' | 'in-development' | 'prototype' | 'archived';
  summary: Localized;                 // ≤ 160 characters
  body: Localized<string[]>;          // paragraphs
  responsibilities: Localized<string[]>;
  stack: string[];                    // proper names, not localised
  links: ExternalLink[];
  cover: ImageAsset;
  featured: boolean;
  order: number;
}

export interface ExperienceItem {
  id: string; role: Localized; organization: string; location?: Localized;
  start: string; /* YYYY-MM */ end: string | 'present';
  summary: Localized; highlights: Localized<string[]>;
}

export interface Profile {
  name: string; headline: Localized; bio: Localized<string[]>;
  email: string; links: { github?: string; linkedin?: string; itch?: string };
  portrait?: ImageAsset;
  skills: { group: Localized; items: string[] }[];
}
```

- Files: `src/content/{types,profile,projects,experience}.ts`.
- UI strings live in `src/i18n/ui.ts`: `const en = {…} as const; export type UiStrings = { [K in keyof typeof en]: … }; const es: UiStrings = {…};`. A missing Spanish key is a type error.
- Until Phase 4A replaces it, the contact API keeps its four messages in `src/i18n/api-messages.ts`, so `api/contact.ts` keeps working.

### 7.4 Implementation

1. Create the modules above, populated from the approved copy deck.
2. Adapt the current React app **minimally** to the new modules, so `main` stays deployable and the owner can review the copy live. Keep the existing classes; the hash router uses the new slugs (`#projects/night-of-wolves`).
3. Delete, as listed in Appendix C.1: the `TOWER` tab type, its `VALID_TABS` entry and its route block (`src/App.tsx:796-805`); `TOWER_TEXT`; the About stats and philosophy; the "about this site" and "navigation" boxes; the founder label; `PORTRAIT_TEXT`; the `ARIA_TEXT` overrides; and the decorations embedded in JSX (`[+]` at `478`, `&gt;` at `612`, `// ` at `589`).
4. Images: delete `project3.webp` and `project4.webp` unless D-03 restores them. Add `TODO(owner)` requests for ≥ 1600 px cover sources (especially `project1.webp`, which is 563×297) and for the portrait (D-08).

### 7.5 Automated checks (add Vitest: `npm i -D vitest`; script `"test:unit": "vitest run"`; add to CI)

- `tests/unit/copy.test.ts` imports every content and i18n module, walks **all string values** (not code comments), and fails on any banned pattern in Appendix C.2. `TODO(owner)` is a warning in Phase 2 and a failure from the end of Phase 3.
- `tests/unit/content.test.ts` checks:
  - slugs are unique and kebab-case;
  - every `Localized` value is non-empty in both locales;
  - `summary` ≤ 160 and meta descriptions ≤ 155 characters;
  - every URL starts with `https://`;
  - alt text is non-empty, is not equal to the title, and does not start with "Image of", "Picture of", "Screenshot of" or their Spanish equivalents;
  - `stack` is non-empty;
  - every `ImageAsset` file exists and its `width`/`height` match the real file.

### Exit criteria

The copy deck is approved; typecheck, build and unit tests pass; the owner walks through every page in EN and ES and approves; sign-off is recorded.

---

## 8. Phase 3: Visual revamp (apply the style guide)

**Goal:** rebuild the presentation layer exactly as specified in style guide v1.0.0, on the target architecture (D-05), reusing the Phase 2 content modules.
**Branch:** `revamp/phase-3-visual`.

> **Ordering note.** The structural parts of performance and accessibility (static HTML, real URLs, removing WebGL, semantic markup) are done **here**, because this phase rewrites all markup anyway. Phase 4 then measures, hardens and certifies. Doing them later would mean building the UI twice.

### 8.1 Architecture setup (D-05 = A: Astro)

- Install: `astro @astrojs/vercel @astrojs/sitemap` and dev deps `@astrojs/check typescript eslint eslint-plugin-astro eslint-plugin-jsx-a11y typescript-eslint stylelint stylelint-config-standard stylelint-declaration-strict-value`. Check every package's current stable version with `npm view <pkg> version` and record the versions in the PR.
- `astro.config.mjs`:
  ```js
  import { defineConfig } from 'astro/config';
  import vercel from '@astrojs/vercel';
  import sitemap from '@astrojs/sitemap';
  export default defineConfig({
    site: 'https://<D-09 domain>',
    output: 'static',               // pages are prerendered unless they opt out
    adapter: vercel(),
    trailingSlash: 'always',
    i18n: { locales: ['en', 'es'], defaultLocale: 'en', routing: { prefixDefaultLocale: false } },
    integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', es: 'es' } } })],
    build: { inlineStylesheets: 'never' },   // keeps CSP free of 'unsafe-inline'
    vite: { build: { assetsInlineLimit: 0 } },
    devToolbar: { enabled: false },
    security: { checkOrigin: true },         // CSRF protection for the on-demand form route
  });
  ```
- `tsconfig.json` extends `astro/tsconfigs/strict`.
- Layout:
  ```
  src/
    pages/            thin route files only (3–10 lines): pass `locale` into a view
      index.astro, projects/index.astro, projects/[slug].astro, about.astro,
      contact/index.astro, contact/submit.astro (on-demand, Phase 4A), contact/sent.astro,
      privacy.astro, accessibility.astro, sitemap.astro, 404.astro
      es/…            the same files, passing locale = 'es' (no es/404 — the 404 page is bilingual)
    views/            one .astro view per template (T01–T10), props: { locale }
    layouts/BaseLayout.astro
    components/       C01–C22, one .astro file each
    content/          from Phase 2
    i18n/             from Phase 2 + utils: getLocale(), localizedPath(path, locale), alternatePath()
    styles/           tokens.css (generated), base.css, utilities.css (.visually-hidden)
    assets/images/    source images processed by astro:assets
    icons/            SVGs copied from Lucide (with an ISC licence header) and official brand marks
  public/             favicon.svg, favicon.ico, apple-touch-icon.png, icon-*.png, site.webmanifest,
                      og-image-en.png, og-image-es.png, robots.txt, legacy-redirect.js
  ```
- Routes:

| Page | EN | ES | Template |
|---|---|---|---|
| Home | `/` | `/es/` | T01 |
| Projects | `/projects/` | `/es/projects/` | T02 |
| Project detail | `/projects/<slug>/` | `/es/projects/<slug>/` | T03 |
| About | `/about/` | `/es/about/` | T04 |
| Contact | `/contact/` | `/es/contact/` | T05 |
| Message sent | `/contact/sent/` | `/es/contact/sent/` | T06 |
| Privacy | `/privacy/` | `/es/privacy/` | T07 |
| Accessibility statement | `/accessibility/` | `/es/accessibility/` | T08 |
| Site map (HTML) | `/sitemap/` | `/es/sitemap/` | T09 |
| 404 | `/404.html` (bilingual; the Spanish part is marked `lang="es"`) | — | T10 |

### 8.2 `BaseLayout.astro` responsibilities

- `<html lang={locale}>` and `<meta charset="utf-8">`.
- `<meta name="viewport" content="width=device-width, initial-scale=1">`. **Never** use `maximum-scale` or `user-scalable=no`.
- `<title>{page} — {name}</title>` and a meta description, both taken from the copy deck.
- `<link rel="canonical">` (absolute); `<link rel="alternate" hreflang="en|es|x-default">` (x-default points to EN).
- Open Graph tags (`og:title`, `og:description`, `og:url`, `og:image` absolute, `og:locale`, `og:locale:alternate`) and `<meta name="twitter:card" content="summary_large_image">` (`name=`, not `property=`).
- `<meta name="theme-color">` twice, with `media="(prefers-color-scheme: light|dark)"`; `<meta name="color-scheme" content="light dark">`.
- Icon links and the manifest.
- `<link rel="preload">` for the Latin woff2 font file only.
- Then, in order: skip link (C01), header (C02), `<main id="main" tabindex="-1">`, footer (C05).

### 8.3 Styles

- `src/styles/tokens.css` is generated by `scripts/build-tokens.mjs` (the same script as Phase 1; it now writes two outputs).
- `base.css` contains:
  - a modern reset and `html { color-scheme: light dark; }`, without setting a px root font size;
  - a global `:focus-visible { outline: var(--focus-width) solid var(--color-focus); outline-offset: var(--focus-offset); }` (text inputs also show it on `:focus`);
  - `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0s !important; animation-duration: 0s !important; scroll-behavior: auto !important; } }`;
  - `@media (forced-colors: active)` rules: visible borders on buttons, cards and inputs; the focus outline uses `Highlight`; icons use `currentColor`;
  - `@media (prefers-contrast: more)`: muted text becomes the text colour and subtle borders become strong borders.
- `.stylelintrc.json`: `stylelint-config-standard` plus `scale-unlimited/declaration-strict-value` for `/color$/`, `background-color`, `border-color`, `font-size`, `font-family`, `line-height`, `margin*`, `padding*`, `gap` (allowed literals: `0`, `auto`, `inherit`, `currentColor`, `transparent`), with an override that exempts `src/styles/tokens.css`. Also forbid `transform` and `animation` in `:hover` rules.

### 8.4 Components and pages

- Implement C01–C22 and T01–T10 exactly as the guide specifies, then compare them against the mockups.
- Images use `astro:assets` `<Picture>` with `formats={['avif','webp']}`, the widths and `sizes` defined in the guide, automatic `width`/`height`, `loading="lazy"` and `decoding="async"`, **except** the template's LCP image, which uses `loading="eager"` and `fetchpriority="high"`. Re-encode `project2` (the JPEG) from source.
- Fonts: install `@fontsource-variable/atkinson-hyperlegible-next` and `@fontsource-variable/atkinson-hyperlegible-mono` (check the exact package names with `npm view`, and check each package's OFL licence file). Import only the `latin` and `latin-ext` subsets (Spanish needs latin-ext only for rare characters, so preload only `latin`). Use `font-display: swap`, and generate fallback metric overrides with Astro's fonts API if it is stable in the installed version, otherwise with `fontaine`. The CLS caused by the font swap must be 0.
- **No `target="_blank"`** (D-15). External destinations are named in the link text, for example "Night of Wolves on Steam".
- Analytics (D-11): `import Analytics from '@vercel/analytics/astro'` in `BaseLayout`. Check whether it emits inline script; if so, handle that in the CSP (§9.1).

### 8.5 Legacy URL support

`public/legacy-redirect.js` is loaded with `<script type="module" src="/legacy-redirect.js">` **on the home pages only**. It maps:
- `#projects/proj-1` → `/projects/night-of-wolves/`
- `#projects/proj-2` → `/projects/<gooblin slug>/`
- `#projects/proj-5` → `/projects/<pong slug>/`
- `#projects` → `/projects/`, `#about` → `/about/`, `#contact` → `/contact/`
- `#landing` and `#tower` → `/`, with the hash removed

It uses `location.replace`.

### 8.6 Remove the old stack

- Delete `index.html` (the Vite root), `src/main.tsx`, `src/App.tsx`, `src/components/PortraitOutline.tsx`, `src/components/VantaBackground.tsx`, `src/data/`, `vite.config.ts`, and the old `src/vite-env.d.ts`.
- Uninstall `react react-dom @types/react @types/react-dom @vitejs/plugin-react vite-plugin-singlefile three @types/three vanta lucide-react tailwindcss @tailwindcss/vite` (Tailwind only if D-10 keeps its default).
- `npm ls three vanta react` must print nothing.

### 8.7 Tests added in this phase (Playwright; production build served statically)

- **Navigation:** every link on every page resolves (no 404s); the language link lands on the equivalent page; an unknown URL shows the 404 page.
- **Skip link:** after Tab + Enter, the focus is on `main`, and the next Tab reaches the first link in `main`.
- **No JavaScript** (`javaScriptEnabled: false`): every page renders and the navigation is visible.
- **Legacy hashes:** each mapping in §8.5 redirects correctly.
- **Aria snapshots:** `expect(page.locator('body')).toMatchAriaSnapshot()` for each template in EN, which locks the landmarks, heading outline and accessible names.
- **Visual regression:** `toHaveScreenshot()` for each template × 3 viewports × 2 themes. **Generate the baselines only after the owner approves the visuals**, inside the official Playwright Docker image (`mcr.microsoft.com/playwright:v<installed version>-noble`) so CI and local renders match.
- **axe:** run on every page now. Phase 4C makes it exhaustive.

### 8.8 QA

Run `QA_CHECKLIST.md` against the Vercel preview deployment (or a local static server). Log defects in `docs/qa/PHASE3_QA.md` using the defect template. Fix until there are 0 Blocker and 0 Major defects.

### 8.9 Exit criteria

- CI is green: `astro check`, ESLint, Stylelint, unit tests, e2e, axe, `html-validate`, build.
- No `TODO(owner)` remains.
- The QA checklist passes 100%, or the owner has waived specific items in writing.
- The owner approves the visuals, and the visual baselines are committed.
- Sign-off is recorded.

### 8.10 Variant B (only if the owner rejects Astro in D-05)

- Keep React and Vite. Remove `vite-plugin-singlefile`. Replace the hash router with a pathname router (React Router, or a small custom router keyed by `location.pathname`).
- Add a server entry (`src/entry-server.tsx`) and build it with `vite build --ssr`.
- `scripts/prerender.mjs` renders every route × locale with `renderToString` into `dist/<path>/index.html`; the client hydrates with `hydrateRoot`.
- Images use `vite-imagetools` for srcset and AVIF/WebP.
- The contact form posts to the Vercel Function `api/contact.ts`, which accepts urlencoded data and answers with 303 redirects. Errors that keep the typed values need JS; without JS, users must re-enter their data, which is a known WCAG 3.3.7 limitation to document.
- Everything else in this plan (tokens, guide, tests, gates) applies unchanged.

---

## 9. Phase 4: Back end, performance, accessibility hardening

**Branch:** `revamp/phase-4-hardening`. There are three workstreams. They can be done in any order, but the phase exits only when all three pass.

### 9.1 Workstream 4A: Contact flow (the "pseudo back end")

**Design (no client JavaScript needed):**

- `/contact/` and `/es/contact/` are **static** pages. The form is `<form method="post" action="/contact/submit/" novalidate>` (the ES form uses `/es/contact/submit/`).
- `src/pages/contact/submit.astro` and `src/pages/es/contact/submit.astro` declare `export const prerender = false`:
  - **GET:** 303 redirect to the contact page.
  - **POST, valid:** send the email, then 303 redirect to `/contact/sent/` (Post/Redirect/Get).
  - **POST, invalid:** respond 400 and re-render the **same Contact view** with an error summary and the user's values preserved (WCAG 3.3.1, 3.3.3, 3.3.7). The `<title>` is prefixed "Error: " / "Error: ".
- Shared logic lives in `src/server/contact/`: `validate.ts`, `sanitize.ts`, `send.ts`, `rate-limit.ts`, `config.ts`.

**Validation (server-side, the only source of truth):**

| Field | Rules | Error codes |
|---|---|---|
| `name` | string; trimmed; 1–100 characters; control characters removed | `required`, `too_long` |
| `email` | string; trimmed; ≤ 254 characters; matches the WHATWG `input[type=email]` pattern | `required`, `invalid`, `too_long` |
| `message` | string; trimmed; 10–5000 characters | `required`, `too_short`, `too_long` |
| `website` | honeypot; must be empty. It sits in a container with the `hidden` attribute and has `tabindex="-1"` and `autocomplete="off"`. | If filled: respond **as if successful**, but do not send. |

- **Request limits:** reject bodies over 10 kB (413), any method other than GET/POST (405 with `Allow: GET, POST`), and content types other than `application/x-www-form-urlencoded` (415). Astro's `checkOrigin` rejects cross-site POSTs.
- **Rate limit:** best effort, in memory, keyed by the first IP in `x-forwarded-for`: 5 submissions per 10 minutes per instance. This does not hold across serverless instances, which is a documented limitation. If the Vercel plan supports it, the owner should **also** add a Vercel Firewall rate-limit rule on `/contact/submit/`. **No CAPTCHA**: it creates accessibility barriers.
- **Email (nodemailer, SMTP):**
  - text-only, with no `html` property;
  - `from: CONTACT_FROM`, `to: CONTACT_TO`, `replyTo: <validated email>`;
  - Subject: `Portfolio contact — <name>`, with CR/LF stripped and the name truncated to 80 characters;
  - timeouts: `connectionTimeout: 10000`, `greetingTimeout: 10000`, `socketTimeout: 20000`;
  - if configuration is missing: respond 503 and re-render with a generic "The form is temporarily unavailable. Email me at <address>." message.
- **Secrets:** declare them with the `astro:env` schema (`context: 'server', access: 'secret'`): `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_FROM`, `CONTACT_TO`. Rewrite `.env.example` with these names and placeholder values only. In tests, `CONTACT_TRANSPORT=json` selects nodemailer's `jsonTransport`.
- **Delete:** `server.js`, `api/`, `src/i18n/api-messages.ts`, and run `npm rm express dotenv`. Messages now come from the UI strings, keyed by error code.
- **Security headers** in `vercel.json`:
  ```json
  {
    "headers": [
      { "source": "/(.*)", "headers": [
        { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        { "key": "Cross-Origin-Opener-Policy", "value": "same-origin" }
      ]},
      { "source": "/_astro/(.*)", "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]}
    ]
  }
  ```
  Then confirm the built HTML contains **no** inline `<script>` without `src` and no `style=""` attributes (`grep -rPn '<script(?![^>]*\bsrc=)|\sstyle="' .vercel/output/static` must print nothing). If an inline script cannot be avoided (for example from analytics), allow it with a hash, using Astro's CSP feature if available. **Never use `'unsafe-inline'`.** Check that `Strict-Transport-Security` is present on the deployed site with `curl -sI`.
- **Tests:**
  - table-driven unit tests for every validation rule, the subject sanitiser, the honeypot, the rate limiter and the configuration checks;
  - an integration test of the submit handler using `jsonTransport` that asserts the email has no `html`, the right `replyTo` and a single-line subject;
  - e2e tests (on `astro dev` with `CONTACT_TRANSPORT=json`): valid submission → sent page; invalid email → error summary focused, values preserved, field has `aria-invalid="true"` and is linked to its error through `aria-describedby`; honeypot → looks successful but no email is sent; GET on the submit URL → 303.
- **Privacy page (T07):** the copy covers what the form collects, why, where it goes (the owner's inbox), retention, hosting logs (Vercel), analytics per D-11, and rights and contact. The owner must confirm it. Spanish LSSI-CE may require a legal notice ("aviso legal") if the site offers services professionally; **the owner should check this**. Leave a footer slot for it.

### 9.2 Workstream 4B: Performance

- Configure `lighthouserc.cjs` (mobile) and `lighthouserc.desktop.cjs`:
  - URLs: every route in both locales, including every project page;
  - `numberOfRuns: 3`;
  - assertions from §3.1: categories accessibility, best-practices and seo `minScore: 1`; performance `minScore: 0.95`; `cumulative-layout-shift` ≤ 0.01; `largest-contentful-paint` ≤ 2000; `total-blocking-time` ≤ 50; `resource-summary:script:size` ≤ 15360; `resource-summary:third-party:count` = 0.
  - Serve the static output (`.vercel/output/static`) with a static server that serves `404.html` for unknown paths.
- **Check:**
  - every `<img>` has `width`/`height`;
  - images wider than 480 px have a `srcset`;
  - only the LCP image is eager;
  - each template's LCP element is documented;
  - ≤ 2 font files load on first view;
  - no image transfer exceeds 200 kB at the largest width served;
  - the LCP image is ≤ 100 kB.
- Do **not** add prefetching or any other JS unless a measurement shows a benefit and the owner agrees.
- Write `docs/perf/PERF_REPORT.md` with a before/after table against `docs/baseline/BASELINE.md`.

### 9.3 Workstream 4C: Accessibility to "100/100" (definition in §3.1)

1. **Automated matrix.** Run axe on every URL × locale × theme (`emulateMedia({ colorScheme })`) × viewport (360, 768, 1440), plus these states: contact page with errors shown, focus on each interactive element, and the 404 page. Tags as in §3.1. Required result: **0 violations**.
2. **`html-validate`** on all built HTML: 0 errors (use the `html-validate:recommended` and `html-validate:a11y` presets).
3. **Aria snapshots** (from Phase 3) stay up to date.
4. **Keyboard tests.** Assert the Tab order on each template (a list of accessible names in sequence). Assert there is no `tabindex` > 0. Assert that every focused element has a computed `outline-width` ≥ 3 px and is not covered: `document.elementFromPoint` at the element's centre must return the element or one of its descendants (WCAG 2.4.11/2.4.12).
5. **Target size test.** Every interactive element except inline links inside a paragraph has a bounding box ≥ 44×44 CSS px (2.5.5 AAA).
6. **Reflow test.** At a 320×640 viewport, `document.documentElement.scrollWidth` ≤ 320 on every page (1.4.10).
7. **Text spacing test.** Inject `* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }`, then assert that no element with `overflow: hidden` clips its content (`scrollHeight` > `clientHeight` or `scrollWidth` > `clientWidth`), and keep screenshots for review (1.4.12).
8. **Forced colours.** With `emulateMedia({ forcedColors: 'active' })`, take screenshots for review and run axe; the focus outline must still be visible.
9. **Reduced motion.** With `reducedMotion: 'reduce'`, every element has a computed `transition-duration` of `0s`.
10. **No third parties and no cookies.** A request listener asserts every request is same-origin, and `context.cookies()` is empty after visiting every page and submitting the form.
11. **Manual protocol** (Appendix B), run by the owner or a human tester. Record the results in `docs/accessibility/AUDIT_<YYYY-MM-DD>.md`.
12. **Accessibility statement (T08), EN/ES:** standard (WCAG 2.2), conformance claimed (AA, plus the listed AAA criteria), date of the last review, test methods (automated + manual), the assistive-technology and browser combinations tested, known limitations (for example, external sites such as Steam and itch.io are outside the owner's control), how to give feedback (email), and a target response time confirmed by the owner.

### Exit criteria (Phase 4)

`npm run verify` (Appendix F) passes. Lighthouse reaches 100/100/100 (Accessibility, Best Practices, SEO) and ≥ 95 Performance on every URL. axe is 0 across the full matrix. The manual audit finds no Level A or AA failures and no failures of the targeted AAA criteria. The performance report is committed. The owner signs off.

---

## 10. Phase 5: Iteration and release

### 10.1 Iteration loop

- Record owner feedback in `docs/FEEDBACK_LOG.md` with columns: ID · date · page · request · type (copy / visual / behaviour / bug) · decision · guide section affected · PR · status.
- **Change control:**
  - **Visual change:** update `STYLE_GUIDE.md`, the tokens, the specimen and the reference images, and bump the guide's minor version. Then change the code, then update the visual baselines, with the owner's explicit approval.
  - **Copy change:** update the copy deck first.
  - **Behaviour change:** add or adjust the tests first.
- Every iteration PR passes `npm run verify`. Never lower a threshold to make a gate pass.

### 10.2 Release checklist

1. Environment variables are set in Vercel for Production and Preview. The domain and HTTPS work. `site` in `astro.config.mjs` matches the domain.
2. On the preview deployment: click through every page in EN and ES; send one real message through the contact form and confirm it arrives as text-only, with the right reply-to; run Lighthouse CI against the preview URL; check the headers with `curl -sI`.
3. `robots.txt` and the sitemap are reachable and reference absolute URLs. Optionally, the owner submits the sitemap in Google Search Console.
4. DevTools shows no cookies, nothing in `localStorage`, and no third-party requests.
5. After the owner approves, merge and tag `v1.0.0`. Rollback uses Vercel Instant Rollback to the previous deployment.

### 10.3 Maintenance

- Dependabot runs weekly; CI must stay green.
- Re-run the manual accessibility protocol after any significant UI change, and at least every 12 months. Update the date on the accessibility statement each time.

### 10.4 Out of scope unless the owner asks

Print stylesheet, manual theme toggle, CV page, video or audio media (which would require captions, transcripts and audio description under WCAG 1.2.x), blog, RSS, localised URL segments.

---

## Appendix A: Accessibility requirements catalogue (WCAG 2.2)

**Target:** every Level A and AA criterion, plus the AAA criteria marked ★. WCAG 3.0 is still a Working Draft (September 2026) and does not replace WCAG 2.2. EN 301 549 v4.1.1 (published in September 2026) moves the European baseline to WCAG 2.2 AA, so WCAG 2.2 is the correct standard here.

Verify: **Auto** = axe, Lighthouse, html-validate or a custom Playwright test; **Man** = the manual protocol in Appendix B.

| SC | Level | Requirement on this site | Verify | Phase |
|---|---|---|---|---|
| 1.1.1 Non-text Content | A | Informative images have alt text from the copy deck; decorative images use `alt=""`; icons are `aria-hidden="true"`; the logo SVG's accessible name equals the visible name. | Auto + Man | 2, 3 |
| 1.2.1–1.2.5 Time-based media | A/AA | N/A (no audio or video). Adding media later requires captions, a transcript and audio description. | — | — |
| 1.3.1 Info and Relationships | A | Landmarks: `header`, `nav` (labelled "Main" / "Principal", without the word "navigation"), `main`, `footer`. One `h1` per page and no skipped levels. Lists use `ul`/`ol`/`dl`. Labels use `<label for>`. | Auto + Man | 3 |
| 1.3.2 Meaningful Sequence | A | DOM order equals visual order; no CSS `order` or reversal. | Man (CSS off) + aria snapshot | 3 |
| 1.3.3 Sensory Characteristics | A | No instruction depends on shape, position or colour. | Copy test + Man | 2 |
| 1.3.4 Orientation | AA | No orientation lock. | Man | 3 |
| 1.3.5 Identify Input Purpose | AA | `autocomplete="name"` and `autocomplete="email"`. | Auto | 3 |
| 1.4.1 Use of Color | A | Links in text are underlined; the current page has a 3 px underline; errors have an icon plus text. | Man | 1, 3 |
| 1.4.2 Audio Control | A | N/A (no audio). | — | — |
| 1.4.3 Contrast (Minimum) | AA | Covered by 1.4.6. | Auto | 1 |
| ★ 1.4.6 Contrast (Enhanced) | AAA | All text ≥ 7:1 against its background (`check-contrast.mjs`); no text over images; no opacity on text. | Auto | 1, 3 |
| 1.4.4 Resize Text | AA | Sizes in rem; no fixed-height text containers; 200% zoom loses nothing. | Man + Auto | 3 |
| 1.4.5 Images of Text | AA | None except the logo. | Man | 3 |
| ★ 1.4.9 Images of Text (No Exception) | AAA | Same as 1.4.5; logotypes are exempt. | Man | 3 |
| ★ 1.4.8 Visual Presentation | AAA | Line length ≤ 68ch; text not justified; body line height ≥ 1.5; paragraph spacing ≥ 1.5× line spacing (guide: 28 px margin on 28 px lines); no horizontal scrolling at 200%; users can override colours (no `!important` colours outside reduced-motion and forced-colours rules). | Man | 1, 3 |
| 1.4.10 Reflow | AA | At 320 CSS px wide: no horizontal scrolling and no loss of content. | Auto + Man | 3, 4C |
| 1.4.11 Non-text Contrast | AA | Input borders, button borders, the focus ring and meaningful icons are ≥ 3:1. | Auto (script) + Man | 1 |
| 1.4.12 Text Spacing | AA | No content is lost under the text-spacing overrides. | Auto + Man | 4C |
| 1.4.13 Content on Hover or Focus | AA | No tooltips or hover-revealed content. | Man | 3 |
| 2.1.1 Keyboard / ★ 2.1.3 No Exception | A/AAA | Native `a`, `button`, `input` and `textarea` only; no click handlers on `div`s. | Auto (lint) + e2e | 3 |
| 2.1.2 No Keyboard Trap | A | Nothing traps focus. | e2e | 3 |
| 2.1.4 Character Key Shortcuts | A | No single-key shortcuts. | Man | 3 |
| 2.2.1 Timing Adjustable / ★ 2.2.3 No Timing | A/AAA | No time limits anywhere, including the form. | Man | 4A |
| 2.2.2 Pause, Stop, Hide | A | No moving, blinking or auto-updating content (Vanta removed). | Man | 3 |
| ★ 2.2.4 Interruptions | AAA | No pop-ups, banners or chat widgets. | Man | 3 |
| 2.3.1 / ★ 2.3.2 Three Flashes | A/AAA | Nothing flashes. | Man | 3 |
| ★ 2.3.3 Animation from Interactions | AAA | No transform, parallax or scroll animations; 150 ms colour transitions only, removed under reduced motion. | e2e | 3, 4C |
| 2.4.1 Bypass Blocks | A | The skip link is the first focusable element and targets `main` (`tabindex="-1"`); landmarks exist. | e2e | 3 |
| 2.4.2 Page Titled | A | Unique titles in the form `{Page} — {Name}`, localised. | Auto (unit test over built HTML) | 3 |
| 2.4.3 Focus Order | A | Logical (DOM) order. | e2e | 3 |
| 2.4.4 Link Purpose / ★ 2.4.9 Link Only | A/AAA | Link text makes sense on its own; a card's link is the project title; external links name their destination. | Copy test + Man | 2, 3 |
| 2.4.5 Multiple Ways | AA | Primary navigation, footer links and the HTML site-map page. | Man | 3 |
| 2.4.6 Headings and Labels / ★ 2.4.10 Section Headings | AA/AAA | Descriptive headings; content is organised by h2/h3. | Man | 2, 3 |
| 2.4.7 Focus Visible / ★ 2.4.13 Focus Appearance | AA/AAA | 3 px solid outline at 2 px offset in the focus colour (≥ 3:1 against adjacent colours); never removed. | e2e + Man | 1, 3 |
| ★ 2.4.8 Location | AAA | `aria-current="page"` with a visual indicator; a breadcrumb on project detail pages. | Man | 3 |
| 2.4.11 Focus Not Obscured (Min) / ★ 2.4.12 (Enhanced) | AA/AAA | The header is not sticky and there are no fixed overlays; the `elementFromPoint` test. | e2e | 3, 4C |
| 2.5.1 Pointer Gestures / 2.5.7 Dragging | A/AA | No path gestures and no dragging. | Man | 3 |
| 2.5.2 Pointer Cancellation | A | Native controls only. | Man | 3 |
| 2.5.3 Label in Name | A | No `aria-label` overrides visible text. | Lint + aria snapshot | 3 |
| 2.5.4 Motion Actuation | A | N/A. | — | — |
| 2.5.8 Target Size (Min) / ★ 2.5.5 (Enhanced) | AA/AAA | ≥ 44×44 CSS px, except inline links inside text. | e2e | 3, 4C |
| ★ 2.5.6 Concurrent Input Mechanisms | AAA | No restriction on input type. | Man | 3 |
| 3.1.1 Language of Page | A | `<html lang>` equals the page locale. | Auto | 3 |
| 3.1.2 Language of Parts | AA | The language link is `lang="es"`/`lang="en"` with `hreflang`; foreign phrases are marked (proper names are exempt). | Man + test | 3 |
| ★ 3.1.3 Unusual Words / ★ 3.1.4 Abbreviations | AAA | Jargon is avoided or explained; abbreviations are expanded on first use per page (e.g. "QA (quality assurance)"). | Man | 2 |
| ★ 3.1.5 Reading Level | AAA | Plain language: sentences ≤ 25 words, active voice. | Man | 2 |
| 3.2.1 On Focus / 3.2.2 On Input / ★ 3.2.5 Change on Request | A/AAA | No context change on focus or input; no new windows; the form submits only from its button. | Lint + e2e | 3 |
| 3.2.3 Consistent Navigation / 3.2.4 Consistent Identification | AA | Header, navigation and footer are identical on every page. | Aria snapshot | 3 |
| 3.2.6 Consistent Help | A | A contact link sits in the same place in the footer on every page. | e2e | 3 |
| 3.3.1 Error Identification | A | A text error per field, plus an error summary linking to the fields. | e2e | 4A |
| 3.3.2 Labels or Instructions / ★ 3.3.5 Help | A/AAA | Visible labels; hints (e.g. the message length); every field is required, and an intro sentence says so. | Man | 3 |
| 3.3.3 Error Suggestion | AA | Messages say how to fix the problem ("Enter an email address like name@example.com"). | Copy deck | 2, 4A |
| 3.3.4 / ★ 3.3.6 Error Prevention | AA/AAA | Input is checked and the user can correct it before anything is sent. | e2e | 4A |
| 3.3.7 Redundant Entry | A | Values are kept when there are errors. | e2e | 4A |
| 3.3.8 / ★ 3.3.9 Accessible Authentication | AA/AAA | No authentication and no CAPTCHA. | — | 4A |
| 4.1.2 Name, Role, Value | A | Native semantics; ARIA only where no native element exists. | Auto + aria snapshot | 3 |
| 4.1.3 Status Messages | AA | The error page's title is prefixed "Error:", and the error summary (`tabindex="-1"`, `autofocus`) receives focus; the "sent" page has its own h1. | e2e + Man | 4A |

**Beyond WCAG (applied best practice):**
- Support `prefers-reduced-motion`, `prefers-color-scheme`, `prefers-contrast: more` and `forced-colors: active`.
- Never block zoom.
- The site works without JS.
- Links navigate and buttons act.
- No `title` attributes used for information.
- Inputs are ≥ 16 px (prevents iOS auto-zoom).
- Text-selection colours meet contrast.
- No ARIA where HTML suffices (the first rule of ARIA).
- Plain language.
- Identical scope in both languages.

---

## Appendix B: Manual accessibility test protocol

The agent cannot run screen readers. The owner or a human tester runs this protocol; the agent prepares it and records the results.

| # | Environment | Scope |
|---|---|---|
| 1 | Keyboard only (Chrome, Firefox desktop) | All templates, both languages |
| 2 | NVDA (latest) + Firefox; NVDA + Chrome (Windows) | All templates |
| 3 | VoiceOver + Safari (macOS) | All templates |
| 4 | VoiceOver + Safari (iOS) | Home, a project page, Contact |
| 5 | TalkBack + Chrome (Android) | Home, a project page, Contact |
| 6 | Windows Contrast themes ("Aquatic", "Desert") + Edge | All templates |
| 7 | Browser zoom 200% and 400% in a 1280 px-wide window | All templates |
| 8 | Text-only zoom 200% (Firefox "Zoom text only") | All templates |
| 9 | Text-spacing bookmarklet | All templates |
| 10 | OS "reduce motion" turned on | All templates |
| 11 | Voice control (macOS Voice Control or Windows Voice Access): "Click Projects", "Click Send message" | Header, Contact |
| 12 | JavaScript disabled | All templates, including a contact submission with errors |
| 13 | CSS disabled (reading order) | All templates |
| 14 | A real 320–360 px wide phone | All templates |

**Task scripts** (each run with environments 1, 2, 3 and 5):
1. From Home, open the Night of Wolves page and then its Steam page.
2. Switch to Spanish on a project page and confirm you land on the same project in Spanish.
3. Send a message with an invalid email address, fix it, and send again.
4. Find the accessibility statement and the privacy policy.
5. Use the skip link on three different pages.

**Result file template** (`docs/accessibility/AUDIT_<date>.md`): tester, date, environment versions, then one row per task × environment: pass/fail, WCAG SC, notes, defect ID.

---

## Appendix C: Content rules

### C.1 Disposition of every current string group (`src/data/portfolioData{EN,ES}.ts`)

| Group / key | Action |
|---|---|
| `NAV_ITEMS[*].label` | Rewrite: "Projects", "About", "Contact" (Home is reached through the wordmark). No numbering, no `//`. |
| `HEADER_TEXT.siteName` | "2High2Work" (D-01) |
| `HEADER_TEXT.siteSubtitle` | Rewrite as a factual role line, in sentence case |
| `HEADER_TEXT.footerTitle`, `footerCredit` | Delete; the footer becomes `© {year} {name}` plus links |
| `HEADER_TEXT.skipToMain` | Keep ("Skip to main content" / "Saltar al contenido principal") |
| `HEADER_TEXT.mainNavigationLabel` | Rewrite: "Main" / "Principal" (the landmark role already says "navigation") |
| `HEADER_TEXT.openNavigationMenu`, `closeNavigationMenu` | Delete (no menu button) |
| `LANDING_TEXT.landingAria`, `welcome`, `note`, `aboutThisSite*`, `navigation*`, `founderLabel` | Delete |
| `LANDING_TEXT.overview` | Rewrite as the lede, with verified facts |
| `LANDING_TEXT.exploreProjects`, `getInTouch` | Rewrite: "View projects" / "Ver proyectos", "Contact me" / "Contactar" |
| `PROJECT_SECTION_TEXT.*` | Keep, rewritten: list title ("Projects"), overview heading ("Overview"), responsibilities heading ("My role"), stack heading ("Technologies"), back link ("All projects"). Delete the rest (`headingAria`, `viewDetailBadge`, `openPage*`, the aria labels, the "Click a card…" instruction). |
| `ABOUT_SECTION_TEXT.*` | Delete everything; About gets h2s for "Experience" and "Skills" (D-02) |
| `ABOUT_DATA.header` | "About" / "Sobre mí" |
| `ABOUT_DATA.tagline` | Delete |
| `ABOUT_DATA.bioParagraphs` | Rewrite from the owner's facts; no platitudes |
| `ABOUT_DATA.stats`, `philosophy` | Delete |
| `CONTACT_SECTION_TEXT.*` | Rewrite: labels in sentence case, no placeholders, hints added, an error message per code, "Other ways to contact me". Delete the portrait label and `headingAria`. |
| `PORTRAIT_TEXT.*` | Delete (alt text now lives on each `ImageAsset`) |
| `PROJECT_TEXTS[*]` | Migrate to `Project` (§7.3): titles in proper case, `subtitle` split into `kind`/`organization`/`status`, `metrics` becomes verified `responsibilities`, `placeholderText` becomes real alt text |
| `TOWER_TEXT` | Delete (together with the route) |
| `FOOTER_TEXT` | Rewrite |
| `ARIA_TEXT.*` | Delete (no overrides of visible names) |
| `CONTACT_API_TEXT` | Move to `src/i18n/api-messages.ts` (Phase 2), then replace with error codes (Phase 4A) |

### C.2 Banned patterns (enforced by `tests/unit/copy.test.ts` on every string value)

| Pattern | Regex (JS, flags `u`) | Reason |
|---|---|---|
| Double-slash decorator | `\/\/` | Flavour |
| Underscore inside words | `[\p{L}]_[\p{L}]` | Flavour; screen readers say "underscore" |
| Bracket decorators | `\[[^\]]*\]` | Flavour (`[+]`, `[ INIT ]`) |
| Arrow or chevron characters | `[←→⟵⟶»«]\|->\|<-\|^>\s` | Use icons instead |
| All-caps word of 4+ letters not on the allowlist | `\b[A-ZÁÉÍÓÚÑ]{4,}\b` (minus the allowlist) | Sentence case |
| Exclamation marks | `[!¡]` | Tone |
| Emoji | `\p{Extended_Pictographic}` | Tone |
| Three dots | `\.\.\.` | Use "…" only in "Sending…" |
| Pseudonym | `\b2\.2\b` | D-01 |
| Easter-egg and pastiche vocabulary (case-insensitive) | `secret\|tower\|glitch\|stealing\|transmission\|payload\|telemetry\|system:\|init_mode` | Flavour |
| Vague link text (case-insensitive) | `click here\|haz clic\|read more\|leer más\|click a card` | WCAG 2.4.4 |
| Gendered welcome | `bienvenid[oa]` | Neutral Spanish |
| Placeholder text | `lorem\|placeholder` | Unfinished copy |
| Owner TODO | `TODO\(owner\)` | Warning in Phase 2; **failure** from the end of Phase 3 |

---

## Appendix D: Performance budgets

| Resource (per page, first visit, compressed) | Budget |
|---|---|
| HTML | ≤ 30 kB |
| CSS (all files) | ≤ 20 kB |
| JavaScript | ≤ 15 kB (target: only the analytics script if D-11 keeps it, plus the legacy redirect on Home) |
| Fonts | ≤ 2 files, ≤ 80 kB total |
| LCP image | ≤ 100 kB |
| Any single image at its largest width served | ≤ 200 kB |
| Total transfer on Home (cold cache) | ≤ 300 kB |
| Requests on Home (cold cache) | ≤ 15 |
| Third-party requests | 0 |

Core Web Vitals "good" thresholds, for reference: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, measured at the 75th percentile of real visits. This project's lab targets (§3.1) are stricter on purpose.

---

## Appendix E: Proposed tokens (contrast verified 2026-12-10)

These are the starting values for Phase 1. All ratios were computed with the WCAG 2.x relative-luminance formula. Phase 1 may adjust a value only if `check-contrast.mjs` still passes.

### Colour: dark theme

| Token | Hex | Contrast on bg `#0A0A0A` / surface `#141414` / surface-2 `#1F1F1F` | Use |
|---|---|---|---|
| `--color-bg` | `#0A0A0A` | — | Page background |
| `--color-surface` | `#141414` | — | Cards, panels |
| `--color-surface-2` | `#1F1F1F` | — | Inputs, nested panels |
| `--color-text` | `#F2F2F2` | 17.68 / 16.46 / 14.72 | All primary text |
| `--color-text-muted` | `#B4B4B4` | 9.55 / 8.89 / 7.95 | Secondary text (≥ 7:1 everywhere) |
| `--color-border-strong` | `#808080` | 5.01 / — / 4.17 | Control borders (≥ 3:1) |
| `--color-border-subtle` | `#333333` | 1.57 (decorative only) | Dividers that carry no meaning |
| `--color-focus` | `#FFDD00` | 14.70 / 13.68 / 12.24 | Focus outline |
| `--color-error` | `#FF9B94` | 9.77 / 9.10 / 8.14 | Error text and icons |
| `--color-success` | `#7FDCA4` | 11.95 / 11.12 / 9.95 | Success text and icons |
| `--color-action-bg` / `--color-action-text` | `#F2F2F2` / `#0A0A0A` | 17.68 | Primary button |
| `--color-action-bg-hover` | `#D4D4D4` | 13.36 (with action text) | Primary button, hover state |

### Colour: light theme

| Token | Hex | Contrast on bg `#FFFFFF` / surface `#F5F5F5` / surface-2 `#EBEBEB` | Use |
|---|---|---|---|
| `--color-bg` | `#FFFFFF` | — | Page background |
| `--color-surface` | `#F5F5F5` | — | Cards, panels |
| `--color-surface-2` | `#EBEBEB` | — | Inputs, nested panels |
| `--color-text` | `#111111` | 18.88 / 17.32 / 15.84 | All primary text |
| `--color-text-muted` | `#4D4D4D` | 8.45 / 7.75 / 7.09 | Secondary text |
| `--color-border-strong` | `#767676` | 4.54 / 4.17 / 3.81 | Control borders |
| `--color-border-subtle` | `#D4D4D4` | 1.48 (decorative only) | Dividers |
| `--color-focus` | `#0B57D0` | 6.39 / 5.86 / 5.36 | Focus outline |
| `--color-error` | `#8B0F0A` | 9.68 / 8.87 / 8.12 | Error text and icons |
| `--color-success` | `#0B5227` | 9.33 / 8.56 / 7.83 | Success text and icons |
| `--color-action-bg` / `--color-action-text` | `#111111` / `#FFFFFF` | 18.88 | Primary button |
| `--color-action-bg-hover` | `#333333` | 12.63 (with action text) | Primary button, hover state |

The focus outline is always drawn 2 px **outside** the element, so its contrast is measured against the page or surface background, not against the button.

For comparison, the current site's `text-zinc-500` (`#71717B`) on black measures **4.35:1**, which fails AA.

### Type scale (px at the default 16 px root; implement in rem)

| Role | sm (< 640) | md (640–1023) | lg (≥ 1024) | Weight | Notes |
|---|---|---|---|---|---|
| display (h1) | 32 / 40 | 40 / 48 | 48 / 56 | 700 | letter-spacing −0.01em |
| h2 | 24 / 32 | 28 / 36 | 32 / 40 | 700 | |
| h3 | 20 / 28 | 22 / 30 | 24 / 32 | 700 | |
| lede | 20 / 30 | 20 / 30 | 22 / 34 | 400 | |
| body | 18 / 28 | 18 / 28 | 18 / 28 | 400 | paragraph spacing 28 |
| small | 16 / 24 | 16 / 24 | 16 / 24 | 400 | captions, metadata; **the minimum size anywhere** |
| mono | 16 / 24 | 16 / 24 | 16 / 24 | 400 | technology tags, code |

### Other tokens

| Group | Values |
|---|---|
| Space | 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px (as rem) |
| Layout | Container max width 1120 px. Reading measure 68ch. Grid: sm 4 columns / 16 gutter / 16 margin; md 8 / 24 / 32; lg 12 / 24 / 48. |
| Controls | Minimum height 48 px; padding 12 px 20 px; input border 2 px `--color-border-strong`; textarea minimum height 192 px |
| Target | Minimum 44×44 px |
| Borders | Divider 1 px; control 2 px; focus 3 px at 2 px offset; radius 0 |
| Motion | `--duration-fast: 150ms`; `--easing-standard: cubic-bezier(0.2, 0, 0, 1)`; 0 ms under reduced motion |
| Icons | 20 px inline, 24 px standalone, 2 px stroke |
| Images | Cover 16:9 (source ≥ 1600 px wide); portrait 4:5 (source ≥ 1000 px wide) |

---

## Appendix F: Command reference (target state after Phase 3/4)

```bash
npm run dev            # astro dev
npm run build          # astro build
npm run check          # astro check (TypeScript + .astro)
npm run lint           # eslint .
npm run lint:css       # stylelint "src/**/*.{css,astro}" "docs/style-guide/**/*.css"
npm run tokens         # node scripts/build-tokens.mjs
npm run contrast       # node scripts/check-contrast.mjs
npm run test:unit      # vitest run
npm run test:e2e       # playwright test (navigation, keyboard, no-JS, legacy hashes, contact)
npm run test:a11y      # playwright test --project=a11y (axe matrix, target size, reflow, spacing, forced colours)
npm run test:visual    # playwright test --project=visual (in the Playwright Docker image)
npm run validate:html  # html-validate ".vercel/output/static/**/*.html"
npm run lhci           # lhci autorun (mobile) && lhci autorun --config=lighthouserc.desktop.cjs
npm run verify         # runs all of the above in order; must exit 0
```

In Phase 0 the project is still Vite: `typecheck` = `tsc --noEmit -p .`, and `build` = `vite build`.

---

## Appendix G: Owner questionnaire (send at the start of Phase 2; D-01 and D-09 earlier)

1. **Identity (D-01):** *answered 2026-12-10:* "2High2Work" is both name and brand; the owner is a Gooblin Studio team member; "2.2" is retired.
2. **Domain (D-09):** *answered 2026-12-10:* `https://www.2high2.work`, connected to the Vercel project.
3. **Headline:** in one sentence, what is your current professional role at Gooblin Studio (job title and what you work on)?
4. **Experience (D-02):** for each role: title, organisation, start and end month/year, location (or "remote"), 2–4 verifiable highlights. (Candidate facts exist in `git show 3c39847:src/data/portfolioDataEN.ts`; confirm or correct each one.)
5. **Night of Wolves:** your exact role, and what you did yourself versus the team; the current status; the release date if any; the Steam URL; whether you may share screenshots. A cover image ≥ 1600 px wide is needed.
6. **Gooblin Studio website:** the year built, the actual stack, your role, and whether the site is still live. A cover image is needed.
7. **Pong in Caroteo:** year, platform, your role and the art credits, the itch.io URL. A cover image is needed.
8. **Other projects (D-03):** should VanLifeRentals, Shopify Academy or anything else be included?
9. **Skills:** the tools and languages you want listed, grouped as you prefer (no self-rated levels).
10. **Portrait (D-08):** which photo, if any? How would you describe it for alt text?
11. **Contact (D-13):** which email address should be published? Which profile links (GitHub, LinkedIn, itch.io)?
12. **Availability statement:** should the site say what kinds of work you are open to? If so, what exactly?
13. **Response time:** what response time can the accessibility statement promise for feedback?
14. **Privacy:** confirm the privacy-page facts: data recipient, retention, and analytics (D-11). Do you need a legal notice (aviso legal)?
15. **Languages:** any preferences for Spanish terminology, and confirm the `tú` register.
16. **CV (D-16):** do you want to offer a CV? In which format?
17. **Architecture (D-05):** do you agree with moving to Astro, or should the site stay on React + Vite?

---

## Appendix H: Sources (research done 2026-12-10)

- W3C, *What's New in WCAG 2.2*: https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- W3C, *Understanding WCAG 2.2*: https://www.w3.org/WAI/WCAG22/Understanding/
- W3C, *WCAG 3 Introduction* (still a Working Draft; does not replace WCAG 2.2): https://www.w3.org/WAI/WCAG3
- Chrome for Developers, *Lighthouse accessibility score* (weighted pass/fail axe audits; manual testing required): https://developer.chrome.com/docs/lighthouse/accessibility/scoring
- WebAIM, *The WebAIM Million* (the most common errors are low contrast, missing alt text, missing form labels, empty links, empty buttons and missing document language): https://webaim.org/projects/million/
- Deque, *EN 301 549 v4.1.1 is final* (European baseline moves to WCAG 2.2 AA): https://www.deque.com/blog/en-301-549-v4-1-1-is-final-what-changed-what-it-means-and-what-you-should-do/
- web.dev, *Defining the Core Web Vitals thresholds*: https://web.dev/articles/defining-core-web-vitals-thresholds
- GOV.UK Design System, *Focus states*: https://design-system.service.gov.uk/get-started/focus-states/
- GOV.UK Design System, *Error summary*: https://design-system.service.gov.uk/components/error-summary/
- W3C, *ARIA Authoring Practices Guide*: https://www.w3.org/WAI/ARIA/apg/
- Fontsource, *Atkinson Hyperlegible Next*: https://fontsource.org/fonts/atkinson-hyperlegible-next/about
- Fontsource, *Atkinson Hyperlegible Mono*: https://fontsource.org/fonts/atkinson-hyperlegible-mono/about
- Design Tokens Community Group, *Format specification*: https://tr.designtokens.org/format/
- Astro docs, *Internationalization*: https://docs.astro.build/en/guides/internationalization/
- Astro docs, *On-demand rendering*: https://docs.astro.build/en/guides/on-demand-rendering/
- Astro docs, *Vercel adapter*: https://docs.astro.build/en/guides/integrations-guide/vercel/
- axe-core, *Rule descriptions*: https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md
