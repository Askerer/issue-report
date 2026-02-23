import { NextResponse } from 'next/server';
import { dbRun } from '@/lib/db';

export async function PUT(req, { params }) {
    try {
        const { id } = params;
        const body = await req.json();
        const { resolution_method, resolution_date, resolver } = body;

        const result = await dbRun(
            `UPDATE issues SET resolution_method = ?, resolution_date = ?, resolver = ?, status = 'Resolved' WHERE id = ?`,
            [resolution_method, resolution_date, resolver, id]
        );

        return NextResponse.json({ changes: result.changes });
    } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 400 });
    }
}
