import { NextResponse } from 'next/server';
import { updateIssue } from '@/lib/db';

export async function PUT(req, { params }) {
    try {
        const { id } = params;
        const body = await req.json();
        const { resolution_method, resolution_date, resolver } = body;

        await updateIssue(id, {
            resolution_method,
            resolution_date,
            resolver,
            status: 'Resolved'
        });

        return NextResponse.json({ changes: 1 });
    } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 400 });
    }
}
