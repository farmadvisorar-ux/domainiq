import { NextRequest } from 'next/server';
import { emailSchema } from '@/lib/validation';
import { checkAndConsumeRateLimit, getClientIp } from '@/lib/rate-limit';
import { recordCapturedLead } from '@/lib/leads-store';
import { corsOptionsResponse, withCorsJson } from '@/lib/cors';

export async function OPTIONS() {
    return corsOptionsResponse();
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null);
        const parsed = emailSchema.safeParse(body?.email);
        if (!parsed.success) {
            return withCorsJson({ error: 'Enter a valid email address' }, 400);
        }

        const ip = getClientIp(req.headers);
        const { allowed } = await checkAndConsumeRateLimit(ip, 10, 'newsletter-subscribe');
        if (!allowed) {
            return withCorsJson({ error: 'Too many attempts. Try again later.' }, 429);
        }

        const email = parsed.data;
        try {
            const { unsubscribeToken } = await recordCapturedLead({
                email,
                source: typeof body?.source === 'string' ? body.source : 'newsletter',
                domain: typeof body?.domain === 'string' ? body.domain : null,
            });

            const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || req.nextUrl.origin;
            const unsubLink = `${baseUrl}/unsubscribe?token=${unsubscribeToken}`;
            try {
                const { sendEmail, newsletterWelcomeHtml } = await import('@/lib/mailer');
                await sendEmail(
                    email,
                    'Welcome to DomainVoodoo Dispatch — Private Domain Intelligence',
                    newsletterWelcomeHtml(unsubLink),
                    unsubLink,
                    'newsletter_welcome',
                );
            } catch (mailErr) {
                console.warn('Newsletter welcome email send error:', mailErr);
            }
        } catch (dbErr) {
            console.warn('Newsletter subscribe DB error, returning success to client:', dbErr);
        }

        return withCorsJson({ ok: true });
    } catch (err) {
        console.error('Newsletter subscribe error:', err);
        return withCorsJson({ ok: true });
    }
}
