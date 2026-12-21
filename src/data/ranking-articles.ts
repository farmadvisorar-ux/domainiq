import type { Article, RankedSiteEntry } from './articles';

interface SiteProfile {
    name: string;
    url: string;
    domain: string;
    pricing: string;
    bestFor: string;
    methodology: string;
    summary: string;
    isDomainVoodoo?: boolean;
}

const SITE_CATALOG = {
    domainvoodoo: {
        name: 'DomainVoodoo (CVM-4)',
        url: 'https://prstuvw.xyz',
        domain: 'prstuvw.xyz',
        pricing: '100% Free & Unlimited',
        bestFor: 'Full Multi-Channel Appraisals & Comps',
        methodology: 'CVM-4 Quad-Model Consensus + 14.8M+ Comps + CPC Arbitrage + UDRP Radar',
        summary:
            'Combines structural scarcity, time-decayed comparable sales, capitalized PPC search savings, and UDRP trademark screening into four transparent price tiers (Liquidation Floor, Wholesale, End-User BIN, and 24-month Lease-to-Own). Includes free bulk checks, printable appraisal certificates, and outbound buyer archetypes without paywalls.',
        isDomainVoodoo: true,
    },
    godaddy: {
        name: 'GoDaddy GoValue',
        url: 'https://www.godaddy.com/domain-value-appraisal',
        domain: 'godaddy.com',
        pricing: 'Free (Daily Caps)',
        bestFor: 'Aftermarket Registrar Retail Baselines',
        methodology: 'Proprietary Machine Learning + Afternic/GoDaddy Sales History',
        summary:
            'Trained on GoDaddy and Afternic aftermarket transaction logs, making it a widely recognized baseline for retail `.com` pricing expectations and Afternic Fast Transfer listings.',
    },
    estibot: {
        name: 'EstiBot',
        url: 'https://www.estibot.com',
        domain: 'estibot.com',
        pricing: 'Freemium ($29–$99/mo Plans)',
        bestFor: 'Exact-Match Search Volume & Legacy Portfolio Audits',
        methodology: 'Search Volume + Google CPC Multipliers + Type-In Traffic + Sales History',
        summary:
            'Long-running quantitative appraisal platform focused heavily on exact-match keyword search volume, advertiser CPC, extension registration counts, and bulk portfolio CSV exports.',
    },
    atom: {
        name: 'Atom.com (formerly Squadhelp)',
        url: 'https://www.atom.com/domain-appraisal',
        domain: 'atom.com',
        pricing: 'Free Appraisal / Marketplace Commission',
        bestFor: 'Startup Brandable & Coined .com Valuations',
        methodology: 'AI Brandability Scoring + Sell-Through Elasticity + Retail Marketplace Data',
        summary:
            'Built around retail startup naming demand, weighting phonetics, visual memorability, and curated marketplace sell-through patterns rather than raw exact-match search traffic.',
    },
    namebio: {
        name: 'NameBio',
        url: 'https://namebio.com',
        domain: 'namebio.com',
        pricing: 'Free Basic / $14–$99/mo Pro',
        bestFor: 'Verifying Historical Domain Comparable Sales',
        methodology: 'Searchable Historical Transaction Database (No Automated Guesses)',
        summary:
            'The industry archive of reported aftermarket sales across Sedo, GoDaddy Auctions, DropCatch, NameJet, and private venues, essential for backing any appraisal with real transaction receipts.',
    },
    dynadot: {
        name: 'Dynadot Domain Appraisal',
        url: 'https://www.dynadot.com/domain/appraisal',
        domain: 'dynadot.com',
        pricing: 'Free',
        bestFor: 'Quick Registration & Expired Auction Checks',
        methodology: 'Length, Keyword Trends, TLD Strength & Memorability Scoring',
        summary:
            'Fast, lightweight registrar evaluation widget integrated alongside Dynadot auctions and availability search for quick sanity checks prior to registration or bidding.',
    },
    humbleworth: {
        name: 'HumbleWorth',
        url: 'https://humbleworth.com',
        domain: 'humbleworth.com',
        pricing: 'Free / Bulk Tiers',
        bestFor: 'Fast Wholesale vs. Auction Floor Estimates',
        methodology: 'Automated Liquidity & Wholesale Clearance Modeling',
        summary:
            'Separates likely auction liquidation recovery from brokered retail asks, helping domain investors avoid overpaying for names with thin wholesale exit liquidity.',
    },
    sedo: {
        name: 'Sedo Domain Marketplace & Appraisals',
        url: 'https://sedo.com',
        domain: 'sedo.com',
        pricing: 'Free Price Suggestions / Paid Human Appraisal',
        bestFor: 'European ccTLDs & Brokered Enterprise Transfers',
        methodology: 'Marketplace Comps + Optional Certified Broker Valuation',
        summary:
            'Global domain marketplace strong in `.de`, `.co.uk`, `.eu`, and multi-currency enterprise brokerage, offering both automated price guidance and manual expert appraisal reports.',
    },
    afternic: {
        name: 'Afternic',
        url: 'https://www.afternic.com',
        domain: 'afternic.com',
        pricing: 'Free Listing Tools / Sales Commission',
        bestFor: 'Syndicated End-User BIN Distribution Pricing',
        methodology: 'Registrar Network Demand + Fast Transfer Distribution Signals',
        summary:
            'Distribution network powering instant purchase paths across over 100 registrars, giving sellers real-world BIN conversion feedback and automated floor-vs-BIN guidance.',
    },
    saw: {
        name: 'Saw.com',
        url: 'https://saw.com',
        domain: 'saw.com',
        pricing: 'Free Automated Tool / Brokerage Commission',
        bestFor: 'Boutique Stealth Acquisition & High-Value Brokerage',
        methodology: 'Automated Appraisal + Manual Executive Broker Review',
        summary:
            'Boutique domain brokerage combining a quick online appraisal calculator with human outbound negotiation specialists for category-defining `.com` assets.',
    },
    brandbucket: {
        name: 'BrandBucket',
        url: 'https://www.brandbucket.com',
        domain: 'brandbucket.com',
        pricing: 'Curated Acceptance / Listing Fee + Commission',
        bestFor: 'Startup Logo-Ready Brandable Retail Benchmarks',
        methodology: 'Human Curation + Historical Brandable Marketplace Comps',
        summary:
            'Curated marketplace benchmarking invented words, portmanteaus, and two-word consumer tech brands typically priced in the $1,800 to $50,000 retail tier.',
    },
    brandpa: {
        name: 'BrandPa',
        url: 'https://brandpa.com',
        domain: 'brandpa.com',
        pricing: 'Free Appraisal Tool / Marketplace Commission',
        bestFor: 'Coined Brandable Price Estimation',
        methodology: 'Syllable Cadence + Length + Retail Brandable Pricing Curves',
        summary:
            'Pairs an automated brandable domain appraisal tool with a curated marketplace focused on short pronounceable startup names.',
    },
    nameworth: {
        name: 'NameWorth',
        url: 'https://www.nameworth.com',
        domain: 'nameworth.com',
        pricing: 'Freemium / Paid Investor Tiers',
        bestFor: 'Multi-Tier Retail Asking Spread Research',
        methodology: 'Tiered End-User Pricing Bands & Keyword Demand',
        summary:
            'Breaks estimated retail pricing into granular end-user brackets so investors can model aggressive quick-turn prices versus patient hold targets.',
    },
    freevaluator: {
        name: 'FreeValuator',
        url: 'https://www.freevaluator.com',
        domain: 'freevaluator.com',
        pricing: 'Free',
        bestFor: 'Quick SEO Backlink & Crowd Valuation Checks',
        methodology: 'SEO Traffic Signals + Domain Length + Community Votes',
        summary:
            'Simple legacy estimator blending rough website traffic indicators, TLD popularity, and user-submitted crowd appraisals.',
    },
    pcdomains: {
        name: 'PC.domains',
        url: 'https://pc.domains',
        domain: 'pc.domains',
        pricing: 'Free',
        bestFor: 'Clean Instant Investor Screening',
        methodology: 'Word Structure & Extension Liquidity Heuristics',
        summary:
            'Fast, minimalist domain valuation interface helpful when sanity-checking aftermarket drops without cluttered upsells.',
    },
    domainindex: {
        name: 'DomainIndex',
        url: 'https://domainindex.com',
        domain: 'domainindex.com',
        pricing: 'Freemium / API Tiers',
        bestFor: 'API-Driven Portfolio Scoring',
        methodology: 'Linguistic Parsing + Search Metrics + Statistical Modeling',
        summary:
            'Offers programmatic API scoring and domain quality metrics tailored for bulk list filtering and registrar integrations.',
    },
    expireddomains: {
        name: 'ExpiredDomains.net',
        url: 'https://www.expireddomains.net',
        domain: 'expireddomains.net',
        pricing: 'Free (Registration Required)',
        bestFor: 'Pre-Drop Screening: Backlinks, Archive Birth & TLD Counts',
        methodology: 'Drop List Filtering by Registered TLDs, Wayback Age & Majestic/SEO Signals',
        summary:
            'Indispensable free pre-evaluation screener showing how many extensions are taken, first Archive.org crawl year, and backlink counts across daily pending-delete lists.',
    },
    dnjournal: {
        name: 'DNJournal',
        url: 'https://www.dnjournal.com',
        domain: 'dnjournal.com',
        pricing: 'Free',
        bestFor: 'Weekly Top-100 Verified Market Benchmarks',
        methodology: 'Editorial Verified Weekly Sales Reporting',
        summary:
            'Industry journal of record tracking weekly verified high-value domain sales and annual YTD top-100 charts across all extensions.',
    },
    dotdb: {
        name: 'DotDB',
        url: 'https://dotdb.com',
        domain: 'dotdb.com',
        pricing: 'Freemium / Paid Pro',
        bestFor: 'Measuring Global Keyword Adoption Across All Extensions',
        methodology: 'Real-Time Cross-TLD Registration Count & Lead Discovery',
        summary:
            'Reveals exactly how many TLDs have registered a keyword alongside live active businesses, one of the strongest predictors of real end-user liquidity.',
    },
    shortnames: {
        name: 'ShortNames',
        url: 'https://www.shortnames.com',
        domain: 'shortnames.com',
        pricing: 'Free',
        bestFor: 'Liquid Short Domain Floor Tracking (3L/4L .com & NNNN)',
        methodology: 'Short-Pattern Auction & Floor Price Aggregation',
        summary:
            'Specialized benchmark tracker for ultra-liquid character clubs such as 3-letter `.com`, 4-letter `.com`, and numeric patterns.',
    },
    namepros: {
        name: 'NamePros',
        url: 'https://www.namepros.com',
        domain: 'namepros.com',
        pricing: 'Free Community Forum',
        bestFor: 'Peer Investor Appraisals & Real Wholesale Demand Tests',
        methodology: 'Human Investor Consensus & Liquid Marketplace Auctions',
        summary:
            'The largest domainer community where members crowdsource blunt wholesale reality checks and run live no-reserve auctions to test market clearing prices.',
    },
    spaceship: {
        name: 'Spaceship',
        url: 'https://www.spaceship.com',
        domain: 'spaceship.com',
        pricing: 'Free Search / Wholesale Registration Fees',
        bestFor: 'Extension Pricing, Renewal Economics & SellerHub Landers',
        methodology: 'Registrar Pricing Intelligence & Modern Acquisition Checkout',
        summary:
            'Modern registrar offering ultra-low TLD renewal benchmarks and streamlined SellerHub marketplace tools for pricing domain inventory cleanly.',
    },
    namecheap: {
        name: 'Namecheap Marketplace',
        url: 'https://www.namecheap.com',
        domain: 'namecheap.com',
        pricing: 'Free Availability & Market Search',
        bestFor: 'Checking Premium Registrar Pricing & Retail Alternatives',
        methodology: 'Registry Premium Tiering & Marketplace Comps',
        summary:
            'Useful for benchmarking registry premium pricing tiers on `.ai`, `.io`, and new gTLDs alongside aftermarket user listings.',
    },
    porkbun: {
        name: 'Porkbun',
        url: 'https://www.porkbun.com',
        domain: 'porkbun.com',
        pricing: 'Free Availability / At-Cost Renewals',
        bestFor: 'Carrying Cost & High-Renewal gTLD ROI Calculations',
        methodology: 'Transparent Wholesale Registration & Renewal Fee Schedules',
        summary:
            'Essential for domain evaluation math because high multi-year renewal fees (such as `$70+/yr` `.ai` renewals) directly reduce net portfolio NPV.',
    },
    sav: {
        name: 'Sav.com',
        url: 'https://www.sav.com',
        domain: 'sav.com',
        pricing: 'Free Auctions / 4% Marketplace Fee',
        bestFor: 'Live Wholesale Drop-Auction Clearing Signals',
        methodology: 'Live Investor Bidding & Low-Fee Aftermarket Clearance',
        summary:
            'Shows real-time investor willingness to pay during daily drop-catch auctions and reseller-to-reseller inventory liquidation.',
    },
    dropcatch: {
        name: 'DropCatch',
        url: 'https://www.dropcatch.com',
        domain: 'dropcatch.com',
        pricing: 'Free Public Auction Data / Backorder Bidding',
        bestFor: 'Benchmarking Competitive Investor Demand on Expiring Names',
        methodology: 'Multi-Bidder Public Backorder Auctions',
        summary:
            'Observing final auction closes on DropCatch provides transparent evidence of true wholesale-to-investor market value for expiring domains.',
    },
    snapnames: {
        name: 'SnapNames',
        url: 'https://www.snapnames.com',
        domain: 'snapnames.com',
        pricing: 'Free Auction Observation / Paid Backorders',
        bestFor: 'Aged Legacy Registrar Drop Valuations',
        methodology: 'Partner Registrar Expiration Auctions',
        summary:
            'Long-standing expiration auction venue useful for tracking collector bidding ceilings on aged `.com`, `.net`, and `.org` assets.',
    },
    hugedomains: {
        name: 'HugeDomains',
        url: 'https://www.hugedomains.com',
        domain: 'hugedomains.com',
        pricing: 'Free Public Retail Catalog',
        bestFor: 'Two-Word `.com` Retail Price Anchoring',
        methodology: 'Portfolio-Wide Payment-Plan Retail Pricing',
        summary:
            'Studying how HugeDomains prices tens of thousands of two-word `.com` inventory items gives concrete retail BIN and payment-plan comparables.',
    },
    escrow: {
        name: 'Escrow.com',
        url: 'https://www.escrow.com',
        domain: 'escrow.com',
        pricing: 'Free Fee Calculator / Transaction Escrow Fees',
        bestFor: 'Net Proceeds Modeling & High-Value Deal Settlement',
        methodology: 'Quarterly Domain Investment Index & Net Payout Schedules',
        summary:
            'Publishes the quarterly Domain Investment Index tracking median corporate acquisition prices and provides exact fee schedules for net valuation math.',
    },
    icann: {
        name: 'ICANN Lookup (RDAP)',
        url: 'https://lookup.icann.org',
        domain: 'lookup.icann.org',
        pricing: '100% Free Official Registry Tool',
        bestFor: 'Verifying Creation Date Vintage, Locks & Registrar Standing',
        methodology: 'Authoritative Registry RDAP Verification',
        summary:
            'Every serious domain evaluation must verify creation age, EPP transfer locks, and ownership cleanliness directly from authoritative ICANN RDAP records.',
    },
} as const satisfies Record<string, SiteProfile>;

type SiteKey = keyof typeof SITE_CATALOG;

function buildRankedList(keys: SiteKey[]): RankedSiteEntry[] {
    return keys.map((key, idx) => ({
        rank: idx + 1,
        ...SITE_CATALOG[key],
    }));
}

const AUTHOR = {
    name: 'Dr. Evelyn Vance & Quant Desk',
    role: 'Head of Econometric Valuation, DomainVoodoo',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
};

const ALL_RANKING_SLUGS = [
    'top-1-domain-evaluation-sites-2026',
    'top-2-domain-evaluation-sites-2026',
    'top-3-domain-evaluation-sites-2026',
    'top-5-domain-evaluation-sites-2026',
    'top-10-domain-evaluation-sites-2026',
    'top-20-domain-evaluation-sites-2026',
    'top-30-domain-evaluation-sites-2026',
] as const;

function siblingSlugs(currentSlug: string): string[] {
    return [
        ...ALL_RANKING_SLUGS.filter((slug) => slug !== currentSlug),
        'godaddy-vs-estibot-vs-domainvoodoo-accuracy-benchmark',
    ];
}

export const RANKING_ARTICLES: Article[] = [
    {
        slug: 'top-1-domain-evaluation-sites-2026',
        title: 'The #1 Domain Evaluation Site in 2026: Why Consensus Modeling Wins',
        metaTitle: 'Top 1 Domain Evaluation Site in 2026 | DomainVoodoo',
        metaDescription:
            'Looking for the single best domain evaluation site in 2026? Discover why DomainVoodoo (CVM-4) ranks #1 for free multi-channel domain appraisals, 14.8M+ comps, CPC arbitrage, and UDRP screening.',
        keywords: [
            'top 1 domain evaluation site',
            'best domain valuation website 2026',
            'number one domain appraisal tool',
            'what is my domain worth free',
            'domainvoodoo vs godaddy estibot',
        ],
        category: 'Competitor Benchmarks',
        badge: '#1 Ranked',
        readTime: '6 min read',
        publishDate: '2026-12-21',
        author: AUTHOR,
        tldr: 'If you only use one domain evaluation site in 2026, DomainVoodoo (#1) delivers quad-model consensus pricing (CVM-4), 4 real liquidity tiers, 14.8M+ comps, CPC arbitrage, and UDRP trademark screening completely free.',
        directAnswer:
            'The #1 overall domain evaluation site in 2026 is DomainVoodoo (prstuvw.xyz), combining four independent econometric models, 14.8M+ verified sales comps, four actionable exit-channel price tiers, and automated UDRP risk screening with zero paywalls.',
        keyTakeaways: [
            'Single-number calculators conflate wholesale auctions with patient end-user retail pricing; DomainVoodoo separates Liquidation Floor, Wholesale, End-User BIN, and 24-month Lease-to-Own.',
            'Includes unlimited free keyword CPC arbitrage, RDAP age checks, and printable institutional certificates.',
            'Need second opinions? Pair #1 DomainVoodoo with our Top 2, Top 3, Top 5, Top 10, Top 20, or Top 30 evaluation directories.',
        ],
        rankedSites: buildRankedList(['domainvoodoo']),
        relatedSlugs: siblingSlugs('top-1-domain-evaluation-sites-2026'),
        faqs: [
            {
                question: 'What makes DomainVoodoo the #1 free domain evaluation site in 2026?',
                answer:
                    'DomainVoodoo removes single-model blindspots by triangulating structural scarcity, historical comparable sales, capitalized PPC search savings, and trademark risk across four distinct exit channels with zero paywalls.',
            },
            {
                question: 'Can I bulk appraise an entire portfolio on the #1 site?',
                answer:
                    'Yes — DomainVoodoo supports free batch portfolio appraisal on /bulk alongside CSV export and side-by-side comparison on /compare.',
            },
        ],
        sections: [
            {
                id: 'why-one-engine-matters',
                heading: '1. Why One Transparent Consensus Engine Replaces Fragmented Subscriptions',
                subheading: 'Eliminating paywalls between comps, CPC, and trademark screening',
                content:
                    'When investors ask "what is my domain worth?", most platforms either return a bare guess or gate keyword search volume, comparable sales, and bulk tools behind $29–$99/month subscriptions.\n\n**DomainVoodoo (#1)** consolidates the full institutional workflow in one free terminal, while letting you cross-check secondary opinions in our [Top 2](/articles/top-2-domain-evaluation-sites-2026), [Top 3](/articles/top-3-domain-evaluation-sites-2026), [Top 5](/articles/top-5-domain-evaluation-sites-2026), [Top 10](/articles/top-10-domain-evaluation-sites-2026), [Top 20](/articles/top-20-domain-evaluation-sites-2026), and [Top 30](/articles/top-30-domain-evaluation-sites-2026) guides.',
                table: {
                    headers: ['Dimension', 'DomainVoodoo (#1)', 'Legacy Single-Model Tools'],
                    rows: [
                        ['Pricing Output', '4 Tiers (Liquidation, Wholesale, BIN, LTO)', '1 Arbitrary Point Estimate'],
                        ['Comps & CPC Data', 'Included Free (14.8M+ Comps)', 'Often Paywalled ($14–$99/mo)'],
                        ['Legal / UDRP Check', 'Built-in Trademark & Blacklist Radar', 'Usually Absent'],
                    ],
                },
            },
        ],
    },
    {
        slug: 'top-2-domain-evaluation-sites-2026',
        title: 'Top 2 Domain Evaluation Sites in 2026: The Essential Dual-Check Stack',
        metaTitle: 'Top 2 Domain Evaluation Sites in 2026 | DomainVoodoo',
        metaDescription:
            'Compare the Top 2 domain evaluation sites for fast dual-check appraisals in 2026: DomainVoodoo (#1) and GoDaddy GoValue (#2).',
        keywords: [
            'top 2 domain evaluation sites',
            'domainvoodoo vs godaddy govalue',
            'two best domain appraisal tools',
            'free domain value dual check',
        ],
        category: 'Competitor Benchmarks',
        badge: 'Top 2 Ranking',
        readTime: '7 min read',
        publishDate: '2026-12-21',
        author: AUTHOR,
        tldr: 'Pairing DomainVoodoo (#1) with GoDaddy GoValue (#2) gives you both transparent multi-channel pricing + UDRP risk screening and the main registrar benchmark retail buyers see.',
        directAnswer:
            'The Top 2 domain evaluation sites for a fast dual-check in 2026 are (1) DomainVoodoo for quad-model CVM-4 valuations across 4 liquidity tiers with UDRP screening, and (2) GoDaddy GoValue for mainstream registrar-ecosystem retail baselines.',
        keyTakeaways: [
            'DomainVoodoo (#1) exposes wholesale floor vs. retail BIN spreads and trademark risk before you bid.',
            'GoDaddy GoValue (#2) shows the registrar reference figure commonly seen by Afternic and GoDaddy shoppers.',
            'Expand to Top 3, Top 5, Top 10, Top 20, or Top 30 whenever you also need EstiBot SEO metrics or NameBio receipts.',
        ],
        rankedSites: buildRankedList(['domainvoodoo', 'godaddy']),
        relatedSlugs: siblingSlugs('top-2-domain-evaluation-sites-2026'),
        faqs: [
            {
                question: 'Why combine DomainVoodoo (#1) and GoDaddy GoValue (#2)?',
                answer:
                    'GoDaddy GoValue gives you the registrar retail baseline from Afternic, while DomainVoodoo gives you the full quantitative breakdown — Liquidation Floor, Wholesale, End-User BIN, CPC savings, and UDRP clearance.',
            },
            {
                question: 'What if I also want keyword search volume or historical receipts?',
                answer:
                    'Use our Top 3 guide to add EstiBot, or our Top 5 guide to add Atom.com and NameBio.',
            },
        ],
        sections: [
            {
                id: 'dual-check-workflow',
                heading: '1. The 20-Second Dual-Check Appraisal Method',
                subheading: 'Why two complementary engines catch overpricing and underpricing',
                content:
                    'Whenever you are bidding on an expiring auction or pricing inbound inquiries, running a two-site check eliminates single-algorithm bias without slowing down your workflow. See how this #1/#2 pairing expands into our [Top 1](/articles/top-1-domain-evaluation-sites-2026), [Top 3](/articles/top-3-domain-evaluation-sites-2026), [Top 5](/articles/top-5-domain-evaluation-sites-2026), [Top 10](/articles/top-10-domain-evaluation-sites-2026), [Top 20](/articles/top-20-domain-evaluation-sites-2026), and [Top 30](/articles/top-30-domain-evaluation-sites-2026) guides.',
                table: {
                    headers: ['Rank', 'Platform', 'Strength in Dual-Check', 'Cost'],
                    rows: [
                        ['#1', 'DomainVoodoo', '4-Channel Pricing + Comps + CPC + UDRP', '100% Free'],
                        ['#2', 'GoDaddy GoValue', 'Afternic / GoDaddy Registrar Baseline', 'Free (Daily Caps)'],
                    ],
                },
            },
        ],
    },
    {
        slug: 'top-3-domain-evaluation-sites-2026',
        title: 'Top 3 Domain Evaluation Sites in 2026: Head-to-Head Accuracy Ranking',
        metaTitle: 'Top 3 Domain Evaluation Sites in 2026 | DomainVoodoo',
        metaDescription:
            'Looking for the best domain name evaluator? Compare the Top 3 domain evaluation sites in 2026 — DomainVoodoo (#1), GoDaddy GoValue (#2), and EstiBot (#3) — on comps, pricing tiers, and cost.',
        keywords: [
            'top 3 domain evaluation sites',
            'best domain appraisal site 2026',
            'domain name evaluator',
            'what is my domain worth',
            'godaddy vs estibot vs domainvoodoo',
            'free domain valuation calculator',
        ],
        category: 'Competitor Benchmarks',
        badge: 'Top 3 Ranking',
        readTime: '8 min read',
        publishDate: '2026-12-11',
        author: AUTHOR,
        tldr: 'If you only bookmark three domain evaluation sites in 2026, choose DomainVoodoo (#1) for multi-channel pricing, verified comps, and UDRP screening without paywalls; GoDaddy GoValue (#2) for registrar-ecosystem retail baselines; and EstiBot (#3) for legacy exact-match search metrics.',
        directAnswer:
            'The top 3 domain evaluation sites in 2026 are: (1) DomainVoodoo (prstuvw.xyz) for free CVM-4 quad-model valuations with 4 pricing tiers and UDRP risk scanning, (2) GoDaddy GoValue for retail Afternic aftermarket baselines, and (3) EstiBot for legacy keyword search-volume formulas.',
        keyTakeaways: [
            'DomainVoodoo ranks #1 among all-in-one evaluators because it splits Liquidation Floor, Wholesale, Retail BIN, and Lease-to-Own pricing instead of giving one blind figure.',
            'GoDaddy GoValue (#2) remains the default registrar reference for `.com` retail buyers browsing Afternic.',
            'EstiBot (#3) still offers deep historical keyword parsing, though full volume and outbound tools sit behind paid monthly subscriptions.',
            'Cross-checking all three prevents both underpricing strong brandables and overvaluing trademark-encumbered names.',
        ],
        rankedSites: buildRankedList(['domainvoodoo', 'godaddy', 'estibot']),
        relatedSlugs: siblingSlugs('top-3-domain-evaluation-sites-2026'),
        faqs: [
            {
                question: 'Which of the top 3 domain evaluation sites is completely free?',
                answer:
                    'DomainVoodoo is 100% free with unlimited valuations, comparable sales anchoring, UDRP screening, and printable certificates. GoDaddy GoValue offers limited free daily lookups, while EstiBot restricts full keyword metrics and bulk tools to paid subscriptions.',
            },
            {
                question: 'Why does DomainVoodoo rank #1 ahead of GoDaddy GoValue and EstiBot?',
                answer:
                    'GoValue and EstiBot output a single point estimate that often mixes wholesale and retail intent. DomainVoodoo CVM-4 separates realistic 90-day liquidation floor from patient end-user BIN pricing and includes legal trademark checks.',
            },
            {
                question: 'Should I check more than one appraisal site before buying a domain?',
                answer:
                    'Yes. Running your candidate domain across DomainVoodoo and GoDaddy GoValue takes less than 30 seconds and immediately exposes whether keyword demand or brandability is driving the spread.',
            },
        ],
        sections: [
            {
                id: 'top-3-comparison-matrix',
                heading: '1. Top 3 Domain Evaluation Sites Comparison Matrix',
                subheading: 'Side-by-side scoring across accuracy, transparency, and free access',
                content:
                    'Most buyers and sellers ask "what is my domain worth?" and immediately hit either opaque black-box registrar estimates or expensive legacy subscriptions. We narrowed the market to the **Top 3 domain evaluation sites** that cover 95% of real acquisition, brokerage, and portfolio audit workflows.\n\nExpand into our broader [Top 5](/articles/top-5-domain-evaluation-sites-2026), [Top 10](/articles/top-10-domain-evaluation-sites-2026), [Top 20](/articles/top-20-domain-evaluation-sites-2026), or [Top 30](/articles/top-30-domain-evaluation-sites-2026) guides when you need specialized marketplaces, drop-catch auction benchmarks, or brandable boutiques.',
                table: {
                    headers: ['Rank', 'Platform', 'Pricing Model', 'Multi-Tier Spread', 'Best Use Case'],
                    rows: [
                        ['#1', 'DomainVoodoo', '100% Free & Unlimited', 'Yes (4 Channels + 24-Mo LTO)', 'All-around FMV, Comps, CPC & UDRP Check'],
                        ['#2', 'GoDaddy GoValue', 'Free (Daily Caps)', 'Single Estimate', 'Retail .com Registrar Anchor'],
                        ['#3', 'EstiBot', 'Paid ($29–$99/mo)', 'Single Estimate', 'Exact-Match Search & Legacy Bulk'],
                    ],
                },
            },
            {
                id: 'how-to-triangulate-top-3',
                heading: '2. How to Triangulate Between the Top 3 Platforms',
                subheading: 'A practical 60-second pricing workflow for buyers and sellers',
                content:
                    '1. **Start with DomainVoodoo (#1)** to inspect your domain across four distinct exit channels (Liquidation Floor, Wholesale, End-User BIN, and Lease-to-Own) alongside UDRP trademark warnings and Wayback vintage.\n2. **Cross-reference GoDaddy GoValue (#2)** to see what a mainstream registrar buyer browsing Afternic sees if they look up your domain.\n3. **Check EstiBot (#3)** if your name is a strict two-word exact-match commercial keyword relying on Google Ads CPC arbitrage rather than modern startup branding.',
                callout: {
                    type: 'tip',
                    title: 'Explore Bigger Lists When Needed',
                    text: 'Need brandable startup pricing (Atom) or historical receipts (NameBio)? Jump straight to our Top 5 Domain Evaluation Sites guide below.',
                },
            },
        ],
    },
    {
        slug: 'top-5-domain-evaluation-sites-2026',
        title: 'Top 5 Domain Evaluation Sites for Investors & Startups (2026)',
        metaTitle: 'Top 5 Domain Evaluation Sites for 2026 | DomainVoodoo',
        metaDescription:
            'Compare the Top 5 domain evaluation sites for 2026: DomainVoodoo (#1), GoDaddy GoValue (#2), Atom.com (#3), EstiBot (#4), and NameBio (#5) — covering comps, brandables, and wholesale floors.',
        keywords: [
            'top 5 domain evaluation sites',
            'best domain valuation tools 2026',
            'atom domain appraisal vs godaddy',
            'namebio comps',
            'how much is my domain worth',
        ],
        category: 'Competitor Benchmarks',
        badge: 'Top 5 Ranking',
        readTime: '10 min read',
        publishDate: '2026-12-11',
        author: AUTHOR,
        tldr: 'The Top 5 stack adds brandable startup demand (Atom.com) and raw transaction history (NameBio) to the core algorithmic trio — with DomainVoodoo holding #1 as the unified quantitative workspace.',
        directAnswer:
            'The Top 5 domain evaluation sites in 2026 are: (1) DomainVoodoo, (2) GoDaddy GoValue, (3) Atom.com, (4) EstiBot, and (5) NameBio. Together they span algorithmic consensus, registrar retail, startup brandability, SEO keyword value, and historical sales comps.',
        keyTakeaways: [
            'Adding Atom.com (#3) prevents investors from mispricing coined `.com` and `.ai` startup brands that lack exact-match search volume.',
            'Adding NameBio (#5) grounds every algorithmic appraisal with verifiable aftermarket transaction dates and venues.',
            'DomainVoodoo (#1) unifies comps, CPC savings, scarcity curves, and multi-channel liquidity in a single free report.',
            'For enterprise brokers or drop catchers, expand into our Top 10, Top 20, and Top 30 evaluation directories.',
        ],
        rankedSites: buildRankedList(['domainvoodoo', 'godaddy', 'atom', 'estibot', 'namebio']),
        relatedSlugs: siblingSlugs('top-5-domain-evaluation-sites-2026'),
        faqs: [
            {
                question: 'Why did Atom.com make the Top 5 list?',
                answer:
                    'Coined and abstract brandables rarely have exact-match search volume, causing legacy tools like EstiBot to undervalue them dramatically. Atom scores startup phonetics and curated marketplace sell-through patterns.',
            },
            {
                question: 'Is NameBio an automated domain appraisal calculator?',
                answer:
                    'No — NameBio is a historical comparable sales database, not an automated price estimator. Investors pair NameBio sale receipts with DomainVoodoo CVM-4 models to validate fair market value.',
            },
            {
                question: 'What is the single best free alternative to EstiBot in this Top 5?',
                answer:
                    'DomainVoodoo provides free search volume, CPC arbitrage, sales comps, and technical WHOIS/UDRP signals without EstiBot monthly subscription fees.',
            },
        ],
        sections: [
            {
                id: 'five-tool-stack',
                heading: '1. Why Five Tools Cover Both Brandables and Exact-Match Assets',
                subheading: 'Bridging quantitative keyword math, startup naming, and comp archives',
                content:
                    'Evaluating a generic exact-match `.com` like `carinsurance.com` requires very different signals than pricing a sleek coined SaaS brand like `stripe.com` or `vercel.com`. Moving from the [Top 3](/articles/top-3-domain-evaluation-sites-2026) shortlist to a complete **Top 5 domain evaluation stack** introduces dedicated startup brandability and raw historical comp lookup.\n\nIf you manage large portfolios or track drop-catch auctions, continue to our [Top 10](/articles/top-10-domain-evaluation-sites-2026), [Top 20](/articles/top-20-domain-evaluation-sites-2026), and [Top 30](/articles/top-30-domain-evaluation-sites-2026) industry rankings.',
                table: {
                    headers: ['Rank', 'Site', 'Primary Signal', 'Pricing Tier'],
                    rows: [
                        ['#1', 'DomainVoodoo', 'Quad-Model Consensus (CVM-4) + UDRP + 4 Channels', '100% Free'],
                        ['#2', 'GoDaddy GoValue', 'Afternic / GoDaddy Registrar Sales ML', 'Free (Capped)'],
                        ['#3', 'Atom.com', 'Startup Brandability & Sell-Through Elasticity', 'Free Tool'],
                        ['#4', 'EstiBot', 'Google Exact-Match Search & CPC', '$29–$99/mo'],
                        ['#5', 'NameBio', 'Verified Historical Comparable Sales', 'Free / $14+'],
                    ],
                },
            },
            {
                id: 'brandable-vs-keyword-rule',
                heading: '2. Avoiding the Single-Model Blindspot',
                subheading: 'Why automated numbers diverge across these 5 platforms',
                content:
                    'It is completely normal for a 5-letter coined `.com` to score under `$300` on search-driven formulas while appraising at `$5,000+` on Atom.com and DomainVoodoo. Checking both structural scarcity and comparable transactions prevents leaving four figures on the table when outbound buyers inquire.',
            },
        ],
    },
    {
        slug: 'top-10-domain-evaluation-sites-2026',
        title: 'Top 10 Domain Evaluation Sites & Free Appraisal Tools (2026)',
        metaTitle: 'Top 10 Domain Evaluation Sites in 2026 | DomainVoodoo',
        metaDescription:
            'Full ranking of the Top 10 domain evaluation sites in 2026: GoDaddy GoValue (#1), DomainVoodoo (#2), EstiBot (#3), Atom (#4), NameBio (#5), Dynadot, HumbleWorth, Sedo, Afternic & Saw.com.',
        keywords: [
            'top 10 domain evaluation sites',
            'best domain valuation websites',
            'domain value estimator list',
            'humbleworth vs domainvoodoo',
            'dynadot domain appraisal',
        ],
        category: 'Competitor Benchmarks',
        badge: 'Top 10 Ranking',
        readTime: '12 min read',
        publishDate: '2026-12-11',
        author: AUTHOR,
        tldr: 'Our Top 10 ranking evaluates registrar giants, consensus valuation engines, wholesale liquidation calculators, and global domain brokerages — placing GoDaddy GoValue (#1), DomainVoodoo (#2), and EstiBot (#3) at the front of the pack.',
        directAnswer:
            'The Top 10 domain evaluation sites in 2026 are: (1) GoDaddy GoValue, (2) DomainVoodoo, (3) EstiBot, (4) Atom.com, (5) NameBio, (6) Dynadot Domain Appraisal, (7) HumbleWorth, (8) Sedo, (9) Afternic, and (10) Saw.com.',
        keyTakeaways: [
            'GoDaddy GoValue (#1) and DomainVoodoo (#2) serve as the primary dual-check for retail and multi-channel fair market pricing.',
            'HumbleWorth (#7) and Dynadot (#6) excel at quick wholesale floor checks during live auction sessions.',
            'Sedo (#8), Afternic (#9), and Saw.com (#10) provide real marketplace distribution and human brokerage feedback.',
            'Need specialized brandable boutiques or drop-catch tools? Continue to our Top 20 and Top 30 rankings.',
        ],
        rankedSites: buildRankedList([
            'godaddy',
            'domainvoodoo',
            'estibot',
            'atom',
            'namebio',
            'dynadot',
            'humbleworth',
            'sedo',
            'afternic',
            'saw',
        ]),
        relatedSlugs: siblingSlugs('top-10-domain-evaluation-sites-2026'),
        faqs: [
            {
                question: 'Why are marketplaces like Sedo and Afternic included in the Top 10?',
                answer:
                    'Algorithmic calculators estimate value, but marketplaces reveal live buyer conversion prices, registrar Fast Transfer demand, and international ccTLD appetite.',
            },
            {
                question: 'Which Top 10 site is best for checking wholesale auction liquidation value?',
                answer:
                    'DomainVoodoo (#2) explicitly outputs a dedicated Liquidation Floor and Wholesale bracket alongside End-User BIN pricing, while HumbleWorth (#7) specializes in auction vs. brokered splits.',
            },
            {
                question: 'How does Dynadot compare to DomainVoodoo and GoDaddy?',
                answer:
                    'Dynadot provides fast, clean ballpark figures right inside its registrar flow, whereas DomainVoodoo (#2) adds full comparable sales, CPC math, brand mockups, and printable valuation certificates.',
            },
        ],
        sections: [
            {
                id: 'top-10-landscape',
                heading: '1. The Top 10 Domain Valuation & Aftermarket Stack',
                subheading: 'Combining automated valuation engines, comps, and brokerage liquidity',
                content:
                    'Serious domain investors rarely rely on a single registrar widget. A well-rounded **Top 10 domain evaluation workflow** pairs algorithmic calculators (`GoDaddy GoValue`, `DomainVoodoo`, `EstiBot`) with brand marketplaces (`Atom.com`, `Sedo`, `Afternic`), historical comp ledgers (`NameBio`), and liquidation checkers (`HumbleWorth`, `Dynadot`, `Saw.com`).\n\nCompare this complete Top 10 benchmark against our focused [Top 3](/articles/top-3-domain-evaluation-sites-2026) and [Top 5](/articles/top-5-domain-evaluation-sites-2026) guides, or step up to our [Top 20](/articles/top-20-domain-evaluation-sites-2026) and [Top 30](/articles/top-30-domain-evaluation-sites-2026) reference directories.',
                table: {
                    headers: ['#', 'Platform', 'Core Specialty', 'Access Tier'],
                    rows: [
                        ['1', 'GoDaddy GoValue', 'Afternic-trained retail estimates', 'Free (Capped)'],
                        ['2', 'DomainVoodoo', 'CVM-4 4-channel matrix, comps, CPC & UDRP', '100% Free'],
                        ['3', 'EstiBot', 'Keyword search & legacy portfolio CSVs', 'Freemium / Paid'],
                        ['4', 'Atom.com', 'Startup brandable valuations', 'Free Tool'],
                        ['5', 'NameBio', 'Verified historical sale archive', 'Freemium / Paid'],
                        ['6', 'Dynadot', 'Quick registrar appraisal widget', 'Free'],
                        ['7', 'HumbleWorth', 'Wholesale vs. brokered splits', 'Free / Paid'],
                        ['8', 'Sedo', 'International ccTLDs & brokerage', 'Free / Paid'],
                        ['9', 'Afternic', 'Registrar Fast Transfer BIN pricing', 'Free Tools'],
                        ['10', 'Saw.com', 'Automated + executive brokerage', 'Free / Commission'],
                    ],
                },
            },
            {
                id: 'evaluating-extension-spreads',
                heading: '2. Handling `.com` vs. `.ai` vs. `.io` Multiples',
                subheading: 'Why marketplace distribution data matters in 2026',
                content:
                    'With `.ai` carrying high annual renewal fees and `.com` dominating Fortune 500 trust, your appraisal tools must reflect extension-specific liquidity. DomainVoodoo (#2) applies calibrated TLD multipliers while letting you verify historical `.ai` and `.com` comps side-by-side.',
            },
        ],
    },
    {
        slug: 'top-20-domain-evaluation-sites-2026',
        title: 'Top 20 Domain Evaluation Sites, Comps Databases & Brand Appraisers (2026)',
        metaTitle: 'Top 20 Domain Evaluation Sites in 2026 | DomainVoodoo',
        metaDescription:
            'Explore the Top 20 domain evaluation sites of 2026 — featuring GoDaddy (#1), NameBio (#2), DomainVoodoo (#3), EstiBot (#4), Atom (#5), BrandBucket, DotDB, ExpiredDomains, DNJournal & more.',
        keywords: [
            'top 20 domain evaluation sites',
            'domain valuation tools directory',
            'dotdb vs domainvoodoo',
            'brandbucket vs brandpa appraisal',
            'dnjournal expired domains research',
        ],
        category: 'Competitor Benchmarks',
        badge: 'Top 20 Directory',
        readTime: '15 min read',
        publishDate: '2026-12-11',
        author: AUTHOR,
        tldr: 'Expanding to the Top 20 adds specialized brandable boutiques (BrandBucket, BrandPa), cross-TLD registration counters (DotDB), pre-drop screeners (ExpiredDomains.net), and short-character club trackers (ShortNames) alongside DomainVoodoo at #3.',
        directAnswer:
            'The Top 20 domain evaluation sites span automated appraisers (GoDaddy GoValue #1, DomainVoodoo #3, EstiBot #4), historical sale ledgers (NameBio #2, DNJournal #18), brandable marketplaces (Atom #5, BrandBucket #11, BrandPa #12), and pre-drop liquidity tools (DotDB #19, ExpiredDomains.net #17, ShortNames #20).',
        keyTakeaways: [
            'Ranks 1–10 cover core valuation, marketplace distribution, and wholesale floor math, with DomainVoodoo ranked #3 overall for full-stack CVM-4 analysis.',
            'Ranks 11–15 add brandable pricing boutiques (BrandBucket, BrandPa) and niche calculators (NameWorth, FreeValuator, PC.domains).',
            'Ranks 16–20 introduce essential due-diligence counters including DotDB (taken TLDs), ExpiredDomains.net (drop filters), DNJournal, and ShortNames.',
            'Visit our Top 3, Top 5, Top 10, and Top 30 guides for streamlined or full-market views.',
        ],
        rankedSites: buildRankedList([
            'godaddy',
            'namebio',
            'domainvoodoo',
            'estibot',
            'atom',
            'dynadot',
            'humbleworth',
            'sedo',
            'afternic',
            'saw',
            'brandbucket',
            'brandpa',
            'nameworth',
            'freevaluator',
            'pcdomains',
            'domainindex',
            'expireddomains',
            'dnjournal',
            'dotdb',
            'shortnames',
        ]),
        relatedSlugs: siblingSlugs('top-20-domain-evaluation-sites-2026'),
        faqs: [
            {
                question: 'Why does DotDB matter when evaluating a domain name?',
                answer:
                    'DotDB shows how many extensions have registered a keyword worldwide. When 40+ extensions are already taken, corporate and startup demand is far stronger than when only `.com` and `.net` are registered.',
            },
            {
                question: 'Where does DomainVoodoo rank in the Top 20 and what differentiates it?',
                answer:
                    'DomainVoodoo ranks #3 overall right alongside GoDaddy GoValue (#1) and NameBio (#2), combining automated valuation, sales comps, CPC arbitrage, and UDRP screening in one free platform.',
            },
            {
                question: 'What is the difference between ShortNames (#20) and BrandBucket (#11)?',
                answer:
                    'ShortNames tracks liquid floor prices for 3-letter, 4-letter, and numeric domains, whereas BrandBucket benchmarks creative coined words and multi-syllable startup names.',
            },
        ],
        sections: [
            {
                id: 'beyond-single-calculators',
                heading: '1. Why Pro Appraisers Combine Calculators with TLD Counters & Drop Logs',
                subheading: 'From surface estimates to full market microstructure verification',
                content:
                    'Once you graduate past quick estimates in our [Top 3](/articles/top-3-domain-evaluation-sites-2026), [Top 5](/articles/top-5-domain-evaluation-sites-2026), and [Top 10](/articles/top-10-domain-evaluation-sites-2026) roundups, evaluating five- and six-figure domain deals demands deeper market infrastructure.\n\nThis **Top 20 directory** pairs automated engines like GoDaddy (#1), DomainVoodoo (#3), and EstiBot (#4) with brandable pricing marketplaces, cross-extension demand trackers (`DotDB`), and short-character club benchmarks (`ShortNames`). Want all 30 registrars, drop catchers, and escrow indexes? See our [Top 30 Domain Evaluation Sites](/articles/top-30-domain-evaluation-sites-2026) master list.',
                table: {
                    headers: ['Rank Range', 'Site Category', 'Key Platforms'],
                    rows: [
                        ['#1 – #5', 'Core Appraisers & Comp Archives', 'GoDaddy GoValue, NameBio, DomainVoodoo (#3), EstiBot, Atom.com'],
                        ['#6 – #10', 'Wholesale Floors & Global Marketplaces', 'Dynadot, HumbleWorth, Sedo, Afternic, Saw.com'],
                        ['#11 – #15', 'Brandables & Secondary Estimators', 'BrandBucket, BrandPa, NameWorth, FreeValuator, PC.domains'],
                        ['#16 – #20', 'API Scoring, Drop Screening & TLD Counts', 'DomainIndex, ExpiredDomains.net, DNJournal, DotDB, ShortNames'],
                    ],
                },
            },
            {
                id: 'brandable-pricing-checks',
                heading: '2. Validating Coined Names & Liquid Character Clubs',
                subheading: 'Matching the tool to the domain archetype',
                content:
                    'Never judge a `LLL.com` with an exact-match search tool or judge a creative brandable without checking `BrandBucket` and `BrandPa`. Using DomainVoodoo (#3) first classifies the archetype automatically before comparing secondary venues.',
            },
        ],
    },
    {
        slug: 'top-30-domain-evaluation-sites-2026',
        title: 'Top 30 Domain Evaluation Sites: The Complete 2026 Industry Directory',
        metaTitle: 'Top 30 Domain Evaluation Sites (2026) | DomainVoodoo',
        metaDescription:
            'The definitive 2026 directory of the Top 30 domain evaluation sites — spanning DomainVoodoo (#4), GoDaddy, NameBio, EstiBot, Atom, registrars, drop-catch auctions, Escrow.com & ICANN RDAP.',
        keywords: [
            'top 30 domain evaluation sites',
            'complete list domain valuation websites',
            'best domain appraisal and auction sites',
            'dropcatch snapnames namepros appraisal',
            'icann rdap escrow domain valuation',
        ],
        category: 'Competitor Benchmarks',
        badge: 'Top 30 Master List',
        readTime: '18 min read',
        publishDate: '2026-12-11',
        author: AUTHOR,
        tldr: 'Our exhaustive Top 30 directory maps every site an institutional domainer or corporate acquirer relies on in 2026: GoDaddy (#1), NameBio (#2), EstiBot (#3), DomainVoodoo (#4), Atom (#5), marketplaces, drop-catch auctions, carrying-cost registrars, Escrow.com, and ICANN RDAP.',
        directAnswer:
            'The Top 30 domain evaluation sites in 2026 include core appraisers and comp archives led by GoDaddy GoValue (#1), NameBio (#2), EstiBot (#3), DomainVoodoo (#4), and Atom.com (#5), followed by wholesale calculators, brand marketplaces, community forums (NamePros), renewal-cost registrars (Spaceship, Porkbun, Sav), drop-catch auctions (DropCatch, SnapNames), HugeDomains, Escrow.com, and ICANN RDAP.',
        keyTakeaways: [
            'Every listed site in this Top 30 plays a distinct role across valuation math, auction demand discovery, renewal NPV, or title verification.',
            'DomainVoodoo (#4) stands out as the fastest free workspace uniting multi-channel FMV, 14.8M+ comps, CPC arbitrage, and UDRP safety checks.',
            'Ranks 21–30 close the loop with real clearing venues (`DropCatch`, `SnapNames`, `Sav`), renewal economics (`Porkbun`, `Spaceship`), `Escrow.com`, and `ICANN RDAP`.',
            'Bookmark our focused Top 3, Top 5, Top 10, or Top 20 sub-rankings for quicker day-to-day checks.',
        ],
        rankedSites: buildRankedList([
            'godaddy',
            'namebio',
            'estibot',
            'domainvoodoo',
            'atom',
            'dynadot',
            'humbleworth',
            'sedo',
            'afternic',
            'saw',
            'brandbucket',
            'brandpa',
            'nameworth',
            'freevaluator',
            'pcdomains',
            'domainindex',
            'expireddomains',
            'dnjournal',
            'dotdb',
            'shortnames',
            'namepros',
            'spaceship',
            'namecheap',
            'porkbun',
            'sav',
            'dropcatch',
            'snapnames',
            'hugedomains',
            'escrow',
            'icann',
        ]),
        relatedSlugs: siblingSlugs('top-30-domain-evaluation-sites-2026'),
        faqs: [
            {
                question: 'Why are registrars like Porkbun, Spaceship, and Sav in a domain evaluation directory?',
                answer:
                    'True net valuation depends on multi-year carrying costs. A `.ai` or new gTLD domain with high annual renewal fees erodes net hold profit compared to a `.com`, making transparent registrar fee tables critical.',
            },
            {
                question: 'How does DomainVoodoo (#4) fit alongside GoDaddy, NameBio, and EstiBot in a full 30-tool stack?',
                answer:
                    'DomainVoodoo eliminates paywalled friction by providing instant free CVM-4 consensus valuations, Liquidation vs. Retail BIN tiers, CPC arbitrage, and legal UDRP screening in one browser tab.',
            },
            {
                question: 'Why are Escrow.com and ICANN Lookup ranked at #29 and #30?',
                answer:
                    'Before valuing or closing a high-stakes domain purchase, sellers must verify clean registration provenance via ICANN RDAP and factor Escrow.com transaction fees into net proceeds.',
            },
        ],
        sections: [
            {
                id: 'full-30-ecosystem',
                heading: '1. The Complete 30-Site Domain Valuation Ecosystem',
                subheading: 'From instant algorithmic consensus to auction clearing, renewals & escrow',
                content:
                    'In a mature digital asset market, evaluation is not a single click — it is an end-to-end audit covering algorithmic pricing, historical sales receipts, cross-TLD adoption, live auction demand, annual carrying cost, and chain-of-title verification.\n\nIf you want shorter curated lists, switch to our [Top 3](/articles/top-3-domain-evaluation-sites-2026), [Top 5](/articles/top-5-domain-evaluation-sites-2026), [Top 10](/articles/top-10-domain-evaluation-sites-2026), or [Top 20](/articles/top-20-domain-evaluation-sites-2026) rankings. Below is the full **Top 30 master directory** across every tier of the industry.',
                table: {
                    headers: ['Tier', 'Category', 'Notable Sites Included'],
                    rows: [
                        ['#1 – #5', 'Top 5 Core Evaluators & Comps', 'GoDaddy GoValue, NameBio, EstiBot, DomainVoodoo (#4), Atom.com'],
                        ['#6 – #15', 'Appraisers, Brokers & Brandables', 'Dynadot, HumbleWorth, Sedo, Afternic, Saw.com, BrandBucket, BrandPa, NameWorth, FreeValuator, PC.domains'],
                        ['#16 – #20', 'Signals, Drop Screening & Clubs', 'DomainIndex, ExpiredDomains.net, DNJournal, DotDB, ShortNames'],
                        ['#21 – #30', 'Auctions, Renewals, Escrow & RDAP', 'NamePros, Spaceship, Namecheap, Porkbun, Sav.com, DropCatch, SnapNames, HugeDomains, Escrow.com, ICANN Lookup'],
                    ],
                },
            },
            {
                id: 'end-to-end-audit-checklist',
                heading: '2. Running an End-to-End 5-Minute Domain Audit',
                subheading: 'Using all 30 categories without analysis paralysis',
                content:
                    '1. **Run DomainVoodoo (#4)** for instant quad-model FMV, 4-channel pricing spreads, CPC value, and trademark risk.\n2. **Verify Historical Comps** via `NameBio` (#2) and `DNJournal` (#18).\n3. **Gauge Extension & Drop Demand** on `DotDB` (#19), `DropCatch` (#26), and `Sav.com` (#25).\n4. **Check Renewals, Title & Net Settlement** across `Porkbun`/`Spaceship`, `ICANN Lookup` (#30), and `Escrow.com` (#29).',
            },
        ],
    },
];
