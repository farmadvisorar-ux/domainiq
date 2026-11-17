import { NextRequest } from 'next/server';
import { performValuation } from '@/lib/valuation-request';
import { corsOptionsResponse, withCorsJson } from '@/lib/cors';

export async function OPTIONS() {
    return corsOptionsResponse();
}

async function handle(domainInput: string | null) {
    if (!domainInput) {
        return withCorsJson({ error: 'Missing "domain" parameter' }, 400);
    }

    try {
        const { result, remainingFree, error, status } = await performValuation(domainInput);
        if (error) {
            return withCorsJson({ error }, status ?? 400);
        }
        return withCorsJson({ result, remainingFree });
    } catch (err) {
        return withCorsJson(
            { error: err instanceof Error ? err.message : 'Evaluation failed' },
            500,
        );
    }
}

export async function GET(req: NextRequest) {
    return handle(req.nextUrl.searchParams.get('domain'));
}

export async function POST(req: NextRequest) {
    const body = await req.json().catch(() => ({}));
    return handle(body.domain ?? null);
}
