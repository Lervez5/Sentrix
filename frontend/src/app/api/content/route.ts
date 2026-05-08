import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'content.json');

export async function initDb() {
    try {
        await fs.mkdir(path.dirname(dbPath), { recursive: true });
        try {
            await fs.access(dbPath);
        } catch {
            await fs.writeFile(dbPath, JSON.stringify([]));
        }
    } catch (e) {
        console.error("Init DB failed", e);
    }
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const slug = searchParams.get('slug');

    await initDb();
    const data = JSON.parse(await fs.readFile(dbPath, 'utf8'));

    if (slug) {
        const item = data.find((d: any) => d.slug === slug && (!type || d.type === type));
        if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json(item);
    }

    if (type) {
        return NextResponse.json(data.filter((d: any) => d.type === type));
    }

    return NextResponse.json(data);
}

export async function POST(request: Request) {
    await initDb();
    const body = await request.json();
    const data = JSON.parse(await fs.readFile(dbPath, 'utf8'));

    const existingIndex = data.findIndex((d: any) => d.slug === body.slug);
    if (existingIndex > -1) {
        data[existingIndex] = { ...data[existingIndex], ...body, updatedAt: new Date().toISOString() };
    } else {
        data.push({
            id: Math.random().toString(36).substring(7),
            ...body,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
    }

    await fs.writeFile(dbPath, JSON.stringify(data, null, 2));
    return NextResponse.json({ success: true });
}
