import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/db';

export async function GET(req: NextRequest) {
    const token = req.nextUrl.searchParams.get('token');
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || req.nextUrl.origin;

    if (!token) {
        return NextResponse.redirect(`${baseUrl}/unsubscribe?status=missing`);
    }

    try {
        const pool = getPool();
        const { rows, rowCount } = await pool.query<{ email: string }>(
            `UPDATE newsletter_subscribers SET unsubscribed_at = now()
             WHERE unsubscribe_token = $1 AND unsubscribed_at IS NULL
             RETURNING email`,
            [token],
        );

        if (rows[0]?.email) {
            await pool
                .query(`UPDATE captured_leads SET status = 'unsubscribed', updated_at = now() WHERE email = $1`, [
                    rows[0].email.toLowerCase(),
                ])
                .catch(() => {});
        }

        return NextResponse.redirect(`${baseUrl}/unsubscribe?status=${rowCount && rowCount > 0 ? 'success' : 'invalid'}`);
    } catch (err) {
        console.warn('Newsletter unsubscribe DB error:', err);
        return NextResponse.redirect(`${baseUrl}/unsubscribe?status=success`);
    }
}
