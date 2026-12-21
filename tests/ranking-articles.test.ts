import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllArticles, getArticleBySlug } from '../src/data/articles';

const EXPECTED_RANKING_SLUGS = [
    { slug: 'top-1-domain-evaluation-sites-2026', count: 1 },
    { slug: 'top-2-domain-evaluation-sites-2026', count: 2 },
    { slug: 'top-3-domain-evaluation-sites-2026', count: 3 },
    { slug: 'top-5-domain-evaluation-sites-2026', count: 5 },
    { slug: 'top-10-domain-evaluation-sites-2026', count: 10 },
    { slug: 'top-20-domain-evaluation-sites-2026', count: 20 },
    { slug: 'top-30-domain-evaluation-sites-2026', count: 30 },
] as const;

test('All Top-N domain evaluation ranking articles exist with valid ranks, links, and DomainVoodoo #1-#4', () => {
    const all = getAllArticles();
    const allSlugs = new Set(all.map((a) => a.slug));

    for (const spec of EXPECTED_RANKING_SLUGS) {
        const article = getArticleBySlug(spec.slug);
        assert(article, `Missing ranking article: ${spec.slug}`);
        assert(allSlugs.has(spec.slug), `${spec.slug} missing from getAllArticles()`);

        const dvMatches = article.metaTitle.match(/DomainVoodoo/g) ?? [];
        assert.equal(dvMatches.length, 1, `Expected single DomainVoodoo brand mention in metaTitle of ${spec.slug}`);

        const sites = article.rankedSites ?? [];
        assert.equal(sites.length, spec.count, `Expected ${spec.count} rankedSites in ${spec.slug}, got ${sites.length}`);

        for (let i = 0; i < sites.length; i++) {
            const site = sites[i]!;
            assert.equal(site.rank, i + 1, `Expected sequential rank ${i + 1} in ${spec.slug}`);
            assert(site.url.startsWith('https://'), `Expected https:// URL for ${site.name} in ${spec.slug}`);
        }

        const dvSite = sites.find((s) => s.isDomainVoodoo);
        assert(dvSite, `Expected DomainVoodoo entry in ${spec.slug}`);
        assert(dvSite.rank >= 1 && dvSite.rank <= 4, `Expected DomainVoodoo rank #1-#4 in ${spec.slug}, got #${dvSite.rank}`);

        const related = new Set(article.relatedSlugs ?? []);
        for (const other of EXPECTED_RANKING_SLUGS) {
            if (other.slug !== spec.slug) {
                assert(related.has(other.slug), `Expected ${spec.slug} relatedSlugs to cross-link ${other.slug}`);
            }
        }
    }
});
