import { NextResponse } from 'next/server';
import { dbAll, dbRun } from '@/lib/db';

export async function GET() {
    try {
        const rows = await dbAll('SELECT * FROM issues ORDER BY status ASC, id DESC');
        return NextResponse.json({ data: rows });
    } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 400 });
    }
}

export async function POST(req) {
    try {
        const body = await req.json();
        const { site, issue_type, description, reporter, report_date } = body;

        const result = await dbRun(
            `INSERT INTO issues (site, issue_type, description, reporter, report_date) VALUES (?, ?, ?, ?, ?)`,
            [site, issue_type, description, reporter, report_date]
        );

        return NextResponse.json({ id: result.lastID });
    } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 400 });
    }
}
