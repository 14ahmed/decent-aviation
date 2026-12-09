---
name: "schema-google-policy-audit"
description: >
  Audits Schema.org structured data compliance, Google Search Essentials & Rich
  Results policies, and upstream Schema.org / Google Search Central updates.
  Use whenever adding/modifying SEO metadata, JSON-LD schemas, sitemaps,
  robots.txt, llms.txt, destination pages, blog posts, or auditing policy
  compliance against the latest Schema.org releases and Google guidelines.
---

# Schema.org & Google Search Policy Audit Skill

Use this skill to verify that every page, structured data block, and crawl/AI directive complies with **Schema.org vocabulary standards** (v30.1+) and **Google Search Essentials, Structured Data Policies, and Spam Policies** (2025–2026 updates).

---

## 1. Quick Verification Command

Run the automated TypeScript audit script from the workspace root (`/app/applet`):

```bash
npx tsx .agents/skills/schema-google-policy-audit/scripts/audit_schema_google_policy.ts
```

To also query live upstream feeds (Schema.org latest release on GitHub/schema.org & Google Search Central Blog Atom feed) and live local server routes (`/robots.txt`, `/sitemap.xml`, `/llms.txt`), pass `--live`:

```bash
npx tsx .agents/skills/schema-google-policy-audit/scripts/audit_schema_google_policy.ts --live
```

Inside the running application, the same audit engine is exposed at `GET /api/seo/policy-audit` (and `GET /api/seo/policy-audit?live=true`) and rendered in `/admin` under **Schema & Policy Audit**.

---

## 2. Core Audit Pillars

### Pillar A — Schema.org Vocabulary Compliance (v30.1 Reference)
Verify in `src/components/SeoHead.tsx` and generated JSON-LD:
1. **Valid Context & Graph Linking**: Every JSON-LD object uses `"@context": "https://schema.org"` and cross-links organization/website entities via `@id` (`/#organization`, `/#website`).
2. **Core Agency Entity (`TravelAgency`)**: Must specify `name`, `url`, `image`, `telephone`, `email`, `address` (`PostalAddress`), `openingHours`, `areaServed`, and `contactPoint`.
3. **Article Schema (`Article`)**: Must include `headline`, `description`, `image`, `mainEntityOfPage`, `author`, `publisher` (`@id`), and valid ISO-8601 `datePublished` & `dateModified`.
4. **Navigation & Lists (`BreadcrumbList`, `ItemList`)**: 1-indexed sequential `position` integers on every `ListItem`, paired with absolute canonical `item`/`url` values.
5. **Travel Domain (`TouristDestination`, `Service`)**: `TouristDestination` includes `name`, `description`, `url`, valid `sameAs` official government portal (`https://`), and `includesAttraction` (`TouristAttraction`). `Service` includes `provider` (`@id`), `serviceType`, and `hasOfferCatalog`.
6. **Speakable (`SpeakableSpecification`)**: Targets concise visible summary blocks (`[data-speakable="true"]`, `h1`)—never hidden offscreen nodes.

### Pillar B — Google Search Essentials, Rich Results & Spam Policy (2026)
Consult `references/policy_matrix_2026.md` for full type-by-type policy status:
1. **Visible-Content Parity (Mandatory)**: Every fact inside JSON-LD (`FAQPage`, `HowTo`, `Article`, `TouristDestination`, `Service`) MUST appear visibly on the rendered page. Never emit hidden JSON-LD claims.
2. **No Self-Serving Review Snippet Spam**: Do NOT attach `AggregateRating` or `Review` structured data to `TravelAgency` or `Service` pages for self-hosted testimonials (Google prohibits self-serving reviews on `LocalBusiness`/`Organization` rich results).
3. **2026 Deprecated Rich Results Handling**:
   - **`FAQPage`**: Google globally deprecated FAQ rich results on **May 7, 2026** (Rich Results Test removed June 2026; Search Console API removed August 2026). **Policy status**: No manual penalty or ranking harm; keep ONLY when paired with visible `<dl>`/`<dt>`/`<dd>` FAQ sections (`AeoFaqSection`) for AEO, accessibility, and LLM citation.
   - **`HowTo`**: Deprecated for Google desktop/mobile rich results. Retain only alongside visible step-by-step instructions for AEO/LLM clarity.
   - **`WebSite` `SearchAction` (Sitelinks Search Box)**: Deprecated for Google SERP rich display. Keep `WebSite` (`name`, `url`, `publisher`) for official Site Name support; treat `SearchAction` as optional LLM/agent capability metadata.
4. **Scaled Content & Site Reputation Abuse Prevention**:
   - Every country/destination page (45+ routes) must maintain distinct visa procedures, official immigration portal URLs, airport rosters, seasonal guidance, and country-specific FAQs—never thin doorway boilerplate.
   - No third-party sponsored doorway content hosted to manipulate domain authority.
5. **Metadata & Indexability Hygiene**:
   - `<title>`: unique, 30–60 characters per route.
   - `<meta name="description">`: unique, 120–160 characters per route.
   - Canonical `<link rel="canonical">` matches exact route path; `/admin` and 404 routes enforce `noindex, nofollow`.

### Pillar C — Crawlability, Sitemaps & AI Search (GEO/AIO)
1. **`/robots.txt`**: Allows `*`, `GPTBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`; disallows `/admin` and `/api/`; declares `Sitemap:` URL.
2. **`/sitemap.xml`**: Lists only indexable canonical URLs with valid ISO `<lastmod>` dates (never includes `/admin`, duplicate route aliases, or 404s).
3. **`/llms.txt` & `/llms-full.txt`**: Mirrors live `db.destinations`, `db.blogPosts`, and `db.siteSettings` without fabricated pricing or visa guarantees.

---

## 3. Checking Upstream Schema.org & Google Policy Updates

When asked to check for **new Schema.org releases** or **Google Search policy changes**:
1. Query live Schema.org release metadata:
   - `https://api.github.com/repos/schemaorg/schemaorg/releases/latest`
   - `https://schema.org/version/latest` / `https://schema.org/docs/releases.html`
2. Query Google Search Central documentation & blog feeds:
   - `https://developers.google.com/search/updates/search_docs_updates.rss` (Search Documentation & Structured Data Updates)
   - `https://developers.google.com/search/blog/feed.xml` (Search Central Blog Announcements)
   - `https://developers.google.com/search/docs/appearance/structured-data/sd-policies`
3. Compare any newly deprecated or newly introduced structured data types against `src/components/SeoHead.tsx` and update `references/policy_matrix_2026.md` + `server/seoPolicyAudit.ts` if policy rules change.
