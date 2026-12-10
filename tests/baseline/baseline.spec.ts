/**
 * Phase 0 baseline capture (docs/REVAMP_PLAN.md, task 0.7).
 *
 * Records the current site for later comparison: a full-page screenshot and the
 * axe-core results for every baseline URL x language x viewport. Violations are
 * recorded, not asserted.
 *
 * Writes into the directory named by BASELINE_OUT and is skipped when it is not
 * set, so a normal `npm run test:e2e` never overwrites the committed baseline:
 *
 *   BASELINE_OUT=docs/baseline npx playwright test tests/baseline --workers=2
 */
import { test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT = process.env.BASELINE_OUT;

const PAGES = [
  { name: 'home', hash: '' },
  { name: 'projects', hash: '#projects' },
  { name: 'project-proj-1', hash: '#projects/proj-1' },
  { name: 'about', hash: '#about' },
  { name: 'contact', hash: '#contact' },
] as const;

const LANGUAGES = ['EN', 'ES'] as const;

const VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
] as const;

// The same rule set that Phase 4 gates on (REVAMP_PLAN.md §3.1).
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

test.skip(!OUT, 'Set BASELINE_OUT to run the baseline capture.');
// Vanta renders WebGL in software under headless Chromium, which is slow when workers run in parallel.
test.setTimeout(120_000);

for (const target of PAGES) {
  for (const language of LANGUAGES) {
    for (const viewport of VIEWPORTS) {
      const name = `${target.name}-${language.toLowerCase()}-${viewport.width}x${viewport.height}`;

      test(name, async ({ page }) => {
        await page.setViewportSize(viewport);
        if (language === 'ES') {
          await page.addInitScript(() => localStorage.setItem('preferredLanguage', 'ES'));
        }

        await page.goto(`/${target.hash}`);
        await page.waitForLoadState('networkidle');
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            Array.from(document.images)
              .filter((img) => !img.complete)
              .map((img) => new Promise((resolve) => img.addEventListener('loadend', resolve, { once: true }))),
          );
        });

        const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
        await fs.mkdir(path.join(OUT!, 'axe'), { recursive: true });
        await fs.writeFile(
          path.join(OUT!, 'axe', `${name}.json`),
          JSON.stringify(
            {
              url: axe.url,
              testEngine: axe.testEngine,
              tags: AXE_TAGS,
              violations: axe.violations,
              incomplete: axe.incomplete,
            },
            null,
            2,
          ) + '\n',
        );

        // Make screenshots deterministic:
        // - hide the continuously animating Vanta WebGL background;
        // - settle CSS transitions (the ES language switch runs a colour transition just after mount);
        // - drop backdrop-filter, which adds +/-1 anti-aliasing noise between runs. With the canvas
        //   hidden and the page at the top, only flat black sits behind the header, so this does not
        //   change what is shown.
        await page.addStyleTag({
          content: 'canvas{visibility:hidden!important}*,*::before,*::after{transition:none!important;backdrop-filter:none!important}',
        });
        await page.evaluate(async () => {
          window.scrollTo({ top: 0, behavior: 'instant' });
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
        await page.screenshot({
          path: path.join(OUT!, 'screens', `${name}.png`),
          fullPage: true,
          animations: 'disabled',
        });
      });
    }
  }
}
