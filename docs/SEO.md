# Betkiray public discovery

## Design and rollout

1. Keep React Router, Vite, the existing API, Prisma and mobile clients. Build the interactive app with Vite. Serve its HTML through the web Node handler. Full React SSR would require reworking browser-only auth and data hooks. Build-time SSG or a scheduled crawl alone would leave removed inventory online until the next build.
2. Project approved inventory in Express. Render a semantic summary for every visitor on the first response. React replaces this with its interactive view, retains supporting content and requests metadata on route changes. Use the same catalogue for HTML, canonical paths, location thresholds and sitemap shards.
3. Deploy the additive table and API first. Test privately on staging. Enable the public web handler only once its inventory request succeeds. Set one HTTPS origin and redirect alternate hosts to it at the edge. Do not deploy dist alone. Its fallback head deliberately says noindex.
4. Verify logged-out and signed-in behavior, measure search traffic with consent and review excluded inventory before expanding coverage.

## Configuration

| Variable | Where | Purpose |
| --- | --- | --- |
| SITE_URL | web runtime | Canonical HTTPS origin without a path. Development defaults to http://localhost:8080 |
| SEO_API_URL | web runtime | Trusted server-to-server API base ending in /api/v1. Docker uses http://api:4000/api/v1 |
| VITE_API_URL, VITE_WS_URL | web build | Browser API base and Socket.IO endpoint. Set the API CORS allowlist accordingly |
| SEO_IMAGE_ORIGIN | API | Optional exact HTTPS origin for reviewed public photos. Leave unset for brand fallback. Use opaque filenames without user IDs or signed queries |
| PUBLIC_SUPPORT_EMAIL | web runtime | Optional verified public mailbox on /contact |
| GOOGLE_SITE_VERIFICATION, BING_SITE_VERIFICATION | web runtime | Exact verification token values from the respective webmaster consoles |
| VITE_GA_ID | web build | Optional GA4 measurement ID. Leave unset until consent and analytics settings are ready |

Set runtime values in the web process environment. API workspace variables are separate. Never put a secret in a VITE variable. For Vercel use apps/web with access to the workspace root, its existing npm build command and the page function. Verify that the deployment routes /, /robots.txt, /sitemap.xml, /_seo and deep links to that function, with /assets served statically. Inspect the initial HTML for the canonical and a single title. The Node preview is the locally tested reference.

Review the destination and existing migration history first. Back up the database. Deploy using a migration job with the intended DATABASE_URL. Do not run the existing conditional API db push against production as a substitute for migrations.

```sh
npm ci
npm run build:shared
npm run build:i18n
npm run prisma:generate --workspace=apps/api
npm run prisma:deploy --workspace=apps/api
npm run build --workspace=apps/web
npm run start --workspace=apps/api
# In a second process
npm run preview --workspace=apps/web
```

The web Docker runtime now uses Node to assemble the document. The old nginx.conf alone can only return a static shell. Validate both container builds before rollout. Use HTTPS termination, a CDN for hashed assets and a monitored private path to the API. Do not cache personalized HTML or cache an error response as a sitemap. Roll back the application first if needed. The new table is independent of existing data.

## Publication rules

The editorial tab under Admin accepts an English public path, title, description, optional introduction, reviewed public image path, indexing and sitemap settings. The canonical is fixed to the public route. Never include contact details, unpublished information or unverified claims in overrides. Confirm that the image exists in public before saving. The editor changes presentation, it cannot publish new routes. Titles are normalized and unique among saved entries. Review generated-title conflicts in staging. Use the guide module for long-form changes and update the visible and structured dates when publishing substantial revisions.

Review the city and Addis Ababa district lists in discovery.js with local staff. Only approved, available, complete records from approved accounts qualify. The conservative filter excludes duplicates, unknown cities, inactive records and requests seeking a roommate. Confirmed offers to share are eligible until filled, removed or expired. No user text, phone numbers, names, exact addresses, personal profiles or coordinates are selected for rendering. The current storage path can contain an account UUID, so the image filter excludes those paths. A missing photo uses the brand asset for social metadata. Differentiate roomsCount from bedrooms. The existing map search is separate. No precise residential map data enters the SEO feed.

City and district landing pages require three records and districts cannot repeat the full parent inventory. The first 24 listings are linked per location. Check sparse markets and update the threshold based on demand. The snapshot currently reads eligible inventory on demand and coalesces concurrent requests. Benchmark this on real inventory before scaling. Replace full snapshots with keyed lookups, database aggregates and cursor-based sitemap batches when necessary. Sitemaps split every 10,000 URLs. The four-second upstream timeout returns a temporary error on inventory failure. Avoid publishing any crawlable staging domain.

## Languages and editorial research

Only the five homepages have reciprocal alternates. English uses / and is x-default. The others use /am, /om, /ti and /sid. The switcher preserves other routes without claiming translations of listing prose. Verify existing translations with native speakers before promotion. Expand alternates only after equivalent pages are written and reviewed.

| Audience | Query hypotheses and next checks |
| --- | --- |
| English | Compare room rent, shared accommodation and student housing by city with actual inventory |
| Amharic | Compare ቤት ኪራይ አዲስ አበባ and አብሮ መኖሪያ ሰው ፍለጋ with area-specific queries |
| Afaan Oromo | Test kiraa manaa and Finfinnee together. Separate agreement questions from room discovery. See [ENA usage](https://www.ena.et/web/orm/w/orm_9183424) |
| Tigrinya | Compare ክራይ ገዛ and መቐለ with room-specific wording. Distinguish listings from tenders. See [local rent category](https://tenders.milkta.com/ti/category/Rent) |
| Sidama | Check whether Hawassa students use mine or the existing qaaru terminology for a whole house versus one room. A [linguistic example](https://www.academia.edu/40980493/The_Syllable_Structure_of_Sidaamu_Afoo) supports mine for house, not search demand |

These are research leads. Collect native feedback and Search Console impressions by page and query before targeting them. Use the HTML guide directory and sitemap as the public discovery surface. An additional llms.txt would duplicate that directory without demonstrating better discovery.

## Monitoring and acceptance

- Add the canonical property in [Search Console](https://search.google.com/search-console), verify DNS or the URL-prefix meta token, submit /sitemap.xml and inspect a live listing, guide, location, translation and removed URL. Repeat with [Bing Webmaster Tools](https://www.bing.com/webmasters). Check host redirects and crawl responses.
- Review the deployed URLs in [Google Rich Results Test](https://search.google.com/test/rich-results) and [Schema.org Validator](https://validator.schema.org/). Review actual structured values as well as eligibility. No live validation, ranking, indexing or AI attribution is implied.
- Configure a GA4 web stream. Disable automatic enhanced measurement that could capture URLs, form data or outbound telephone links. Connect your consent UI to localStorage key analytics-consent with value granted only after opt-in. Remove it and reload on withdrawal. Leave tracking off until this is connected. Check DebugView for page_view, room_view, roommate_view, location_view, search, contact_owner, sign_up and listing_approved. Use session acquisition for organic landings. The approval event measures a successful room approval in the admin UI, not a verified first publication. Do not infer revenue or owner conversions from it.
- Run npm test, npm run lint, npm run typecheck --workspace=apps/web and the web build, then node --test apps/web/seo/tests/*.mjs. The HTTP test requires dist. Audit both a cold homepage and a real listing on mobile with [PageSpeed Insights](https://pagespeed.web.dev/). Check field LCP, INP and CLS on slower Ethiopian connections. Local Lighthouse is a laboratory measurement only.
- Check unauthorized editor requests, role changes, removal and expiry against a staging database. Review noindex responses separately from robots restrictions. A crawler blocked by robots may never see a noindex directive. Require authentication for all protected data.

## File inventory

### New

- `apps/api/prisma/migrations/20261216000000_seo_pages/migration.sql`
- `apps/api/src/services/discovery.js`
- `apps/web/api/page.mjs`
- `apps/web/public/brand.svg`
- `apps/web/public/hero-1280.webp`
- `apps/web/public/hero-1920.webp`
- `apps/web/public/hero-720.webp`
- `apps/web/seo/guides.mjs`
- `apps/web/seo/handler.mjs`
- `apps/web/seo/render.mjs`
- `apps/web/seo/server.mjs`
- `apps/web/seo/tests/discovery.test.mjs`
- `apps/web/seo/tests/http.test.mjs`
- `apps/web/src/Discovery.tsx`
- `apps/web/src/components/admin/SeoEditor.tsx`
- `apps/web/src/lib/analytics.ts`
- `docs/SEO.md`

### Modified

- `apps/api/Dockerfile`
- `apps/api/prisma/schema.prisma`
- `apps/api/src/routes/adminRoutes.js`
- `apps/api/src/routes/index.js`
- `apps/web/Dockerfile`
- `apps/web/index.html`
- `apps/web/package.json`
- `apps/web/src/App.tsx`
- `apps/web/src/components/LanguageSwitcher.tsx`
- `apps/web/src/components/admin/RoomManagement.tsx`
- `apps/web/src/components/home/CTASection.tsx`
- `apps/web/src/components/home/HeroSection.tsx`
- `apps/web/src/components/layout/Footer.tsx`
- `apps/web/src/components/rooms/MessageOwnerButton.tsx`
- `apps/web/src/components/rooms/RoomCard.tsx`
- `apps/web/src/components/rooms/SearchBar.tsx`
- `apps/web/src/features/roommates/components/RoommateListingCard.tsx`
- `apps/web/src/i18n/index.ts`
- `apps/web/src/index.css`
- `apps/web/src/lib/rooms.ts`
- `apps/web/src/pages/AdminDashboard.tsx`
- `apps/web/src/pages/Auth.tsx`
- `apps/web/src/pages/RoomDetail.tsx`
- `apps/web/tsconfig.app.json`
- `apps/web/vercel.json`
- `apps/web/vite.config.ts`
- `docker-compose.yml`

### Removed static predecessors

- `apps/web/public/robots.txt`
- `apps/web/public/sitemap.xml`
- `apps/web/src/lib/seo.ts`

