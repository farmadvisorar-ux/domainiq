import { NextRequest } from 'next/server';
import { evaluateDomain, recordValuation } from '@/lib/valuation/engine';
import { isValidDomain } from '@/lib/domain';
import { getSession } from '@/lib/auth';
import { checkAndConsumeRateLimit, getClientIp } from '@/lib/rate-limit';
import { corsOptionsResponse, withCorsJson } from '@/lib/cors';

export async function OPTIONS() {
    return corsOptionsResponse();
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const domains: unknown = body.domains;
        if (!Array.isArray(domains) || domains.length === 0) {
            return withCorsJson({ error: 'Provide a non-empty "domains" array' }, 400);
        }

        let session = null;
        try {
            session = await getSession();
        } catch {
            session = null;
        }

        const maxBatch = session ? 200 : 10;

        if (!session) {
            const ip = getClientIp(req.headers);
            const { allowed } = await checkAndConsumeRateLimit(ip, 5, 'bulk');
            if (!allowed) {
                return withCorsJson(
                    { error: 'Free anonymous bulk-check limit reached for today. Sign up (free) for larger batches.' },
                    429,
                );
            }
        }

        const list = (domains as unknown[])
            .filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
            .slice(0, maxBatch);

        const results = await Promise.all(
            list.map(async (raw) => {
                if (!isValidDomain(raw)) {
                    return { domain: raw, error: 'Invalid domain' };
                }
                try {
                    const result = await evaluateDomain(raw, { lookupAge: false, checkTrademark: false, lookupArchive: false });
                    recordValuation(result).catch(() => {});
                    return { domain: result.domain, result };
                } catch (err) {
                    return { domain: raw, error: err instanceof Error ? err.message : 'Valuation failed' };
                }
            }),
        );

        return withCorsJson({ results, maxBatch, truncated: (domains as unknown[]).length > maxBatch });
    } catch (err) {
        console.error('Bulk API error:', err);
        return withCorsJson({ error: err instanceof Error ? err.message : 'Bulk evaluation failed' }, 500);
    }
}
