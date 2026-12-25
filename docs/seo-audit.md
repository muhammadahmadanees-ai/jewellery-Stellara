# Baseline audit — 25 December 2026
Source: main a789b05eda17ce6824f39d5f51d46809d36e1dd8; all 227 non-scratch source/assets matched the GitHub tree. Live site inspected separately; no checkout submission.
| Task | Baseline |
|---|---|
| 1 Payment consistency | PARTIAL — checkout and order notification are advance-only, but admin confirmation emails default to COD and Terms advertise COD/cards, confirmation shipping text is stale, privacy mentions gateway; FAQ lacks payment answer. Legacy refund terms exist. |
| 1 China Gold | PARTIAL — guide/home correct, Terms and old ProductModal assert unconfirmed alloy/finish. |
| 1 Production flag | PARTIAL — client and API both gate on flag; actual production state needs read-only inspection. |
| 2 Lahore/Punjab | MISSING — origin already on About/shipping but not homepage; no dedicated page. |
| 3 Keyword ownership | PARTIAL — homepage, collections hub and specific collection metadata already target key terms; collection H1s and copy can improve; budget page missing. |
| 4 Guides | PARTIAL — five published/ready guides exist; remaining drafts have only two short sections and overlap. |
| 5 Technical | PARTIAL — sitemap, robots, canonical, breadcrumbs, JSON-LD and SEO test exist; live checks needed. |
| 6 Merchant feed | MISSING — no feed route. |
| 6 Tracking | PARTIAL — track() calls exist, no tag/consent implementation or Search Console verification. |
| 7 Reviews | MISSING — no verified buyer workflow; no fake rating markup. |
| 8 Off-site document | MISSING. |
| 9 Internal links | PARTIAL — crawlable product and collection links, footer guide links and prior SEO test; no comprehensive depth/orphan/redirect check. |

Live baseline: 34 sitemap URLs returned HTTP 200, each with one H1, all image tags had alt attributes. Product structured data exposed unconfirmed material/quality and durability claims including a solid-gold droplet; audited each product's design and contents to retain factual copy. Twelve of 17 product offers were confirmed in stock below Rs. 2,000. Checkout JavaScript bundle contained receipt-required and Place Order UI, but not the disabled flag UI; client flag is enabled in the served build. Backend checkout functionality, server env and receipt processing were not verified by submitting an order (no writes).

## Merchant Center policy audit
Contact page has the public email, phone and enquiry form; shipping and refund conditions are visible. Terms and privacy had stale payment claims, fixed in this branch. Checkout lacked direct policy navigation; added policy links without changing order logic. Official Google Merchant Center supported-country list excluded Pakistan at check time; payment method acceptance and backend purchase flow also require confirmation. Feed is prepared, not submitted.

## Candidate verification
- npm run lint: PASS (0 errors).
- npm test: 32 passed, 1 existing optional fixture dry run skipped, 0 failed.
- npm run build: PASS (candidate production build).
- npm run test:seo: 36 indexable pages, 0 errors; JSON-LD parsed, canonical/title/meta/H1/alt/Offer/Breadcrumb checks and legacy alias/draft 404 checks passed.
- npm run test:links: 36 indexable pages plus four noindex utility routes, 0 errors; all anchor targets resolved, no redirects/broken links/orphans, maximum indexable depth two.
- Merchant feed: XML parsed, 17 entries; price, availability, shipping and escaping checked.
- Live robots.txt HTTP 200; actual legacy product alias HTTP 308, unknown product and draft storage guide HTTP 404.
- Live before-crawl: all 34 sitemap URL responses HTTP 200, every JSON-LD block parsed. Candidate verification used an isolated read-only catalogue snapshot, not a production Supabase key; actual current database connectivity and backend checkout order creation were not tested. No database writes or migrations performed.
- Mobile/desktop visual and keyboard QA: attempted, blocked by missing Chromium executable and HTTP 403 downloading official headless browser. Core Web Vitals: PageSpeed API HTTP 429 quota; field/lab metrics unverified.
- Google tags: configuration placeholders only; obtain owner IDs and validate consent/GA DebugView before turning on. No tracking sent.
- No reviews or rating markup added; review plan only. No new drafts published because they overlap existing guides or have insufficient content. Existing guide dates retained pending confirmation of actual publication of these revisions.
- Legacy COD refunds retained explicitly only for past orders; owner should confirm whether needed. Admin confirmation emails now read the recorded advance method; unknown historical orders no longer default to COD. No checkout API, enum, order submission, prices or stock changed.
- Product descriptions now use audited per-slug factual copy rather than unconfirmed database marketing claims; future products use neutral fallback until owner supplies safe copy.
- Feed fixture vs production crawl comparison: 0 price/availability mismatches across 17 entries.
