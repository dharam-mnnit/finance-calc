# FinCalc India — Phase 8 (release candidate and launch QA)

Independent India-first financial calculator website, built with Next.js App Router, TypeScript, Tailwind CSS 4 and Lucide icons. No database, backend credentials, paid API or SDETPath connection.

## Windows setup (PowerShell)

1. Install Node.js 22 LTS (22.13+ recommended) or Node 24 LTS, and npm. If using nvm-windows: `nvm use 22.24.0` (or your installed compatible Node version).
2. Extract the ZIP into a folder. Open PowerShell inside the FinCalc-India directory that contains package.json.
3. Run:

```powershell
node -v
npm -v
npm ci
npm run dev
```

Open http://localhost:3000. Stop with Ctrl+C.

```powershell
npm test
npm run typecheck
npm run build
npm start
```

The production export is generated in `out/` and npm start serves it locally (normally port 3000). You can deploy that folder to a static host or Cloudflare Pages. Before deploying to your own domain, set NEXT_PUBLIC_SITE_URL to the full origin in PowerShell and rebuild:

```powershell
$env:NEXT_PUBLIC_SITE_URL = "https://your-real-domain.com"
$env:NEXT_PUBLIC_INDEXABLE = "true"
npm run build
```

Set NEXT_PUBLIC_SITE_URL to your chosen domain before building for deployment. The default is localhost with noindex and crawl blocking. A valid HTTPS origin and explicit NEXT_PUBLIC_INDEXABLE=true are required to allow indexing. No live AdSense tags are included. No SDETPath deployment is performed.

## Project structure
- app/ — landing page, 250 calculator pages, 20 category pages, sitemap, robots, policies.
- components/ — reusable inputs, results, chart, directory and icons.
- lib/catalog.ts — 250 entries, 20 categories, 250 active slugs.
- lib/phase6.ts — 38 insurance, family planning, gold/silver, currency, digital business and general calculations.
- lib/phase5.ts — 45 property, business accounting, GST and inflation definitions.
- lib/phase4.ts — 48 additional retirement, trading, personal finance and debt tools.
- lib/phase3.ts — 42 government savings, income tax and salary tools.
- lib/phase2.ts — 47 additional investment, banking and loan definitions.
- lib/engine.ts — function definitions, validators, formulas, field defaults and assumptions.
- tests/engine.test.ts, tests/quality.test.ts, tests/release.test.ts — 874 automated formula, validation, catalog and release checks.
- out/ — static export produced by npm run build (not included in source archive).

## Implemented
SIP, EMI, FD, RD, compound and simple interest, lumpsum, PPF, income tax, GST, step-up SIP, SWP, CAGR, EPF, NPS, CTC/in-hand, salary hike, gratuity, Sukanya Samriddhi, inflation, loan prepayment, home and personal loan EMI, retirement, stock average, brokerage, credit card EMI, rent vs buy, emergency fund and savings goal.

All 250 catalog calculators are implemented across all 20 categories. All computations are local and charts are generated from the current inputs. CSV and browser print/save PDF are supported. No Excel-specific workbook or server PDF library is included.

## Phase 8: release candidate and launch validation

All 250 calculator formulas and routes are preserved. This phase adds an independent arithmetic-reference test across every category, a complete single-field minimum/maximum test suite, repayment reconciliation and IRR/XIRR residual checks. Boundary combinations that intentionally violate product rules must have a reviewed error message rather than crash.

New commands:
```powershell
npm ci
npm run verify
npm start
```
Verification executes 874 automated tests, TypeScript, static build, export audit, real localhost HTTP checks for all 276 HTML pages, assets, redirects, HEAD/404, traversal rejection and response headers, and static transfer-size budget checks. The new dependency-free preview server binds to 127.0.0.1; it is not a production server. The unused serve package was removed with its transitive dependencies.

For browser checks (separate Python install), with the preview server running:
```powershell
python -m pip install -r tests/requirements-browser.txt
python -m playwright install chromium firefox webkit
$env:FINCALC_BROWSER = "chromium"
$env:FINCALC_URL = "http://127.0.0.1:3000"
python tests/browser_smoke.py
```
Repeat for firefox and webkit; for installed Microsoft Edge, set FINCALC_BROWSER=chromium and CHROMIUM_CHANNEL=msedge. The GitHub Actions workflow runs verification, dependency audit and three browser engines once the project is pushed to a repository under your control. It has not run here because browser executables are not available and the browser download failed.

Before public launch, configure your own separate HTTPS domain and monitored public contact address in .env.local and explicitly enable indexing. Run npm run build and npm run launch:check. The gate intentionally refuses the local preview. It validates syntactic configuration only, not ownership, DNS or approval. Use LAUNCH.md, then deploy only out/ to a static host. The export includes _headers for compatible static hosts; verify headers after actual deployment. After you deploy, run npm run check:live -- https://your-real-domain (substitute your own actual domain) to check representative public routes, canonical URLs, robots and sitemap, response headers and 404 behavior. No website is contacted by this script without an explicit valid domain argument.

The static size audit is a gzip estimate of initial HTML/JS/CSS, not a Lighthouse score. Browser tests, live domain checks, professional financial/regulatory review and actual AdSense/Analytics/Search Console approval remain launch gates. The audited dependency report returned zero reported vulnerabilities at test time; it is not a security guarantee. Re-run npm audit before deployment. See QA_REPORT.md for scope and counts.

## Phase 7 improvements
- All 250 calculator routes retained, including individual formula, assumption and worked-example sections. Unique title/canonical checks, per-tool WebApplication and breadcrumb structured data, category guidance for all 20 categories, topic-specific FAQs for 13 selected calculators, and a methodology page. No ratings, fake author credentials, or implied rich-result eligibility.
- Search uses a lightweight index (name, category, description, selected aliases). First 24 results are rendered with a Show more button; complete category routes remain crawlable. Link prefetching is suppressed on calculator cards to avoid hundreds of background requests. Favorites/recently visited calculator identifiers and theme preferences remain in local browser storage; amounts are never stored by these features.
- Keyboard skip link, focus outlines, field errors, chart/table accessible states, reduced-motion support, dark theme and responsive styles. These are accessibility improvements, not a completed WCAG conformance audit.
- Configurable public origin, Search Console verification token, contact address, validated publisher ID and authorized ads.txt; no live AdSense script. Optional GA4 configuration is gated on an indexable HTTPS build and per-visitor consent, with ad consent denied. Default build contains no live ads or analytics.
- New quality suite tests all fields for invalid/nonfinite and boundary violations, default outputs, schedule accounting, search and settings. Phase 7 added 256 quality tests; the current `npm run verify` includes all Phase 8 checks as well. Audit checks HTML count, canonical URLs, title uniqueness, all internal links, JSON-LD syntax and sitemap consistency.
- Optional browser smoke script covers selected interactions, favorites, theme, reset and mobile viewport checks. Actual Chromium was unavailable in the development environment, so browser execution, independent financial audit, live Core Web Vitals/Lighthouse, and GA/AdSense live account verification are not certified.

## Phase 6 additions (38 tools)
- Insurance (8): term coverage, life capital needs, human life value, health spending coverage scenario, premium budget, deductible and co-pay, maturity estimate, insurance vs investment.
- Family planning (6): child education, higher education cost, child marriage, wedding budget, family goal and vacation savings.
- Precious metals (5): gold price, gold jewellery cost, gold return, gold purity value and silver price.
- International finance (5): currency converter, exchange profit, transfer cost, salary comparison and pip value.
- Digital business (8): freelance hourly and project quotes, AdSense and YouTube revenue, affiliate commissions, e-commerce and Amazon seller profit, SaaS recurring revenue.
- General (6): percentage, increase, decrease, symmetric difference, simplified ratio and INR number-to-words.

All 212 earlier working calculator routes preserved. No planned-only calculator remains. This is the final calculator implementation phase; production readiness/independent financial review, browser accessibility and performance audits, domain configuration, live ads and monitoring are separate tasks.

### Phase 6 scope and assumptions
- Insurance tools are household budget and contractual-benefit scenarios, not insurer quotes, health advice or recommendations about the amount of coverage. Users supply payout limits, deductible, co-payment terms, eligible resources and maturity projections. Verify actual wording, exclusions, eligibility and terms. Equal-budget comparison does not compare death benefits or guarantees.
- Savings projections use manually entered inflation and effective annual return; monthly deposits occur in arrears with effective monthly compounding. No return guarantees or live rates.
- Precious metal quote weight and fineness are explicit. Fineness uses parts per thousand, not nominal karat approximations. BIS reference: https://www.bis.gov.in/other/Hallmark_revised_27122016.pdf . Jewellery tax default is illustrative retail transaction treatment, verified against CBIC FAQ https://cbic-gst.gov.in/hindi/sectoral-faq.html ; confirm actual current transaction rate. No purity testing or live metal price feed.
- International conversion rates and fees are manual inputs. No transfer, currency trade, price forecast, leverage, or legal eligibility determination is performed.
- Advertising calculators use page RPM or creator RPM with a user-provided estimate; no assumed universal earnings or automatic approval. Google definitions: https://support.google.com/adsense/answer/112030 and https://support.google.com/youtube/answer/9314357 . Amazon calculator uses entered fee values, not fixed platform rates; see https://sell.amazon.in/fees-and-pricing .
- Number words use English and Indian crore/lakh grouping, negative amounts, two decimal places with half-paisa rounded away from zero. Ratio simplification supports whole nonnegative terms including zero. Text outputs are rendered in the result card and included in CSV.

## Phase 5 additions (45 tools)
- Real estate (14): investment return, rental yield, appreciation, stamp duty, registration charges, construction cost, property tax, home affordability, down payment, rental income, rent increase, capital gains, land return, renovation budget.
- Business accounting (15): profit, gross and net margin, markup, break-even, valuation, EBITDA, revenue growth, working capital, operating cash flow, depreciation, inventory turnover, ROE, ROA and ROCE.
- GST and commerce (9): inclusive and exclusive price, CGST/SGST/IGST, input tax credit, late fee, discount, commission, selling price and wholesale price.
- Inflation and economics (7): purchasing power, future cost, real interest rate, real salary growth, currency depreciation, consumer price index and inflation-adjusted salary.

This is a cumulative source release preserving all 167 Phase 1–4 tools. Fourteen of the twenty categories are now complete. The remaining six categories contain 38 planned calculators: insurance (8), family planning (6), gold and silver (5), international finance (5), digital business (8) and general calculators (6).

### Phase 5 accuracy scope
- Stamp duty, registration and municipal tax are configurable valuation scenarios: no state- or city-specific official rate lookup; verify applicable valuation, charge and rebate with the relevant authority. Construction and affordability are assumptions, not quotes or lending approval.
- Real estate gain tax models entered taxable consideration, acquisition/improvement costs, transfer expenses, exemptions and rates. Optional eligible indexed comparison is explicitly user-selected, with user-provided indexed basis; no automatic determination of holding period, residence, eligibility, slab tax, loss carryforward, surcharge caps or marginal relief. See the Income Tax Department at https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-2 .
- GST rates, product classification, late-fee daily amount and caps are user inputs; defaults illustrative only. See GST Portal https://www.gst.gov.in/ and Notification 19/2021 https://cbic-gst.gov.in/pdf/central-tax/notfctn-19-central-tax-english-2021.pdf . Input tax credit models regular head-wise utilization, not reverse-charge, minimum cash-payment, credit eligibility or statutory return filing. See https://tutorial.gst.gov.in/userguide/ledgers/Electronic_Credit_Ledger.htm .
- Business formulas assume consistent accounting periods and classification; depreciation is a book-value illustration, not a statutory tax schedule. EBITDA multiple valuation is hypothetical, not market valuation.
- CPI estimates use comparable fixed-basket inputs, not a live official CPI feed. The CPI 2024=100 series and year-on-year definition are documented by MoSPI at https://mospi.gov.in/faq . Currency exchange observations are manually entered.
- No paid APIs or live feeds. All calculators are client-side educational estimates. Source links and limits are also shown in tool pages.

## Phase 4 additions (48 tools)
- Retirement (11): corpus, early retirement, FIRE, Lean FIRE, Fat FIRE, Coast FIRE, pension, annuity, retirement withdrawals, savings shortfall, four-percent heuristic.
- Stock market and trading (18): profit/loss; intraday, delivery, futures and options brokerage; securities transaction tax; position size; risk/reward; stop loss; target price; pivot point; Fibonacci retracement; dividend yield and reinvestment; split; bonus shares; options payoff; trading break-even.
- Personal finance (10): monthly and household budget, 50/30/20 allocation, monthly savings, net worth, debt-to-income, expense ratio, financial freedom, cost of living and personal cash flow.
- Credit cards and debt (9): card interest, minimum payment and fixed payoff, debt snowball, avalanche, consolidation, debt-free date, utilization and reward points value.

All 119 preceding calculator routes are preserved. The ten completed categories are investment, banking, loans, government schemes, income tax, salary, retirement, stocks, personal finance and debt. The remaining 83 entries are explicitly planned. Extract this cumulative source in a new folder, keeping the previous version as backup.

### Phase 4 model boundaries
- Retirement projections use deterministic assumed returns and inflation, not actuarial guarantees or an investment recommendation. Withdrawal timing and effective-return conventions are documented in each tool. FIRE targets are spending-based scenarios, not a guarantee of financial independence.
- Brokerage presets are editable illustrative NSE/Zerodha round-trip estimates, reviewed December 2026 against https://zerodha.com/charges . Verify actual rates, rounding, exchange and contract notes before relying on them. Options brokerage is for premium turnover, not settlement or exercise. The STT tool separately accepts exercise intrinsic value and an editable rate.
- Options payoff models a single vanilla contract position at expiry, with manually entered total trading costs; no live quotes, greeks, margin or settlement simulation. Short call losses may be unlimited. Trading calculators are arithmetic, not buy/sell signals.
- Credit-card minimum due is explicitly a modeled interest + tax + principal rule, not an actual issuer formula. Card payoff assumes no new purchases and monthly tax/interest paid before principal. See RBI directions: https://www.rbi.org.in/ScriptS/BS_ViewMasDirections.aspx?id=13123 . Non-amortizing scenarios are rejected, and payoff simulations are capped at 1,200 months.
- Personal finance tools use only user-entered values; the cost-of-living comparison does not retrieve live city prices. No external APIs required at runtime.

## Phase 3 additions (42 tools)
- Government schemes (11): VPF, SCSS, NSC, KVP, Post Office MIS, RD and TD, APY, Sovereign Gold Bond Return, EPS, PPF vs NPS.
- Tax (19): Old vs New Tax Regime, Salary Income Tax, Senior Citizen Tax, Freelancer and Sole Proprietor Tax, HRA, 80C, 80D, Home Loan Tax Benefit, Standard Deduction, TDS, TCS, Advance Tax, Equity STCG/LTCG, Equity Mutual Fund Tax, FD Interest Tax, Rental Income Tax, and Refund Estimator.
- Salary (12): Gross to Net, Increment Percentage, Bonus, Overtime, Hourly to Monthly, Monthly to Annual, Annual to Hourly, Daily Wage, Leave Encashment, Notice Buyout, Offer Comparison, Full and Final Settlement.

Investment, loans, banking, government schemes, income tax and salary are each complete in the 250-tool catalog. This is a cumulative source project with the original 77 routes preserved. Keep a backup of Phase 2 and extract this ZIP into a new directory.

### Phase 3 accuracy scope (reviewed 17 Dec 2026)
- Old vs New, Salary Income Tax, Senior Citizen Tax and Standard Deduction support the modeled ordinary salary/pension slab and standard-deduction values shared by FY 2025–26 (AY 2026–27) and TY 2026–27. The original Phase 1 tax calculator keeps its explicit historical scope. Sources: https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1 ; https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-2 ; https://www.incometaxindia.gov.in/documents/20117/15766092/FAQs-Budget-2026%2BUpdated.pdf/daf54d14-aca9-c4ea-b786-598fd2f8d4c4
- Remaining statutory deduction, capital gains, professional/business and advance-tax models explicitly use FY 2025–26 (AY 2026–27) rules. Taxable income up to ₹50 lakh, resident individuals, no surcharge; ordinary and special-rate income tools are separate (not combined return filing). 80D premiums only. Capital-gain tools are limited to qualifying listed equity/equity-oriented funds, basic exemption already used, no grandfathering or loss adjustment. Business tool is individual sole proprietor, not company taxation; freelancer presumptive option only for eligible specified professionals. Section-specific TDS/TCS base and rate must be entered by user. Tax advice and actual return calculations require professional validation. Sources: https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/itr%204-faqs ; https://www.incometaxindia.gov.in/w/capital-gain ; https://www.incometax.gov.in/iec/foportal/help/all-topics/tax-payer/individual/deductions-on-which-i-get-tax-benefit
- Government scheme defaults are illustrative published rates, manually editable, not current live quotes. SCSS/MIS initial five-year payout; KVP input published doubling period; TD term choices 1/2/3/5; RD quarterly-equivalent monthly model. Sources: https://www.indiapost.gov.in/banking-services/savings ; https://www.indiapost.gov.in/documents/posb/SB6_2023ECE_7731_SB.pdf
- APY uses published monthly contribution table (completed entry ages 18–39, pension tier 1–5), with taxpayer restriction. Source: https://npstrust.org.in/sites/default/files/inline-files/Final_APY_FAQs_English_28_08_2023.pdf ; https://npstrust.org.in/sites/default/files/act-and-regulations-documents/Notification%20-%20Amendment%20in%20Atal%20Pension%20Yojana%20%28APY%29%20-%20Change%20in%20Eligibility%20Criteria.pdf
- EPS estimates standard formula only with user-confirmed pensionable salary/service; VPF projections exclude tax on excess contributions. SGB models existing holdings; no new-issue, tax exemption or holding-period assumption.
- Salary tools use actual user-entered payroll components and do not infer statutory bonus, wage or notice entitlements. No sensitive personal information needed.
- Full browser testing and independent review remain necessary before launching financial/tax tools publicly.

## Phase 2 additions (47 tools)
- Investment (15): STP, Mutual Fund Returns, XIRR, IRR, ROI, Absolute Return, Annualized Return, Investment Growth, Investment Goal, Investment Doubling Time, Rule of 72, Future Value, Present Value, Investment Comparison, Inflation-Adjusted Return.
- Banking (11): Monthly Interest Payout FD, Senior Citizen FD, Tax-Saving FD, Premature Withdrawal, FD vs RD, FD vs SIP, Savings Account Interest, Daily and Monthly Compound Interest, APY, Effective Annual Interest Rate.
- Loan (21): Car, Bike, Education, Business and Gold Loan, Loan Against Property, general/home/personal Eligibility, Home Loan Prepayment, Foreclosure, Balance Transfer, Refinancing, Comparison, Interest Rate, Tenure, Amortization, Outstanding Balance, Flat vs Reducing Rate, EMI vs Tenure Reduction, Part-Payment Savings.

All tools in Investment (20/20), Loans & EMI (25/25) and Banking & Deposits (15/15) are implemented. The original 30 working routes remain intact. The calculation UI now supports click-to-inspect charts, full monthly amortization tables, sampled charts for long schedules and unit-aware CSV exports.

### Upgrade from a previous phase (Windows)
Keep a backup of your existing project. Extract this complete ZIP into a **new folder**, open PowerShell in the extracted FinCalc-India directory, then run npm ci, npm test and npm run dev. No migration or database is required. If you customized your local code, merge those edits manually rather than overwriting your copy.

### Phase 2 model boundaries
- XIRR and IRR use one initial outflow and up to three nonnegative later inflows, with increasing day offsets for XIRR. Not a general arbitrary signed cash-flow solver.
- FD early withdrawal uses user-supplied applicable bank rate and rate penalty. FD vs RD/SIP compare equal contributions but different contribution timing; not an endorsement.
- Loan eligibility, gold lending, foreclosure and transfer use editable assumptions, not actual eligibility or applicable regulatory charge determinations. Gold-loan source: https://rbi.org.in/Scripts/NotificationUser.aspx?Id=12859. Check lender-assessed valuation, loan and maturity rules.
- Loan prepayment assumes an immediate one-time payment except the original recurring monthly loan-prepayment calculator. Education moratorium models simple interest on one upfront disbursement.
- Tax-saving FD models a five-year deposit, not tax savings or eligibility; verify product and tax regime. No live rates.
- The historical Phase 1 income tax model has not been updated in Phase 2.

## Accuracy and reference notes (reviewed 17 December 2026)
This is an educational model, not a certified financial, legal or tax tool. All rates are editable assumptions, not a live rate feed. Confirm provider terms and legal rules before relying on results.
- Indian income tax: FY 2025–26 / AY 2026–27, resident salaried under 60, ordinary income only and maximum ₹50 lakh gross. New/old regime, standard deductions, section 87A rebate and new-regime rebate marginal relief, cess. No surcharge, special-rate gains, nonresident, senior citizen, or separate tax-year rules. Historical model. Sources: https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/itr-2/itr-2-faqs and https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1
- PPF and SSA: annual deposits assumed before April 5th; quarterly-announced rate held constant for projection. PPF models 15 full years (opening partial year excluded), SSA 15 deposit years and 21 maturity years. https://www.indiapost.gov.in/banking-services/savings
- EPF: input actual PF wages and employee/employer EPF rates; excludes EPS; interest modeled as monthly eligible balance and annual credit. https://www.epfindia.gov.in/
- NPS: configurable annuity share and annuity payout; model does not determine regulatory exit entitlement. https://www.pfrda.org.in/
- Gratuity: eligible monthly-rated regular employee, 15/26 days of wages, years + strictly more than six months, ₹20 lakh cap. Check applicable eligibility and wage definition. https://www.labour.gov.in/
- Brokerage: editable fees for one buy and one sell executed order; initial illustrative rates referenced from https://zerodha.com/charges. Not broker-specific real-time settlement.
- CTC: user-entered employer benefits, variable pay, deductions and annual tax; not payroll compliance.
- RD and FD: modeled compound interest; actual bank day-count, rounding, taxes and fees may differ.
- Loan EMI: fixed rate, end-month payments; does not incorporate penalty, insurance, GST on fees or daily interest.
- Rent vs buy and investment tools: constant user-entered assumptions, no price forecasts. Review individual tool assumptions.

## Before public launch / AdSense
Replace placeholder contact page with a real monitored support address; confirm brand and domain; set site origin; have finance/tax assumptions professionally reviewed and add updated tax-year models; review policies for intended geography and configure consent as necessary; add Search Console verification and submit sitemap; apply to AdSense independently and insert approved publisher code responsibly. Placeholder slots are not actual ads, approval is not guaranteed, and no publisher IDs or credentials are present. Validate mobile/desktop behavior in your Windows browser.

## Adding a new calculator
Add the slug to liveSlugs in lib/catalog.ts only after implementing a Definition in lib/engine.ts. Define validated numeric fields, description, assumptions, formula, result metrics and series, then add tests and run npm test and npm run build. Static route generation automatically includes live tools.

## Optional Chromium browser smoke checks (Windows)
The numerical tests and production export were run in the development workspace. The browser script was syntax-checked but could not be executed there because the Chromium binary was unavailable. To run these optional checks locally, install Python and use a second PowerShell window:

```powershell
python -m pip install playwright
python -m playwright install chromium
```

In the first terminal run `npm run build` and `npm start` and leave the server running. In the second terminal from the project root run:

```powershell
$env:FINCALC_URL = "http://localhost:3000"
python tests/browser_smoke.py
```

The script exercises search, opening tools, validation, reset, CSV downloads, textual number/ratio results, chart data and selected mobile layouts. It is an optional sample smoke suite, not a comprehensive cross-browser or accessibility audit.
