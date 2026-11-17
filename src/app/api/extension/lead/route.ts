import { NextRequest } from 'next/server';
import { emailSchema } from '@/lib/validation';
import { isValidDomain, normalizeDomain } from '@/lib/domain';
import { recordCapturedLead } from '@/lib/leads-store';
import { checkAndConsumeRateLimit, getClientIp } from '@/lib/rate-limit';
import { corsOptionsResponse, withCorsJson } from '@/lib/cors';
import { sendEmail, extensionAppraisalReportHtml, newsletterWelcomeHtml } from '@/lib/mailer';

export async function OPTIONS() {
    return corsOptionsResponse();
}

function finiteOrNull(val: unknown): number | null {
    return typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : null;
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null);
        const parsed = emailSchema.safeParse(body?.email);
        if (!parsed.success) {
            return withCorsJson({ error: 'Enter a valid email address' }, 400);
        }

        const ip = getClientIp(req.headers);
        const { allowed } = await checkAndConsumeRateLimit(ip, 60, 'extension-lead');
        if (!allowed) {
            return withCorsJson({ error: 'Rate limit reached. Please try again tomorrow.' }, 429);
        }

        const email = parsed.data;
        const rawDomain = typeof body?.domain === 'string' ? body.domain.trim() : '';
        const normalized = rawDomain ? normalizeDomain(rawDomain) : '';
        const cleanDomain = normalized && isValidDomain(normalized) ? normalized : null;

        const valuationMidUsd = finiteOrNull(body?.valuationMidUsd);
        const lowUsd = finiteOrNull(body?.lowUsd);
        const highUsd = finiteOrNull(body?.highUsd);
        const floorUsd = finiteOrNull(body?.floorUsd);
        const binUsd = finiteOrNull(body?.binUsd);
        const leaseMonthlyUsd = finiteOrNull(body?.leaseMonthlyUsd);
        const udrpRating = typeof body?.udrpRating === 'string' ? body.udrpRating.slice(0, 64) : null;
        const source =
            body?.source === 'extension-lookup'
                ? 'extension-lookup'
                : body?.source === 'newsletter'
                ? 'newsletter'
                : 'chrome-extension';
        const sendReport = body?.sendReport !== false;

        const { lead, isNew, unsubscribeToken } = await recordCapturedLead({
            email,
            source,
            domain: cleanDomain,
            valuationMidUsd,
        });

        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || req.nextUrl.origin;
        const unsubscribeUrl = `${baseUrl}/unsubscribe?token=${unsubscribeToken}`;

        if (sendReport || isNew) {
            try {
                if (cleanDomain && valuationMidUsd !== null) {
                    const reportUrl = `${baseUrl}/valuation/${encodeURIComponent(cleanDomain)}`;
                    const html = extensionAppraisalReportHtml({
                        domain: cleanDomain,
                        midUsd: valuationMidUsd,
                        lowUsd,
                        highUsd,
                        liquidationFloor: floorUsd,
                        recommendedBin: binUsd,
                        leaseMonthly: leaseMonthlyUsd,
                        udrpRating,
                        reportUrl,
                        unsubscribeUrl,
                    });
                    await sendEmail(
                        email,
                        `DomainVoodoo Appraisal Report: ${cleanDomain} ($${valuationMidUsd.toLocaleString()})`,
                        html,
                        reportUrl,
                        'newsletter_welcome',
                    );
                } else {
                    await sendEmail(
                        email,
                        'Welcome to DomainVoodoo Chrome Extension & Market Intelligence',
                        newsletterWelcomeHtml(unsubscribeUrl),
                        unsubscribeUrl,
                        'newsletter_welcome',
                    );
                }
            } catch (mailErr) {
                console.warn('Extension lead welcome/report email error:', mailErr);
            }
        }

        return withCorsJson({
            ok: true,
            email: lead.email,
            isNew,
            lookupCount: lead.lookupCount,
        });
    } catch (err) {
        console.error('Extension lead capture error:', err);
        return withCorsJson({ error: 'Unable to process request right now.' }, 500);
    }
}
