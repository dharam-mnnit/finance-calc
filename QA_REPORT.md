# Phase 8 release candidate verification — 18 December 2026

## Actually executed
- 874 Node tests passed: 597 previous tests plus 277 Phase 8 tests (22 independent arithmetic scenarios across all 20 categories, category coverage assertion, tax slab/rebate reference, repayment reconciliation, IRR/XIRR discounted residual, 250 boundary tests and their count assertion).
- 2,254 one-field minimum/maximum probes: 2,130 accepted finite results; 124 deliberate and reviewed domain rejections (e.g. repayment below interest, incompatible age or cost/rate values, surcharge unsupported). No unexpected runtime error. Slot-specific bounds do not make every input combination valid. These tests do not independently certify every financial formula.
- TypeScript and Next.js static export passed. Phase 7 structure preserved: 250 calculator routes, 20 category routes, 276 audited HTML pages, 276 unique titles/canonicals, 4,802 internal link occurrences, 521 parseable JSON-LD blocks, 276 sitemap URLs.
- HTTP verification: 276 HTML routes, 11 referenced static assets, 17 protocol / negative checks, including proper 404, HEAD, redirect, method and path-traversal rejection. Tested on dependency-free local preview, not a public host. Cloudflare-compatible _headers copied to export and checked.
- Gzip size budget: 276 pages; maximum initial HTML+referenced JS/CSS 272,152 bytes gzip estimate (final build; see npm run audit:size). No Lighthouse or Core Web Vitals score.
- npm audit online returned zero reported vulnerabilities before and after removing 69 unnecessary serve-related packages. No vulnerability report is a comprehensive security audit.
- Public launch gate intentionally blocked the default preview: localhost, noindex and no configured public contact; sitemap and headers manifest check passed. Synthetic fixture pass/fail checks also confirmed the configuration gate blocks reserved domains; fixtures made no external requests.

## Scoped source checks
- Ordinary resident AY 2026–27 tax slab and rebate reference: https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/itr-2/itr-2-faqs . Tests use modeled ordinary income only; no current filing advice.
- Next.js unsafe distDir advisory GHSA-rq6j-fh97-5944 applies through 16.5.1; project pins 16.5.3 and does not set custom distDir. https://github.com/vercel/next.js/security/advisories/GHSA-rq6j-fh97-5944 (not an exhaustive advisory review).
- Hosting headers format checked against Cloudflare docs: https://developers.cloudflare.com/pages/configuration/headers/ .

## Not executed / blocking public launch
- Browser execution: Chromium wrapper present, binary missing. Attempted Playwright browser download; failed. Browser script syntax checked; optional GitHub CI workflow prepared, not executed. No actual browser layout, interaction, WCAG, Lighthouse or real-device certification.
- Independent financial/tax/regulatory review of all formulas; 22 cross-category arithmetic checks and edge-case tests do not constitute professional certification.
- Live DNS, TLS, public domain, Search Console, AdSense, consent management, GA verification, hosting headers and uptime monitoring. No real domain supplied. No live traffic or publisher account contacted, no deployment, SDETPath untouched.

---

# Phase 7 verification report

## Executed in the development workspace (17 December 2026)
- TypeScript: passed.
- Node automated test runner: 597 tests passed (341 preceding formula/catalog tests and 256 Phase 7 quality tests), zero failures.
- Next.js static production build: passed.
- Static export audit (both default local build and isolated synthetic HTTPS launch configuration): 250 calculator pages, 20 category pages, 276 total audited HTML pages, 276 unique titles, 276 unique canonical URLs, 4,802 internal link occurrences checked, 521 parseable JSON-LD blocks, 276 sitemap URLs. No broken internal links found by the static checker.
- Default preview: crawl disallowed; noindex/nofollow; no active publisher authorization and no analytics ID configured.
- Synthetic HTTPS configuration: canonical/robots/sitemap switch correctly; test publisher identifier generates matching ads.txt; Google ownership verification and publisher meta are emitted. No live Google scripts in the exported HTML. Test output is not supplied for deployment and no site has been published.
- Browser script: Python syntax checked, but browser execution blocked because no Chromium binary was available. Its runtime assertions have not been confirmed.

## Not verified / follow-up
- Independent professional financial/tax/legal/regulatory/insurance audit; earlier formula assumptions are retained and must be checked for current applicability.
- Comprehensive Chromium/Firefox/WebKit browser interaction checks, screen-reader and WCAG audit, Lighthouse/Core Web Vitals scores.
- Real Search Console, AdSense and GA accounts, live consent/CMP integration, actual analytics events, and platform approval.
- Public hosting security headers, dependency security audit requiring registry access, DNS/TLS, operational monitoring and live SEO rankings.
- Topic-specific additional FAQ entries cover 13 selected tools; all tools retain existing definitions/assumptions/worked examples, and all 20 categories have new original guidance. There is no claim of a unique bespoke article for each of the 250 tools.

No paid APIs, no SDETPath changes and no deployment.
