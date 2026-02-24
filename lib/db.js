import { promises as fs } from 'fs';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'database.json');

async function readDB() {
    try {
        const data = await fs.readFile(dbPath, 'utf-8');
        return JSON.parse(data);
    } catch (err) {
        if (err.code === 'ENOENT') {
            await fs.writeFile(dbPath, '[]');
            return [];
        }
        throw err;
    }
}

async function writeDB(data) {
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2));
}

export async function getAllIssues() {
    const issues = await readDB();
    // Sort by status ASC ('Open' then 'Resolved'), id DESC
    issues.sort((a, b) => {
        if (a.status !== b.status) {
            return a.status.localeCompare(b.status);
        }
        return b.id - a.id;
    });
    return issues;
}

export async function createIssue(data) {
    const issues = await readDB();
    const newId = issues.length > 0 ? Math.max(...issues.map(i => i.id)) + 1 : 1;
    const newIssue = {
        id: newId,
        ...data,
        status: 'Open',
        resolution_method: null,
        resolution_date: null,
        resolver: null
    };
    issues.push(newIssue);
    await writeDB(issues);
    return newId;
}

export async function updateIssue(id, data) {
    const issues = await readDB();
    const index = issues.findIndex(i => i.id === parseInt(id));
    if (index === -1) throw new Error('Issue not found');

    issues[index] = { ...issues[index], ...data };
    await writeDB(issues);
    return true;
}
