import crypto from 'node:crypto';
import { getPool } from './db';

export type LeadSource = 'chrome-extension' | 'newsletter' | 'extension-lookup';

export interface CapturedLead {
    id: number;
    email: string;
    source: LeadSource | string;
    lastDomain: string | null;
    lastValuationUsd: number | null;
    lookupCount: number;
    status: 'active' | 'unsubscribed';
    createdAt: string;
    updatedAt: string;
}

export interface RecordLeadInput {
    email: string;
    source?: LeadSource | string;
    domain?: string | null;
    valuationMidUsd?: number | null;
}

declare global {
    // eslint-disable-next-line no-var
    var __domainvoodooCapturedLeads: CapturedLead[] | undefined;
}

function getMemoryLeads(): CapturedLead[] {
    if (!globalThis.__domainvoodooCapturedLeads) {
        globalThis.__domainvoodooCapturedLeads = [];
    }
    return globalThis.__domainvoodooCapturedLeads;
}

async function ensureLeadsSchema(): Promise<void> {
    if (!process.env.DATABASE_URL) return;
    const pool = getPool();
    await pool.query(`
        CREATE TABLE IF NOT EXISTS captured_leads (
            id SERIAL PRIMARY KEY,
            email TEXT NOT NULL UNIQUE,
            source TEXT NOT NULL DEFAULT 'chrome-extension',
            last_domain TEXT,
            last_valuation_usd DOUBLE PRECISION,
            lookup_count INTEGER NOT NULL DEFAULT 1,
            status TEXT NOT NULL DEFAULT 'active',
            created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
    `);
}

/**
 * Records a captured email lead in PostgreSQL (captured_leads + newsletter_subscribers)
 * and keeps an in-memory mirror so Admin sees new leads even without DB persistence.
 */
export async function recordCapturedLead(input: RecordLeadInput): Promise<{
    lead: CapturedLead;
    isNew: boolean;
    unsubscribeToken: string;
}> {
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanSource = (input.source || 'chrome-extension').trim();
    const cleanDomain = input.domain ? input.domain.trim().toLowerCase() : null;
    const cleanVal =
        typeof input.valuationMidUsd === 'number' && Number.isFinite(input.valuationMidUsd)
            ? Math.round(input.valuationMidUsd)
            : null;
    const unsubscribeToken = crypto.randomBytes(24).toString('hex');
    const nowIso = new Date().toISOString();

    const memory = getMemoryLeads();
    const existingMemIndex = memory.findIndex((l) => l.email === cleanEmail);
    let isNew = existingMemIndex === -1;

    let memLead: CapturedLead;
    if (existingMemIndex !== -1) {
        const prev = memory[existingMemIndex]!;
        memLead = {
            ...prev,
            source: cleanSource === 'extension-lookup' ? prev.source : cleanSource,
            lastDomain: cleanDomain ?? prev.lastDomain,
            lastValuationUsd: cleanVal ?? prev.lastValuationUsd,
            lookupCount: prev.lookupCount + 1,
            status: 'active',
            updatedAt: nowIso,
        };
        memory[existingMemIndex] = memLead;
    } else {
        memLead = {
            id: memory.length + 1,
            email: cleanEmail,
            source: cleanSource === 'extension-lookup' ? 'chrome-extension' : cleanSource,
            lastDomain: cleanDomain,
            lastValuationUsd: cleanVal,
            lookupCount: 1,
            status: 'active',
            createdAt: nowIso,
            updatedAt: nowIso,
        };
        memory.unshift(memLead);
    }

    if (process.env.DATABASE_URL) {
        try {
            await ensureLeadsSchema();
            const pool = getPool();

            const existingDb = await pool.query<{ id: number }>(
                'SELECT id FROM captured_leads WHERE email = $1 LIMIT 1',
                [cleanEmail],
            );
            isNew = existingDb.rows.length === 0;

            const normalizedSource = cleanSource === 'extension-lookup' ? 'chrome-extension' : cleanSource;

            const { rows } = await pool.query<{
                id: number;
                email: string;
                source: string;
                last_domain: string | null;
                last_valuation_usd: number | null;
                lookup_count: number;
                status: string;
                created_at: Date | string;
                updated_at: Date | string;
            }>(
                `INSERT INTO captured_leads (email, source, last_domain, last_valuation_usd, lookup_count, status)
                 VALUES ($1, $2, $3, $4, 1, 'active')
                 ON CONFLICT (email) DO UPDATE SET
                    source = CASE WHEN EXCLUDED.source = 'newsletter' AND captured_leads.source = 'chrome-extension' THEN 'chrome-extension' ELSE EXCLUDED.source END,
                    last_domain = COALESCE(EXCLUDED.last_domain, captured_leads.last_domain),
                    last_valuation_usd = COALESCE(EXCLUDED.last_valuation_usd, captured_leads.last_valuation_usd),
                    lookup_count = captured_leads.lookup_count + 1,
                    status = 'active',
                    updated_at = now()
                 RETURNING *`,
                [cleanEmail, normalizedSource, cleanDomain, cleanVal],
            );

            // Sync into newsletter_subscribers so dispatch broadcasts reach extension leads too
            try {
                await pool.query(
                    `INSERT INTO newsletter_subscribers (email, unsubscribe_token)
                     VALUES ($1, $2)
                     ON CONFLICT (email) DO UPDATE SET unsubscribed_at = NULL`,
                    [cleanEmail, unsubscribeToken],
                );
            } catch {
                // Ignore if newsletter_subscribers table is absent
            }

            if (rows[0]) {
                const r = rows[0];
                return {
                    lead: {
                        id: r.id,
                        email: r.email,
                        source: r.source,
                        lastDomain: r.last_domain,
                        lastValuationUsd: r.last_valuation_usd,
                        lookupCount: r.lookup_count,
                        status: r.status === 'unsubscribed' ? 'unsubscribed' : 'active',
                        createdAt: new Date(r.created_at).toISOString(),
                        updatedAt: new Date(r.updated_at).toISOString(),
                    },
                    isNew,
                    unsubscribeToken,
                };
            }
        } catch (dbErr) {
            console.warn('recordCapturedLead DB fallback to memory:', dbErr);
        }
    }

    return { lead: memLead, isNew, unsubscribeToken };
}

/**
 * Fetches all captured leads merged with newsletter_subscribers for Admin visibility.
 */
export async function getCapturedLeads(): Promise<CapturedLead[]> {
    const byEmail = new Map<string, CapturedLead>();
    for (const m of getMemoryLeads()) {
        byEmail.set(m.email, m);
    }

    if (process.env.DATABASE_URL) {
        try {
            await ensureLeadsSchema();
            const pool = getPool();

            const { rows } = await pool.query<{
                id: number;
                email: string;
                source: string;
                last_domain: string | null;
                last_valuation_usd: number | null;
                lookup_count: number;
                status: string;
                created_at: Date | string;
                updated_at: Date | string;
            }>('SELECT * FROM captured_leads ORDER BY updated_at DESC LIMIT 1000');

            for (const r of rows) {
                const email = r.email.toLowerCase();
                byEmail.set(email, {
                    id: r.id,
                    email,
                    source: r.source,
                    lastDomain: r.last_domain,
                    lastValuationUsd: r.last_valuation_usd,
                    lookupCount: r.lookup_count,
                    status: r.status === 'unsubscribed' ? 'unsubscribed' : 'active',
                    createdAt: new Date(r.created_at).toISOString(),
                    updatedAt: new Date(r.updated_at).toISOString(),
                });
            }

            // Include historical newsletter subscribers not yet in captured_leads
            try {
                const subRes = await pool.query<{
                    id: number;
                    email: string;
                    subscribed_at: Date | string;
                    unsubscribed_at: Date | string | null;
                }>('SELECT id, email, subscribed_at, unsubscribed_at FROM newsletter_subscribers ORDER BY subscribed_at DESC LIMIT 1000');

                for (const s of subRes.rows) {
                    const email = s.email.toLowerCase();
                    if (!byEmail.has(email)) {
                        const iso = s.subscribed_at ? new Date(s.subscribed_at).toISOString() : new Date().toISOString();
                        byEmail.set(email, {
                            id: 100000 + Number(s.id || 0),
                            email,
                            source: 'newsletter',
                            lastDomain: null,
                            lastValuationUsd: null,
                            lookupCount: 1,
                            status: s.unsubscribed_at ? 'unsubscribed' : 'active',
                            createdAt: iso,
                            updatedAt: iso,
                        });
                    }
                }
            } catch {
                // newsletter_subscribers table might not exist yet
            }
        } catch (dbErr) {
            console.warn('getCapturedLeads DB query failed, using memory:', dbErr);
        }
    }

    return Array.from(byEmail.values()).sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
}
