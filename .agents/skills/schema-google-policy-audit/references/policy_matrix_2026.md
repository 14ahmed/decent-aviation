# Schema.org (v30.1) & Google Search Policy Matrix (2026)

| Schema Type | Used On | Schema.org Validity | Google Rich Results Status (2026) | Policy / AEO / GEO Rule |
| :--- | :--- | :--- | :--- | :--- |
| `TravelAgency` | All public pages via `SeoHead` | Valid subtype of `LocalBusiness` / `Organization` | Active (Knowledge Panel / Brand Info) | Must include `name`, `url`, `address`, `telephone`, `contactPoint`. **Never** attach self-serving `AggregateRating` or `Review`. |
| `WebSite` | Homepage (`includeWebsiteSearch`) | Valid | Active for **Site Name**; `SearchAction` Sitelinks Search Box **Deprecated** | Keep `name`, `url`, `publisher`. `SearchAction` triggers zero errors and helps LLM/agent discovery. |
| `WebPage` + `SpeakableSpecification` | All public pages | Valid | Limited (News / Assistant eligibility) | `cssSelector` must point strictly to visible DOM summary elements (`[data-speakable="true"]`, `h1`). |
| `BreadcrumbList` | Service, Destination, Blog, About, Contact, Legal pages | Valid | **Active Rich Result** | Sequential 1-based `position`, matches visible breadcrumb trail URLs. |
| `Article` | Blog articles (`/blog/:slug`) | Valid | **Active Rich Result** | Requires `headline`, `image`, `author`, `publisher`, ISO `datePublished`, ISO `dateModified` matching visible `<time dateTime>`. |
| `TouristDestination` | Destination detail pages (`/destinations/:slug`) | Valid | Schema.org / KG entity (No standalone SERP card) | Must pair `sameAs` with official government portal (`https://`) and real `TouristAttraction` entries. |
| `Service` | Flights, Visa, Umrah, Hotels | Valid | Schema.org / KG entity | Links `provider` to agency `@id`; uses `OfferCatalog` without fabricated pricing. |
| `ItemList` | Destinations directory (`/destinations`) | Valid | Active Carousel eligibility (supported item types) | Sequential `ListItem` entries with canonical URLs. |
| `FAQPage` | Home, Flights, Visa, Umrah, Destinations, Blog | Valid | **Deprecated globally May 7, 2026** (Rich Results Test & GSC reports removed Jun–Aug 2026) | **No penalty**; retain strictly with 100% visible `AeoFaqSection` `<dl>/<dt>/<dd>` parity for AEO & AI engines. |
| `HowTo` | Visa Services, Umrah Packages | Valid | **Deprecated** (Desktop & Mobile) | **No penalty**; retain only alongside visible step-by-step UI for AEO & AI parsing. |
| `Review` / `AggregateRating` | *Prohibited on agency/service self-pages* | Valid in Schema.org | **Restricted / Manual Action Risk** | Google disallows self-serving reviews on `LocalBusiness`/`Organization`. Display testimonials cleanly in HTML only. |

## Google Spam & Search Essentials Checklist (2025–2026 Updates)

1. **Scaled Content Abuse (Method-Agnostic)**: Multi-country pages must provide genuine country-specific visa categories, official portal links, document checklists, airport codes, and travel seasons rather than keyword-swapped clones.
2. **Site Reputation Abuse**: All guides and blog posts must be editorial, agency-authored travel content aligned with Prime Ways Travel's core services.
3. **Hidden Content / Structured Data Mismatch**: JSON-LD fields must never assert facts absent from visible page markup (Manual Action trigger).
4. **Crawl & Index Governance**:
   - `/admin` and 404 views emit `<meta name="robots" content="noindex, nofollow">` and are disallowed in `/robots.txt` + omitted from `/sitemap.xml`.
   - `/sitemap.xml` emits canonical HTTPS/host URLs with valid `YYYY-MM-DD` `<lastmod>`.
