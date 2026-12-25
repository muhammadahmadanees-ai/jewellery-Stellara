# Internal link audit
Baseline: live production crawl (34 sitemap pages, 25 Dec 2026). Candidate: locally rendered production build with a read-only catalogue snapshot (36 sitemap pages). Unique canonical indexable destinations only; self/fragment links and noindex UI tools such as /shop are excluded from counts. Actual current product availability was checked from production structured data; candidate data is a fixture.

Baseline: 34 indexable URLs; 0 orphan pages; maximum depth 2. Candidate: 36 indexable URLs; 0 orphan pages; maximum depth 2.

| Page | Before in / out / depth | After in / out / depth |
|---|---|---|
| `/` | 33 / 24 / 0 | 35 / 26 / 0 |
| `/about` | 33 / 13 / 1 | 35 / 14 / 1 |
| `/artificial-jewellery-lahore` | — | 35 / 20 / 1 |
| `/artificial-jewellery-under-2000` | — | 1 / 27 / 1 |
| `/collections` | 33 / 16 / 1 | 35 / 17 / 1 |
| `/collections/zircon-earrings` | 14 / 23 / 1 | 15 / 24 / 1 |
| `/collections/zircon-pendant-set` | 12 / 21 / 1 | 13 / 22 / 1 |
| `/collections/zircon-pendants` | 11 / 21 / 1 | 12 / 22 / 1 |
| `/contact` | 33 / 13 / 1 | 35 / 14 / 1 |
| `/faq` | 33 / 13 / 1 | 35 / 14 / 1 |
| `/guides/buying` | 33 / 14 / 1 | 35 / 15 / 1 |
| `/guides/care` | 33 / 17 / 1 | 35 / 18 / 1 |
| `/guides/china-gold-jewellery` | 33 / 17 / 1 | 35 / 18 / 1 |
| `/guides/earrings` | 33 / 15 / 1 | 35 / 16 / 1 |
| `/guides/pendant-set` | 33 / 15 / 1 | 35 / 16 / 1 |
| `/privacy-policy` | 33 / 13 / 1 | 35 / 14 / 1 |
| `/products/cosmic-mesh-suite` | 5 / 19 / 2 | 5 / 20 / 2 |
| `/products/crimson-solaris-suite` | 5 / 19 / 2 | 6 / 20 / 2 |
| `/products/golden-solstice-suite` | 6 / 19 / 1 | 6 / 20 / 1 |
| `/products/luminous-petal-suite` | 7 / 19 / 1 | 7 / 20 / 1 |
| `/products/midnight-eclipse-suite` | 7 / 19 / 1 | 7 / 20 / 1 |
| `/products/the-amour-heart-huggies` | 7 / 19 / 1 | 8 / 20 / 1 |
| `/products/the-celestial-star-studs` | 5 / 19 / 2 | 6 / 20 / 2 |
| `/products/the-empress-rhombus-drops` | 6 / 19 / 1 | 8 / 20 / 1 |
| `/products/the-eternal-halo-pendant` | 5 / 19 / 2 | 6 / 20 / 2 |
| `/products/the-golden-halo-studs` | 6 / 19 / 1 | 7 / 20 / 1 |
| `/products/the-papillon-charm-drops` | 6 / 19 / 2 | 7 / 20 / 2 |
| `/products/the-princess-arch-pendant` | 5 / 19 / 2 | 6 / 20 / 2 |
| `/products/the-radiant-sphere-pendant` | 5 / 19 / 2 | 6 / 20 / 2 |
| `/products/the-regal-marquise-drops` | 5 / 19 / 2 | 6 / 20 / 2 |
| `/products/the-royal-teardrop-pendant` | 5 / 19 / 2 | 6 / 20 / 2 |
| `/products/the-silver-halo-studs` | 7 / 19 / 1 | 8 / 20 / 1 |
| `/products/the-sunburst-pendant` | 6 / 19 / 1 | 8 / 20 / 1 |
| `/refund-policy` | 33 / 13 / 1 | 35 / 14 / 1 |
| `/shipping-policy` | 33 / 13 / 1 | 35 / 14 / 1 |
| `/terms-and-conditions` | 33 / 13 / 1 | 35 / 14 / 1 |

## Before — production incoming/outgoing links

Common navigation targets (every other page links to all these; self excluded): `/guides/china-gold-jewellery`, `/guides/pendant-set`, `/guides/earrings`, `/guides/care`, `/guides/buying`, `/`, `/about`, `/collections`, `/faq`, `/contact`, `/privacy-policy`, `/refund-policy`, `/shipping-policy`, `/terms-and-conditions`.

### `/`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/collections/zircon-pendants`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-silver-halo-studs`, `/products/the-sunburst-pendant`.

### `/about`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

### `/collections`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/collections/zircon-pendants`.

### `/collections/zircon-earrings`
- Incoming: `/`, `/collections`, `/collections/zircon-pendant-set`, `/collections/zircon-pendants`, `/guides/care`, `/guides/china-gold-jewellery`, `/guides/earrings`, `/products/the-amour-heart-huggies`, `/products/the-celestial-star-studs`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`, `/products/the-silver-halo-studs`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/collections/zircon-pendants`, `/products/the-amour-heart-huggies`, `/products/the-celestial-star-studs`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`, `/products/the-silver-halo-studs`.

### `/collections/zircon-pendant-set`
- Incoming: `/`, `/collections`, `/collections/zircon-earrings`, `/collections/zircon-pendants`, `/guides/care`, `/guides/china-gold-jewellery`, `/guides/pendant-set`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/collections/zircon-pendants`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`.

### `/collections/zircon-pendants`
- Incoming: `/`, `/collections`, `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/guides/care`, `/guides/china-gold-jewellery`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`.

### `/contact`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

### `/faq`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

### `/guides/buying`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/products/luminous-petal-suite`.

### `/guides/care`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/collections/zircon-pendants`, `/products/the-papillon-charm-drops`.

### `/guides/china-gold-jewellery`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/collections/zircon-pendants`, `/products/the-silver-halo-studs`.

### `/guides/earrings`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`.

### `/guides/pendant-set`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/products/midnight-eclipse-suite`.

### `/privacy-policy`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

### `/products/cosmic-mesh-suite`
- Incoming: `/collections/zircon-pendant-set`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`.

### `/products/crimson-solaris-suite`
- Incoming: `/collections/zircon-pendant-set`, `/products/cosmic-mesh-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/products/cosmic-mesh-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`.

### `/products/golden-solstice-suite`
- Incoming: `/`, `/collections/zircon-pendant-set`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`.

### `/products/luminous-petal-suite`
- Incoming: `/`, `/collections/zircon-pendant-set`, `/guides/buying`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/midnight-eclipse-suite`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/midnight-eclipse-suite`.

### `/products/midnight-eclipse-suite`
- Incoming: `/`, `/collections/zircon-pendant-set`, `/guides/pendant-set`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`.

### `/products/the-amour-heart-huggies`
- Incoming: `/`, `/collections/zircon-earrings`, `/guides/earrings`, `/products/the-celestial-star-studs`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-celestial-star-studs`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-silver-halo-studs`.

### `/products/the-celestial-star-studs`
- Incoming: `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-silver-halo-studs`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`.

### `/products/the-empress-rhombus-drops`
- Incoming: `/`, `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-celestial-star-studs`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-celestial-star-studs`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-silver-halo-studs`.

### `/products/the-eternal-halo-pendant`
- Incoming: `/collections/zircon-pendants`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendants`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`.

### `/products/the-golden-halo-studs`
- Incoming: `/`, `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-regal-marquise-drops`, `/products/the-silver-halo-studs`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-celestial-star-studs`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`.

### `/products/the-papillon-charm-drops`
- Incoming: `/collections/zircon-earrings`, `/guides/care`, `/products/the-celestial-star-studs`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-silver-halo-studs`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-regal-marquise-drops`, `/products/the-silver-halo-studs`.

### `/products/the-princess-arch-pendant`
- Incoming: `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`.

### `/products/the-radiant-sphere-pendant`
- Incoming: `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`.

### `/products/the-regal-marquise-drops`
- Incoming: `/collections/zircon-earrings`, `/products/the-celestial-star-studs`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-silver-halo-studs`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-silver-halo-studs`.

### `/products/the-royal-teardrop-pendant`
- Incoming: `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-sunburst-pendant`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-sunburst-pendant`.

### `/products/the-silver-halo-studs`
- Incoming: `/`, `/collections/zircon-earrings`, `/guides/china-gold-jewellery`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-celestial-star-studs`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`.

### `/products/the-sunburst-pendant`
- Incoming: `/`, `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`.

### `/refund-policy`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

### `/shipping-policy`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

### `/terms-and-conditions`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

## After — local candidate incoming/outgoing links

Common navigation targets (every other page links to all these; self excluded): `/guides/china-gold-jewellery`, `/guides/pendant-set`, `/guides/earrings`, `/guides/care`, `/guides/buying`, `/`, `/about`, `/collections`, `/faq`, `/contact`, `/privacy-policy`, `/refund-policy`, `/shipping-policy`, `/terms-and-conditions`, `/artificial-jewellery-lahore`.

### `/`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/artificial-jewellery-under-2000`, `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/collections/zircon-pendants`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-silver-halo-studs`, `/products/the-sunburst-pendant`.

### `/about`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

### `/artificial-jewellery-lahore`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/collections/zircon-pendants`, `/products/crimson-solaris-suite`, `/products/the-empress-rhombus-drops`, `/products/the-sunburst-pendant`.

### `/artificial-jewellery-under-2000`
- Incoming: `/`
- Outgoing: common navigation targets except self; additionally `/products/the-amour-heart-huggies`, `/products/the-celestial-star-studs`, `/products/the-empress-rhombus-drops`, `/products/the-eternal-halo-pendant`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-regal-marquise-drops`, `/products/the-royal-teardrop-pendant`, `/products/the-silver-halo-studs`, `/products/the-sunburst-pendant`.

### `/collections`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/collections/zircon-pendants`.

### `/collections/zircon-earrings`
- Incoming: `/`, `/artificial-jewellery-lahore`, `/collections`, `/collections/zircon-pendant-set`, `/collections/zircon-pendants`, `/guides/care`, `/guides/china-gold-jewellery`, `/guides/earrings`, `/products/the-amour-heart-huggies`, `/products/the-celestial-star-studs`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`, `/products/the-silver-halo-studs`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/collections/zircon-pendants`, `/products/the-amour-heart-huggies`, `/products/the-celestial-star-studs`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`, `/products/the-silver-halo-studs`.

### `/collections/zircon-pendant-set`
- Incoming: `/`, `/artificial-jewellery-lahore`, `/collections`, `/collections/zircon-earrings`, `/collections/zircon-pendants`, `/guides/care`, `/guides/china-gold-jewellery`, `/guides/pendant-set`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/collections/zircon-pendants`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`.

### `/collections/zircon-pendants`
- Incoming: `/`, `/artificial-jewellery-lahore`, `/collections`, `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/guides/care`, `/guides/china-gold-jewellery`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`.

### `/contact`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

### `/faq`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

### `/guides/buying`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/products/luminous-petal-suite`.

### `/guides/care`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/collections/zircon-pendants`, `/products/the-papillon-charm-drops`.

### `/guides/china-gold-jewellery`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/collections/zircon-pendant-set`, `/collections/zircon-pendants`, `/products/the-silver-halo-studs`.

### `/guides/earrings`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`.

### `/guides/pendant-set`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/products/midnight-eclipse-suite`.

### `/privacy-policy`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

### `/products/cosmic-mesh-suite`
- Incoming: `/collections/zircon-pendant-set`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`.

### `/products/crimson-solaris-suite`
- Incoming: `/artificial-jewellery-lahore`, `/collections/zircon-pendant-set`, `/products/cosmic-mesh-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/products/cosmic-mesh-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`.

### `/products/golden-solstice-suite`
- Incoming: `/`, `/collections/zircon-pendant-set`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`.

### `/products/luminous-petal-suite`
- Incoming: `/`, `/collections/zircon-pendant-set`, `/guides/buying`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/midnight-eclipse-suite`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/midnight-eclipse-suite`.

### `/products/midnight-eclipse-suite`
- Incoming: `/`, `/collections/zircon-pendant-set`, `/guides/pendant-set`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendant-set`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`.

### `/products/the-amour-heart-huggies`
- Incoming: `/`, `/artificial-jewellery-under-2000`, `/collections/zircon-earrings`, `/guides/earrings`, `/products/the-celestial-star-studs`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-celestial-star-studs`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-silver-halo-studs`.

### `/products/the-celestial-star-studs`
- Incoming: `/artificial-jewellery-under-2000`, `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-silver-halo-studs`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`.

### `/products/the-empress-rhombus-drops`
- Incoming: `/`, `/artificial-jewellery-lahore`, `/artificial-jewellery-under-2000`, `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-celestial-star-studs`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-celestial-star-studs`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-silver-halo-studs`.

### `/products/the-eternal-halo-pendant`
- Incoming: `/artificial-jewellery-under-2000`, `/collections/zircon-pendants`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendants`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`.

### `/products/the-golden-halo-studs`
- Incoming: `/`, `/artificial-jewellery-under-2000`, `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-regal-marquise-drops`, `/products/the-silver-halo-studs`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-celestial-star-studs`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`.

### `/products/the-papillon-charm-drops`
- Incoming: `/artificial-jewellery-under-2000`, `/collections/zircon-earrings`, `/guides/care`, `/products/the-celestial-star-studs`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-silver-halo-studs`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-regal-marquise-drops`, `/products/the-silver-halo-studs`.

### `/products/the-princess-arch-pendant`
- Incoming: `/artificial-jewellery-under-2000`, `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`.

### `/products/the-radiant-sphere-pendant`
- Incoming: `/artificial-jewellery-under-2000`, `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-royal-teardrop-pendant`, `/products/the-sunburst-pendant`.

### `/products/the-regal-marquise-drops`
- Incoming: `/artificial-jewellery-under-2000`, `/collections/zircon-earrings`, `/products/the-celestial-star-studs`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-silver-halo-studs`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-golden-halo-studs`, `/products/the-silver-halo-studs`.

### `/products/the-royal-teardrop-pendant`
- Incoming: `/artificial-jewellery-under-2000`, `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-sunburst-pendant`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-sunburst-pendant`.

### `/products/the-silver-halo-studs`
- Incoming: `/`, `/artificial-jewellery-under-2000`, `/collections/zircon-earrings`, `/guides/china-gold-jewellery`, `/products/the-amour-heart-huggies`, `/products/the-empress-rhombus-drops`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-earrings`, `/products/the-celestial-star-studs`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-regal-marquise-drops`.

### `/products/the-sunburst-pendant`
- Incoming: `/`, `/artificial-jewellery-lahore`, `/artificial-jewellery-under-2000`, `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`
- Outgoing: common navigation targets except self; additionally `/collections/zircon-pendants`, `/products/the-eternal-halo-pendant`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-royal-teardrop-pendant`.

### `/refund-policy`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

### `/shipping-policy`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.

### `/terms-and-conditions`
- Incoming: All other indexable pages.
- Outgoing: common navigation targets except self; additionally none.


## Public noindex utility routes (candidate)
These do not count towards indexable depth or orphan checks. The link test verifies their outgoing URLs, status and noindex. Modern #box/#guides and section links are intentional anchors and validated; saved/compare filters are intentional UI query variants, not legacy SEO URLs.

- `/shop`: `/`, `/about`, `/artificial-jewellery-lahore`, `/collections`, `/contact`, `/faq`, `/guides/buying`, `/guides/care`, `/guides/china-gold-jewellery`, `/guides/earrings`, `/guides/pendant-set`, `/privacy-policy`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`, `/products/the-amour-heart-huggies`, `/products/the-celestial-star-studs`, `/products/the-empress-rhombus-drops`, `/products/the-eternal-halo-pendant`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-regal-marquise-drops`, `/products/the-royal-teardrop-pendant`, `/products/the-silver-halo-studs`, `/products/the-sunburst-pendant`, `/refund-policy`, `/shipping-policy`, `/shop`, `/shop?compare=1`, `/shop?saved=1`, `/terms-and-conditions`
- `/shop?saved=1`: `/`, `/about`, `/artificial-jewellery-lahore`, `/collections`, `/contact`, `/faq`, `/guides/buying`, `/guides/care`, `/guides/china-gold-jewellery`, `/guides/earrings`, `/guides/pendant-set`, `/privacy-policy`, `/refund-policy`, `/shipping-policy`, `/shop`, `/shop?compare=1`, `/shop?saved=1`, `/terms-and-conditions`
- `/shop?compare=1`: `/`, `/about`, `/artificial-jewellery-lahore`, `/collections`, `/contact`, `/faq`, `/guides/buying`, `/guides/care`, `/guides/china-gold-jewellery`, `/guides/earrings`, `/guides/pendant-set`, `/privacy-policy`, `/products/cosmic-mesh-suite`, `/products/crimson-solaris-suite`, `/products/golden-solstice-suite`, `/products/luminous-petal-suite`, `/products/midnight-eclipse-suite`, `/products/the-amour-heart-huggies`, `/products/the-celestial-star-studs`, `/products/the-empress-rhombus-drops`, `/products/the-eternal-halo-pendant`, `/products/the-golden-halo-studs`, `/products/the-papillon-charm-drops`, `/products/the-princess-arch-pendant`, `/products/the-radiant-sphere-pendant`, `/products/the-regal-marquise-drops`, `/products/the-royal-teardrop-pendant`, `/products/the-silver-halo-studs`, `/products/the-sunburst-pendant`, `/refund-policy`, `/shipping-policy`, `/shop`, `/shop?compare=1`, `/shop?saved=1`, `/terms-and-conditions`
- `/checkout`: `/checkout`, `/contact`, `/privacy-policy`, `/refund-policy`, `/shipping-policy`, `/terms-and-conditions`
