import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAccess } from '@/lib/admin-auth';
import { getCapturedLeads } from '@/lib/leads-store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const isAuthed = await verifyAdminAccess(req);
    if (!isAuthed) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const leads = await getCapturedLeads();
        const { searchParams } = new URL(req.url);
        const format = searchParams.get('format');

        if (format === 'csv') {
            const header = 'id,email,source,last_domain,last_valuation_usd,lookup_count,status,created_at,updated_at\n';
            const rows = leads
                .map(
                    (l) =>
                        `${l.id},"${l.email.replace(/"/g, '""')}","${l.source}","${(l.lastDomain || '').replace(/"/g, '""')}",${
                            l.lastValuationUsd ?? ''
                        },${l.lookupCount},${l.status},${l.createdAt},${l.updatedAt}`,
                )
                .join('\n');

            return new NextResponse(header + rows, {
                headers: {
                    'Content-Type': 'text/csv; charset=utf-8',
                    'Content-Disposition': 'attachment; filename="domainvoodoo_captured_leads.csv"',
                },
            });
        }

        const extensionLeads = leads.filter((l) => l.source.includes('extension')).length;
        const newsletterLeads = leads.filter((l) => l.source === 'newsletter').length;
        const active = leads.filter((l) => l.status === 'active').length;

        return NextResponse.json({
            leads,
            stats: {
                total: leads.length,
                extensionLeads,
                newsletterLeads,
                active,
            },
        });
    } catch (err) {
        return NextResponse.json(
            { error: err instanceof Error ? err.message : 'Failed to fetch captured leads' },
            { status: 500 },
        );
    }
}
