// Phase 0 baseline summary (docs/REVAMP_PLAN.md, task 0.8).
//
//   node tests/baseline/summarize.mjs [baseline-dir]     # default: docs/baseline
//
// 1. Compacts the Lighthouse reports in <dir>/lighthouse: any string over 2,000 characters is
//    truncated, and any array over 50 items is cut (with no robots.txt, the SPA fallback returns the 1 MB index.html and Lighthouse
//    embeds it in the robots-txt audit), then the HTML report is regenerated from the compacted JSON.
// 2. Prints Markdown tables for Lighthouse scores and metrics and for axe violations.
import fs from 'node:fs';
import path from 'node:path';
import { ReportGenerator } from 'lighthouse/report/generator/report-generator.js';

const dir = process.argv[2] ?? 'docs/baseline';
const lhDir = path.join(dir, 'lighthouse');
const axeDir = path.join(dir, 'axe');
const MAX_STRING = 2000;
const MAX_ITEMS = 50;

const PAGE_ORDER = ['home', 'projects', 'project-proj-1', 'about', 'contact'];
const PAGE_URL = {
  home: '/',
  projects: '/#projects',
  'project-proj-1': '/#projects/proj-1',
  about: '/#about',
  contact: '/#contact',
};

const truncate = (value) => {
  if (typeof value === 'string') {
    return value.length > MAX_STRING
      ? `${value.slice(0, MAX_STRING)}… [truncated from ${value.length} characters]`
      : value;
  }
  if (Array.isArray(value)) {
    const kept = value.slice(0, MAX_ITEMS).map(truncate);
    return value.length > MAX_ITEMS ? [...kept, `… [${value.length - MAX_ITEMS} more items truncated]`] : kept;
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, truncate(v)]));
  }
  return value;
};

const out = [];
const print = (line = '') => out.push(line);

// ---------- Lighthouse ----------
const lhFiles = fs.existsSync(lhDir) ? fs.readdirSync(lhDir).filter((f) => f.endsWith('.report.json')) : [];
const reports = [];
for (const file of lhFiles) {
  const jsonPath = path.join(lhDir, file);
  const lhr = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  lhr.audits = truncate(lhr.audits);
  fs.writeFileSync(jsonPath, JSON.stringify(lhr, null, 2) + '\n');
  fs.writeFileSync(jsonPath.replace(/\.json$/, '.html'), ReportGenerator.generateReportHtml(lhr));
  const [, page, form] = /^(.*)-(mobile|desktop)\.report\.json$/.exec(file);
  reports.push({ page, form, lhr });
}
reports.sort(
  (a, b) => PAGE_ORDER.indexOf(a.page) - PAGE_ORDER.indexOf(b.page) || a.form.localeCompare(b.form),
);

if (reports.length) {
  const score = (lhr, id) => Math.round(lhr.categories[id].score * 100);
  const metric = (lhr, id) => lhr.audits[id]?.displayValue?.replace(/ /g, ' ') ?? 'n/a';
  print(`Lighthouse ${reports[0].lhr.lighthouseVersion}, one run per row.`);
  print();
  print('| URL | Form factor | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS | Speed Index |');
  print('|---|---|---|---|---|---|---|---|---|---|---|');
  for (const { page, form, lhr } of reports) {
    print(
      `| \`${PAGE_URL[page]}\` | ${form} | ${score(lhr, 'performance')} | ${score(lhr, 'accessibility')} | ` +
        `${score(lhr, 'best-practices')} | ${score(lhr, 'seo')} | ${metric(lhr, 'first-contentful-paint')} | ` +
        `${metric(lhr, 'largest-contentful-paint')} | ${metric(lhr, 'total-blocking-time')} | ` +
        `${metric(lhr, 'cumulative-layout-shift')} | ${metric(lhr, 'speed-index')} |`,
    );
  }
  print();

  // Failing audits (score < 1, excluding informative/manual/not-applicable), per category.
  for (const category of ['accessibility', 'best-practices', 'seo']) {
    const failing = new Map();
    for (const { page, form, lhr } of reports) {
      for (const ref of lhr.categories[category].auditRefs) {
        const audit = lhr.audits[ref.id];
        if (audit.score === null || audit.score === 1) continue;
        if (!failing.has(ref.id)) failing.set(ref.id, { title: audit.title, where: new Set() });
        failing.get(ref.id).where.add(`${PAGE_URL[page]} (${form})`);
      }
    }
    print(`Failing ${category} audits:`);
    print();
    if (!failing.size) print('- None');
    for (const [id, { title, where }] of failing) {
      const all = where.size === reports.length;
      print(`- \`${id}\`: ${title.replace(/`/g, '').replace(/\.$/, '')}. ${all ? 'All URLs and form factors.' : [...where].join(', ') + '.'}`);
    }
    print();
  }
}

// ---------- axe ----------
const axeFiles = fs.existsSync(axeDir) ? fs.readdirSync(axeDir).filter((f) => f.endsWith('.json')).sort() : [];
if (axeFiles.length) {
  const rules = new Map();
  const perCapture = [];
  for (const file of axeFiles) {
    const [, page, lang, viewport] = /^(.*)-(en|es)-(\d+x\d+)\.json$/.exec(file);
    const result = JSON.parse(fs.readFileSync(path.join(axeDir, file), 'utf8'));
    let nodes = 0;
    for (const v of result.violations) {
      nodes += v.nodes.length;
      if (!rules.has(v.id)) {
        rules.set(v.id, {
          impact: v.impact,
          help: v.help,
          tags: v.tags.filter((t) => /^wcag\d|^best-practice$/.test(t)),
          pages: new Set(),
          nodes: 0,
          captures: 0,
        });
      }
      const rule = rules.get(v.id);
      rule.pages.add(PAGE_URL[page]);
      rule.nodes += v.nodes.length;
      rule.captures += 1;
    }
    perCapture.push({ page, lang, viewport, rules: result.violations.length, nodes });
  }

  print(`axe-core ${JSON.parse(fs.readFileSync(path.join(axeDir, axeFiles[0]), 'utf8')).testEngine.version}, ${axeFiles.length} captures.`);
  print();
  print('Violations per rule (captures = URL × language × viewport combinations where the rule fails):');
  print();
  print('| Rule | Impact | Tags | Help | URLs | Captures | Nodes (sum) |');
  print('|---|---|---|---|---|---|---|');
  const impactOrder = ['critical', 'serious', 'moderate', 'minor'];
  for (const [id, r] of [...rules].sort(
    (a, b) => impactOrder.indexOf(a[1].impact) - impactOrder.indexOf(b[1].impact) || b[1].nodes - a[1].nodes,
  )) {
    const pages = PAGE_ORDER.map((p) => PAGE_URL[p]).filter((u) => r.pages.has(u));
    print(
      `| \`${id}\` | ${r.impact} | ${r.tags.join(', ')} | ${r.help} | ${pages.map((u) => `\`${u}\``).join(' ')} | ` +
        `${r.captures}/${axeFiles.length} | ${r.nodes} |`,
    );
  }
  print();

  const viewports = [...new Set(perCapture.map((c) => c.viewport))].sort(
    (a, b) => parseInt(a, 10) - parseInt(b, 10),
  );
  print('Violations per URL (each cell: rules violated / affected nodes):');
  print();
  print(`| URL | Language | ${viewports.join(' | ')} |`);
  print(`|---|---|${viewports.map(() => '---').join('|')}|`);
  for (const page of PAGE_ORDER) {
    for (const lang of ['en', 'es']) {
      const cells = viewports.map((vp) => {
        const c = perCapture.find((x) => x.page === page && x.lang === lang && x.viewport === vp);
        return c ? `${c.rules} / ${c.nodes}` : 'n/a';
      });
      print(`| \`${PAGE_URL[page]}\` | ${lang.toUpperCase()} | ${cells.join(' | ')} |`);
    }
  }
  print();
}

process.stdout.write(out.join('\n'));
