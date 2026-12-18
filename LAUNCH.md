# FinCalc India — Launch checklist (Phase 7)

This release is a static Next.js project, not a live website. It does not change SDETPath. Use your own separate hosting/domain.

## Local validation (Windows PowerShell)
Extract into a fresh folder, open the inner FinCalc-India directory, use supported Node 22 LTS or later compatible Node LTS.
```powershell
node --version
npm ci
npm run verify
npm start
```
Default localhost is intentionally noindex and disallows crawling. The flags do not provide access control or block human visitors; use host authentication for private staging. If running the dev server, use npm run dev instead.

## Prepare public domain
1. Buy/choose a separate domain and configure your static host/HTTPS. Do not point these settings at SDETPath. Set values in .env.local **before build** (all NEXT_PUBLIC values are public and baked into output).
2. Copy template using PowerShell: `Copy-Item .env.example .env.local`. Set the actual domain origin (no path or credentials), real support email and set NEXT_PUBLIC_INDEXABLE=true only when ready for public indexing. Leave analytics and publisher blank until reviewed.
3. Run npm run verify. Deploy **out/** to a static host serving index.html for directory URLs and returning a proper 404 for unknown routes. For Cloudflare Pages use build command npm run build, output directory out. No database or server API. If configuring a cache, avoid long caching for HTML and sitemap; hashed /_next/static assets can be cached for a long time.
4. Confirm HTTPS, 200 status for pages, 404 for missing paths, sitemap.xml, robots.txt, ads.txt, unique canonical URLs and responsive navigation. Test both desktop and mobile.
5. Verify the domain or URL-prefix property in Google Search Console with the real DNS or provided meta token (NEXT_PUBLIC_GOOGLE_VERIFICATION). Submit https://your-real-domain/sitemap.xml. Inspect representative calculator URLs. Never expect instant indexing or ranking. Google breadcrumb docs: https://developers.google.com/search/docs/appearance/structured-data/breadcrumb .

## AdSense readiness (no live ads enabled)
- Apply with your real website once published and reviewed for useful original content, navigation, policy pages and publisher policies. Approval/earnings are not guaranteed.
- When supplied by AdSense, enter actual ca-pub-... identifier in NEXT_PUBLIC_ADSENSE_PUBLISHER_ID, rebuild and publish. The generated root ads.txt and google-adsense-account meta use only this validated value. When unset, ads.txt contains a comment and no seller.
- Use actual AdSense dashboard instructions for site verification: https://support.google.com/adsense/answer/7584263 . Verify the root ads.txt in the browser. Do not use placeholder publisher IDs on a real site.
- Existing labeled reserved ad positions do not load Google ad scripts, and no ad requests occur. To activate ads after approval, integrate the certified CMP and Google-provided AdSense code with site-specific consent conditions and actual ad slots. Never put ads adjacent to misleading buttons or click targets, never click your own ads, and confirm mobile layout. https://support.google.com/adsense/answer/13554116 describes Google CMP requirements. This project does not represent a certified CMP.
- Complete privacy/publisher review before enabling monetization. The included analytics-only control is NOT an AdSense consent platform.

## Optional analytics
Set NEXT_PUBLIC_GA_MEASUREMENT_ID to your real GA4 stream ID (G-...). A valid indexable HTTPS origin is required; without it analytics remains disabled.
The Google tag is loaded after explicit user choice; declined visitors do not load it initially. Advertising storage, personalization and ad user data default to denied. Page-view code does not include calculator amounts, search inputs or query strings. Local storage stores the preference. Withdrawal disables measurement and updates consent; clear browser site data to remove previously created cookies.
In the GA dashboard disable enhanced measurement/form/search tracking, advertising personalization and unnecessary collection; configure retention and applicable privacy obligations. Confirm Tag Assistant and DebugView with a clean browser before enabling it publicly. No external Google account has been connected or validated.
Reference: https://developers.google.com/tag-platform/security/guides/consent .

## Pre-launch gates
- Independent review of dated India tax, government scheme, property, insurance, brokerage and other high-stakes formulas; confirm applicable legal periods and references.
- Use README optional browser_smoke.py suite; Chromium not available in the development workspace. Run additional Playwright in Chrome/Firefox/Edge, keyboard and screen-reader checks, automated accessibility scanner, Lighthouse/PageSpeed Insights and real user Core Web Vitals after deployment. No fabricated scores.
- Verify public email is monitored, privacy policy matches actual host and services, and no data is unintentionally transmitted. Review legal requirements for intended visitors.
- Run dependency/security scan with network available, review npm audit results, patch dependencies and configure host security headers and monitoring. Static export alone cannot configure HTTP headers.
- Deploy to a **new** domain, not SDETPath. Rebuild with exact production origin. No payment, API key, account or deployment required to test locally.


## Phase 8 release gate and CI
1. Run `npm run verify` (formula and boundary tests, static export, localhost HTTP and size budgets).
2. Run `npm audit --audit-level=high` with registry access. Recheck before going live.
3. Execute the browser smoke suite on Chromium, Firefox and WebKit using the pinned Python requirements, via the included optional .github/workflows/quality.yml or locally. Windows: use FINCALC_BROWSER and CHROMIUM_CHANNEL as described in README.
4. Review calculator assumptions with a qualified independent reviewer; prioritize tax, schemes, brokerage, debt, retirement and insurance where rules and terms change. The Phase 8 benchmarks cover every category, not every possible formula or regulation.
5. Configure the real separate domain and monitored public contact, and run `npm run build` followed by `npm run launch:check`. The preview deliberately fails this gate. A passing result is local configuration validation only. Do not deploy until the preceding gates pass.
6. Deploy only out/ to your static host. The _headers file is recognized by Cloudflare Pages and some compatible static hosts; on other hosts configure equivalent policies manually. Do not expose .next, source, .env files, or the local preview server. Enable HTTPS on the host.
7. After the domain actually serves the approved site, run `npm run check:live -- https://your-real-domain` with your own domain. Verify all public status and security headers, indexing and sitemap in Search Console, Analytics consent/live events if configured, and AdSense account/approval independently. See Google account-specific setup instructions; no ad serving was activated here.
8. Run browser Lighthouse/PageSpeed Insights and real-device checks against your actual deployed HTTPS site. Static gzip budgets are not Core Web Vitals measurements. For monitoring, schedule the read-only live check from a system you control; select retention and thresholds and investigate failures. No external monitor has been registered.
9. Rollback: keep the last validated static export and source ZIP; if deployment fails, restore the previous export and repeat the live smoke check.

Header configuration reference: https://developers.cloudflare.com/pages/configuration/headers/
