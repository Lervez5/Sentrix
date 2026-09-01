import { NextResponse } from 'next/server';

const BACKEND =
    process.env.NEXT_PUBLIC_API_URL || process.env.SENTRIX_API_URL || 'http://127.0.0.1:8080';

export const dynamic = 'force-dynamic';

export async function GET() {
    const t0 = performance.now();
    try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 2500);
        const res = await fetch(`${BACKEND}/health`, {
            cache: 'no-store',
            signal: ctrl.signal,
        });
        clearTimeout(timer);
        const latency = Math.round(performance.now() - t0);
        if (!res.ok) {
            return NextResponse.json(
                { ok: false, latency, status: res.status },
                { status: 200 }
            );
        }
        return NextResponse.json({ ok: true, latency, status: res.status });
    } catch (err) {
        const latency = Math.round(performance.now() - t0);
        return NextResponse.json(
            { ok: false, latency, error: (err as Error).message },
            { status: 200 }
        );
    }
}
