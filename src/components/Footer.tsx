import Link from 'next/link';
import NewsletterSignup from './NewsletterSignup';
import AdSlot from './AdSlot';
import AltHuntBadge from './AltHuntBadge';
import ListMySaaSBadge from './ListMySaaSBadge';
import SmolLaunchBadge from './SmolLaunchBadge';
import SaaSGrowBadge from './SaaSGrowBadge';
import DodoDirectoryBadge from './DodoDirectoryBadge';
import TheMicroSaaSDirBadge from './TheMicroSaaSDirBadge';
import RooznaBadge from './RooznaBadge';
import CurlShipBadge from './CurlShipBadge';
import TheDevToolsDirBadge from './TheDevToolsDirBadge';
import TrustTrafficBadge from './TrustTrafficBadge';

const MARKETPLACES = [
    { name: 'Sedo', href: 'https://sedo.com/?language=us&campaignId=336760', blurb: 'Largest international domain marketplace' },
    { name: 'Afternic', href: 'https://afternic.com', blurb: "GoDaddy's premium global distribution network" },
    { name: 'Dan.com', href: 'https://dan.com', blurb: 'Zero-hassle escrow & lease-to-own checkout' },
];

export default function Footer() {
    return (
        <footer className="border-t border-slate-800/80 bg-slate-950 mt-24">
            {/* Ad Box #4 Sitewide Banner */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
                <AdSlot slotId={4} variant="banner" className="my-0" />
            </div>

            {/* Newsletter Banner */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
                <div className="card flex flex-col gap-5 p-6 sm:p-8 sm:flex-row sm:items-center sm:justify-between border-brand-500/20 bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs bg-brand-500/20 text-brand-300 font-mono font-bold px-2 py-0.5 rounded border border-brand-500/30">
                                DOMAINVOODOO DISPATCH
                            </span>
                        </div>
                        <h3 className="font-bold text-lg text-white">Private Domain Intelligence</h3>
                        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                            High-value sales alerts, expiring drop picks, and valuation model updates — zero spam.
                        </p>
                    </div>
                    <NewsletterSignup />
                </div>
            </div>

            {/* Links Grid */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid gap-8 sm:grid-cols-2 md:grid-cols-4 text-xs">
                {/* Brand Column */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2 font-black text-lg text-white">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-indigo-600 text-white font-mono text-xs shadow-md shadow-brand-500/30">
                            DV
                        </span>
                        Domain<span className="text-brand-400">Voodoo</span>
                    </div>
                    <p className="text-slate-400 leading-relaxed">
                        Deterministic domain valuation terminal. Transparent multi-tier models, real reported sales comps, and automated due diligence.
                    </p>
                    {/* Direct Contact Phone */}
                    <div className="pt-1">
                        <div className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">Direct Phone Support</div>
                        <a href="tel:903-690-5969" className="text-sm font-mono font-bold text-brand-300 hover:text-white transition-colors flex items-center gap-1.5 mt-0.5">
                            <span>📞</span>
                            <span>903-690-5969</span>
                        </a>
                    </div>
                    {/* Live System Status Indicator */}
                    <div className="flex items-center gap-2 pt-2 text-[11px] font-mono text-emerald-400">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span>All 6 Valuation Models Operational</span>
                    </div>
                </div>

                {/* Product Column */}
                <div>
                    <h4 className="mb-3 font-bold uppercase tracking-wider text-slate-300">Terminal Tools</h4>
                    <ul className="space-y-2 text-slate-400">
                        <li><Link href="/" className="hover:text-brand-400 transition-colors">Instant Domain Valuation</Link></li>
                        <li><Link href="/comps" className="hover:text-brand-400 transition-colors text-cyan-300 font-semibold">📊 Domain Sales Comps Database</Link></li>
                        <li><Link href="/records" className="hover:text-brand-400 transition-colors text-yellow-300 font-semibold">🏆 Top 100 Domain Sales in History</Link></li>
                        <li><Link href="/clubs" className="hover:text-brand-400 transition-colors text-amber-300 font-semibold">🏛️ Character Clubs (LL.com, LLL.com)</Link></li>
                        <li><Link href="/tld" className="hover:text-brand-400 transition-colors text-cyan-300">🌐 TLD Valuation Guides (.ai, .com, .io)</Link></li>
                        <li><Link href="/compare" className="hover:text-brand-400 transition-colors">Head-to-Head Comparer</Link></li>
                        <li><Link href="/bulk" className="hover:text-brand-400 transition-colors">Bulk Portfolio &amp; ASC 350 Auditor</Link></li>
                        <li><Link href="/drops" className="hover:text-brand-400 transition-colors">Expiring Drop Radar</Link></li>
                        <li><Link href="/extension" className="hover:text-brand-400 transition-colors">Chrome &amp; Edge Extension</Link></li>
                        <li><Link href="/deal-room" className="hover:text-brand-400 transition-colors text-emerald-300 font-semibold">🤝 Domain Deal Room &amp; Fees</Link></li>
                        <li><Link href="/api-docs" className="hover:text-brand-400 transition-colors">Developer REST API v1</Link></li>
                        <li><Link href="/dashboard" rel="nofollow" className="hover:text-brand-400 transition-colors">Portfolio Watchlist &amp; Alerts</Link></li>
                    </ul>
                </div>

                {/* Secondary Market Channels */}
                <div>
                    <h4 className="mb-3 font-bold uppercase tracking-wider text-slate-300">Marketplace Liquidity</h4>
                    <ul className="space-y-2 text-slate-400">
                        {MARKETPLACES.map((m) => (
                            <li key={m.name}>
                                <a href={m.href} target="_blank" rel="noopener noreferrer sponsored" className="hover:text-brand-400 transition-colors flex items-center justify-between group">
                                    <span>List on {m.name}</span>
                                    <span className="text-slate-600 group-hover:text-brand-400 transition-colors">→</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-3 text-[10px] text-slate-500 leading-normal">
                        Affiliate partners — DomainVoodoo may earn referral consideration at no cost to buyers or sellers.
                    </p>
                </div>

                {/* Methodology & Legal */}
                <div>
                    <h4 className="mb-3 font-bold uppercase tracking-wider text-slate-300">Documentation</h4>
                    <ul className="space-y-2 text-slate-400">
                        <li><Link href="/articles" className="hover:text-brand-400 transition-colors text-amber-300 font-semibold">📚 Research Articles &amp; Whitepapers</Link></li>
                        <li><Link href="/articles/top-10-domain-evaluation-sites-2026" className="hover:text-brand-400 transition-colors text-sky-300 font-semibold">🏆 Top 10 Domain Evaluation Sites (2026)</Link></li>
                        <li><Link href="/articles/top-30-domain-evaluation-sites-2026" className="hover:text-brand-400 transition-colors">Top 30 Domain Valuation Directory</Link></li>
                        <li><Link href="/articles/domain-negotiation-broker-escrow-playbook" className="hover:text-brand-400 transition-colors text-emerald-300">🤝 Domain Negotiation &amp; Escrow Playbook</Link></li>
                        <li><Link href="/aeo" className="hover:text-brand-400 transition-colors text-purple-300 font-semibold">🤖 AEO &amp; Direct Answers Portal</Link></li>
                        <li><Link href="/glossary" className="hover:text-brand-400 transition-colors text-teal-300 font-semibold">📖 Econometric Glossary &amp; Ontology</Link></li>
                        <li><Link href="/draftline" className="hover:text-brand-400 transition-colors text-amber-400 font-semibold">🏢 Draftline.com Enterprise Audit</Link></li>
                        <li><Link href="/domain-worth-calculator" className="hover:text-brand-400 transition-colors text-cyan-300 font-semibold">How Much Is My Domain Worth? (Guide)</Link></li>
                        <li><Link href="/how-it-works" className="hover:text-brand-400 transition-colors">Pricing Algorithm &amp; Comps</Link></li>
                        <li><Link href="/pricing" className="hover:text-brand-400 transition-colors">Account Tiers &amp; Quotas</Link></li>
                        <li><Link href="/suggest" className="hover:text-brand-400 transition-colors">Brandable Name Generator</Link></li>
                        <li><Link href="/extension/support" className="hover:text-brand-400 transition-colors text-emerald-400 font-semibold">🛠️ Chrome Extension Support</Link></li>
                        <li><Link href="/support" className="hover:text-brand-400 transition-colors text-cyan-300 font-semibold">💬 Help &amp; Support Center</Link></li>
                        <li><Link href="/terms" className="hover:text-brand-400 transition-colors">⚖️ Terms of Service</Link></li>
                        <li><Link href="/advertise" className="hover:text-amber-300 transition-colors text-amber-400 font-semibold flex items-center gap-1"><span>★ Advertise on DomainVoodoo</span></Link></li>
                    </ul>
                </div>
            </div>

            {/* Bottom Copyright Bar */}
            <div className="border-t border-slate-900 py-6 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-center gap-4">
                <div className="flex flex-wrap items-center justify-center gap-3">
                    <AltHuntBadge />
                    <ListMySaaSBadge />
                    <SmolLaunchBadge />
                    <SaaSGrowBadge />
                    <DodoDirectoryBadge />
                    <TheMicroSaaSDirBadge />
                    <RooznaBadge />
                    <CurlShipBadge />
                    <TheDevToolsDirBadge />
                    <TrustTrafficBadge />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                <span>© {new Date().getFullYear()} DomainVoodoo Inc. Algorithmic estimates for informational decision intelligence, not guaranteed appraisal warrants.</span>
                <span className="text-slate-700">•</span>
                <a href="tel:903-690-5969" className="text-brand-400 hover:text-brand-300 font-mono font-medium transition-colors flex items-center gap-1">
                    <span>📞</span>
                    <span>903-690-5969</span>
                </a>
                <span className="text-slate-700">•</span>
                <Link href="/support" className="text-slate-400 hover:text-white transition-colors">
                    Support
                </Link>
                <span className="text-slate-700">•</span>
                <Link href="/terms" className="text-slate-400 hover:text-white transition-colors">
                    Terms of Service
                </Link>
                <span className="text-slate-700">•</span>
                <Link href="/admin" rel="nofollow" className="text-slate-400 hover:text-orange-300 font-mono transition-colors">
                    Admin Terminal
                </Link>
                </div>
            </div>
        </footer>
    );
}
