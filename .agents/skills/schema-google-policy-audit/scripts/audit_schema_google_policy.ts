import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ALL_DESTINATIONS } from '../../../../src/data/destinations.ts';
import { INITIAL_BLOG_POSTS, DEFAULT_SITE_SETTINGS } from '../../../../src/data/seedData.ts';

type Severity = 'pass' | 'warn' | 'fail' | 'info';

interface AuditItem {
  category: 'schema' | 'google-policy' | 'crawl-ai' | 'content-meta';
  severity: Severity;
  rule: string;
  target: string;
  detail: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

const checks: AuditItem[] = [];

function addCheck(item: AuditItem) {
  checks.push(item);
}

// 1. Inspect index.html baseline metadata
const indexHtmlPath = path.join(ROOT_DIR, 'index.html');
if (fs.existsSync(indexHtmlPath)) {
  const html = fs.readFileSync(indexHtmlPath, 'utf-8');
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  const ogImgMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);

  const titleLen = titleMatch?.[1]?.trim().length ?? 0;
  addCheck({
    category: 'content-meta',
    severity: titleLen >= 30 && titleLen <= 65 ? 'pass' : 'warn',
    rule: 'HTML Entry <title> Length',
    target: 'index.html',
    detail: `Found title (${titleLen} chars): "${titleMatch?.[1] ?? 'missing'}"`,
  });

  const descLen = descMatch?.[1]?.trim().length ?? 0;
  addCheck({
    category: 'content-meta',
    severity: descLen >= 120 && descLen <= 165 ? 'pass' : 'warn',
    rule: 'HTML Entry Meta Description Length',
    target: 'index.html',
    detail: `Description length is ${descLen} chars (target 120–160).`,
  });

  const ogImg = ogImgMatch?.[1] || '';
  const ogFileExists = ogImg.startsWith('/') && fs.existsSync(path.join(ROOT_DIR, 'public', ogImg.slice(1)));
  addCheck({
    category: 'content-meta',
    severity: ogFileExists ? 'pass' : 'fail',
    rule: 'Default OpenGraph Image Asset Exists',
    target: `public${ogImg}`,
    detail: ogFileExists ? `Verified ${ogImg} on disk.` : `Missing or external og:image (${ogImg}).`,
  });
}

// 2. Inspect SeoHead.tsx Schema.org graph & Google Policy Compliance
const seoHeadPath = path.join(ROOT_DIR, 'src/components/SeoHead.tsx');
if (fs.existsSync(seoHeadPath)) {
  const seoSrc = fs.readFileSync(seoHeadPath, 'utf-8');

  addCheck({
    category: 'schema',
    severity: seoSrc.includes("'@context': 'https://schema.org'") ? 'pass' : 'fail',
    rule: 'Schema.org @context Standard',
    target: 'src/components/SeoHead.tsx',
    detail: 'Verified https://schema.org JSON-LD context.',
  });

  const hasSelfServingReview = /'@type':\s*'(AggregateRating|Review)'/.test(seoSrc);
  addCheck({
    category: 'google-policy',
    severity: hasSelfServingReview ? 'fail' : 'pass',
    rule: 'Google Self-Serving Review Snippet Policy',
    target: 'src/components/SeoHead.tsx',
    detail: hasSelfServingReview
      ? 'Detected AggregateRating/Review in SeoHead; disallowed for LocalBusiness/TravelAgency self-reviews.'
      : 'No self-serving AggregateRating/Review schema emitted on agency pages.',
  });

  if (seoSrc.includes("'@type': 'FAQPage'")) {
    addCheck({
      category: 'google-policy',
      severity: 'info',
      rule: 'Google May 2026 FAQPage Rich Result Deprecation',
      target: 'src/components/SeoHead.tsx',
      detail:
        'FAQPage rich results were deprecated globally by Google in May 2026. Kept harmlessly for AEO/LLM citation; verify visible AeoFaqSection parity on every route.',
    });
  }

  if (seoSrc.includes("'@type': 'HowTo'")) {
    addCheck({
      category: 'google-policy',
      severity: 'info',
      rule: 'Google HowTo Rich Result Deprecation',
      target: 'src/components/SeoHead.tsx',
      detail:
        'HowTo rich results are deprecated in Google Search. Harmless Schema.org vocabulary; retain only alongside visible step-by-step UI.',
    });
  }

  if (seoSrc.includes("'@type': 'SearchAction'")) {
    addCheck({
      category: 'google-policy',
      severity: 'info',
      rule: 'Google Sitelinks Search Box Deprecation',
      target: 'src/components/SeoHead.tsx',
      detail:
        'Google deprecated Sitelinks Search Box display; WebSite name/url/publisher remains valid for official Site Name support.',
    });
  }

  const requiredArticleFields = ['headline', 'image', 'author', 'publisher', 'datePublished', 'dateModified'];
  const missingArticle = requiredArticleFields.filter((f) => !seoSrc.includes(f));
  addCheck({
    category: 'schema',
    severity: missingArticle.length === 0 ? 'pass' : 'fail',
    rule: 'Article Structured Data Required Fields',
    target: 'src/components/SeoHead.tsx',
    detail:
      missingArticle.length === 0
        ? 'All recommended Google Article fields (headline, image, author, publisher, datePublished, dateModified) present.'
        : `Missing fields: ${missingArticle.join(', ')}`,
  });
}

// 3. Check Admin & 404 noindex enforcement
const adminPagePath = path.join(ROOT_DIR, 'src/pages/AdminDashboardPage.tsx');
if (fs.existsSync(adminPagePath)) {
  const adminSrc = fs.readFileSync(adminPagePath, 'utf-8');
  addCheck({
    category: 'google-policy',
    severity: adminSrc.includes('noindex') ? 'pass' : 'fail',
    rule: 'Admin Workspace noindex Directive',
    target: 'src/pages/AdminDashboardPage.tsx',
    detail: adminSrc.includes('noindex')
      ? '/admin explicitly renders noindex, nofollow via SeoHead.'
      : '/admin is missing noindex protection.',
  });
}

// 4. Audit All Destinations (Meta lengths, unique titles, official portals, FAQs, anti-scaled-content checks)
const destTitleMap = new Map<string, string>();
let destMetaIssues = 0;
let destPortalIssues = 0;
let destFaqIssues = 0;
let destDuplicateTitles = 0;

for (const d of ALL_DESTINATIONS) {
  const tLen = d.seo.title.trim().length;
  const dLen = d.seo.description.trim().length;
  if (tLen < 30 || tLen > 60 || dLen < 120 || dLen > 160) {
    destMetaIssues++;
  }
  const normalizedTitle = d.seo.title.trim().toLowerCase();
  if (destTitleMap.has(normalizedTitle)) {
    destDuplicateTitles++;
  } else {
    destTitleMap.set(normalizedTitle, d.slug);
  }
  if (!d.visaInfo.officialPortalUrl.startsWith('https://')) {
    destPortalIssues++;
  }
  if (!d.faqs || d.faqs.length === 0) {
    destFaqIssues++;
  }
}

addCheck({
  category: 'content-meta',
  severity: destMetaIssues === 0 && destDuplicateTitles === 0 ? 'pass' : 'warn',
  rule: 'Destination SEO Title (30–60) & Meta Description (120–160) Hygiene',
  target: `src/data/destinations.ts (${ALL_DESTINATIONS.length} destinations)`,
  detail: `${ALL_DESTINATIONS.length} destinations checked: ${destMetaIssues} length issues, ${destDuplicateTitles} duplicate titles.`,
});

addCheck({
  category: 'google-policy',
  severity: destPortalIssues === 0 && destFaqIssues === 0 ? 'pass' : 'warn',
  rule: 'Destination Value & Official Portal Citation (Anti-Scaled-Content Check)',
  target: `src/data/destinations.ts`,
  detail: `${ALL_DESTINATIONS.length - destPortalIssues}/${ALL_DESTINATIONS.length} have HTTPS official portals; ${ALL_DESTINATIONS.length - destFaqIssues}/${ALL_DESTINATIONS.length} include country-specific FAQs.`,
});

// 5. Audit Blog Posts
let blogIssues = 0;
for (const post of INITIAL_BLOG_POSTS) {
  const tLen = post.seoTitle.trim().length;
  const dLen = post.metaDescription.trim().length;
  const validDates = /^\d{4}-\d{2}-\d{2}$/.test(post.publishedAt) && /^\d{4}-\d{2}-\d{2}$/.test(post.updatedAt);
  if (tLen < 30 || tLen > 65 || dLen < 120 || dLen > 160 || !validDates) {
    blogIssues++;
  }
}
addCheck({
  category: 'content-meta',
  severity: blogIssues === 0 ? 'pass' : 'warn',
  rule: 'Blog Article Metadata & ISO Date Validation',
  target: `src/data/seedData.ts (${INITIAL_BLOG_POSTS.length} articles)`,
  detail:
    blogIssues === 0
      ? `All ${INITIAL_BLOG_POSTS.length} articles pass SEO title, meta description, and ISO date checks.`
      : `${blogIssues} article(s) have title/description length or date format issues.`,
});

// 6. Check Static Crawl & AI Directives under public/
const requiredPublicFiles = ['sitemap.xml', 'robots.txt', 'llms.txt', 'llms-full.txt'];
const missingPublicFiles = requiredPublicFiles.filter(
  (file) => !fs.existsSync(path.join(ROOT_DIR, 'public', file))
);
addCheck({
  category: 'crawl-ai',
  severity: missingPublicFiles.length === 0 ? 'pass' : 'fail',
  rule: 'Static Crawl & AI Discovery Files (/sitemap.xml, /robots.txt, /llms.txt)',
  target: 'public/',
  detail:
    missingPublicFiles.length === 0
      ? `All 4 static crawl/AI files present in public/; default companyName "${DEFAULT_SITE_SETTINGS.companyName}".`
      : `Missing static files in public/: ${missingPublicFiles.join(', ')}`,
});

async function runLiveChecks() {
  const fetchWithTimeout = async (url: string, headers: Record<string, string> = {}) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    try {
      const res = await fetch(url, { signal: controller.signal, headers });
      const text = await res.text();
      return { ok: res.ok, status: res.status, text };
    } finally {
      clearTimeout(timer);
    }
  };

  console.log('\n--- Live Upstream & Local Server Checks ---');
  try {
    const robots = await fetchWithTimeout('http://127.0.0.1:3000/robots.txt');
    const sitemap = await fetchWithTimeout('http://127.0.0.1:3000/sitemap.xml');
    const urlCount = (sitemap.text.match(/<url>/g) || []).length;
    console.log(`Local /robots.txt: HTTP ${robots.status} | Disallow /admin: ${robots.text.includes('Disallow: /admin')}`);
    console.log(`Local /sitemap.xml: HTTP ${sitemap.status} | Canonical URLs: ${urlCount}`);
  } catch (err) {
    console.log(`Local server (127.0.0.1:3000) unreachable: ${(err as Error).message}`);
  }

  try {
    const schemaRel = await fetchWithTimeout('https://api.github.com/repos/schemaorg/schemaorg/releases/latest', {
      'User-Agent': 'PrimeWaysTravel-SchemaAudit/1.0',
      Accept: 'application/vnd.github+json',
    });
    if (schemaRel.ok) {
      const json = JSON.parse(schemaRel.text) as { tag_name?: string; published_at?: string; html_url?: string };
      console.log(`Schema.org Latest Release: ${json.tag_name} (Published ${json.published_at?.slice(0, 10)}) — ${json.html_url}`);
    } else {
      console.log(`Schema.org GitHub API returned HTTP ${schemaRel.status}`);
    }
  } catch (err) {
    console.log(`Schema.org release check unavailable: ${(err as Error).message}`);
  }

  const parseFeedEntries = (xml: string) => {
    const entries: { date: string; title: string }[] = [];
    const atomMatches = Array.from(
      xml.matchAll(/<entry>[\s\S]*?<title[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>[\s\S]*?(?:<updated>|<published>)([^<]+)(?:<\/updated>|<\/published>)/g)
    );
    for (const m of atomMatches.slice(0, 4)) {
      entries.push({ title: m[1].trim(), date: m[2].slice(0, 10) });
    }
    if (entries.length === 0) {
      const rssMatches = Array.from(
        xml.matchAll(/<item>[\s\S]*?<title[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>[\s\S]*?<pubDate>([^<]+)<\/pubDate>/g)
      );
      for (const m of rssMatches.slice(0, 4)) {
        const iso = Number.isNaN(Date.parse(m[2])) ? m[2].slice(0, 16) : new Date(m[2]).toISOString().slice(0, 10);
        entries.push({ title: m[1].trim(), date: iso });
      }
    }
    return entries;
  };

  for (const feed of [
    { label: 'Google Search Docs Updates RSS', url: 'https://developers.google.com/search/updates/search_docs_updates.rss' },
    { label: 'Google Search Central Blog Feed', url: 'https://developers.google.com/search/blog/feed.xml' },
  ]) {
    try {
      const googleFeed = await fetchWithTimeout(feed.url, {
        'User-Agent': 'PrimeWaysTravel-PolicyAudit/1.0',
      });
      if (googleFeed.ok) {
        const items = parseFeedEntries(googleFeed.text);
        console.log(`${feed.label} (HTTP ${googleFeed.status}):`);
        for (const item of items) {
          console.log(`  - [${item.date}] ${item.title}`);
        }
      } else {
        console.log(`${feed.label} returned HTTP ${googleFeed.status}`);
      }
    } catch (err) {
      console.log(`${feed.label} unavailable: ${(err as Error).message}`);
    }
  }
}

async function main() {
  console.log('=== Schema.org & Google Search Policy Audit ===');
  for (const c of checks) {
    const tag = c.severity.toUpperCase().padEnd(4);
    console.log(`[${tag}] (${c.category}) ${c.rule} -> ${c.target}`);
    console.log(`       ${c.detail}`);
  }

  const fails = checks.filter((c) => c.severity === 'fail').length;
  const warns = checks.filter((c) => c.severity === 'warn').length;
  const passes = checks.filter((c) => c.severity === 'pass').length;
  const infos = checks.filter((c) => c.severity === 'info').length;
  console.log(`\nSummary: ${passes} passed, ${warns} warnings, ${infos} policy advisories, ${fails} failures.`);

  if (process.argv.includes('--live')) {
    await runLiveChecks();
  }

  if (fails > 0) {
    process.exitCode = 1;
  }
}

main();
