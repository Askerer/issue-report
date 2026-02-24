import { NextResponse } from 'next/server';
import { getAllIssues, createIssue } from '@/lib/db';

export async function GET() {
    try {
        const rows = await getAllIssues();
        return NextResponse.json({ data: rows });
    } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 400 });
    }
}

export async function POST(req) {
    try {
        const body = await req.json();
        const { site, issue_type, description, reporter, report_date } = body;

        const newId = await createIssue({
            site, issue_type, description, reporter, report_date
        });

        return NextResponse.json({ id: newId });
    } catch (err) {
        return NextResponse.json({ error: err.message }, { status: 400 });
    }
}
