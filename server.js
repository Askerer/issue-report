const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Database connection
const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS issues (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            site TEXT NOT NULL,
            issue_type TEXT NOT NULL,
            description TEXT NOT NULL,
            reporter TEXT NOT NULL,
            report_date TEXT NOT NULL,
            resolution_method TEXT,
            resolution_date TEXT,
            resolver TEXT,
            status TEXT DEFAULT 'Open'
        )`);
    }
});

// APIs
app.get('/api/issues', (req, res) => {
    db.all('SELECT * FROM issues ORDER BY status ASC, id DESC', [], (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ data: rows });
    });
});

app.post('/api/issues', (req, res) => {
    const { site, issue_type, description, reporter, report_date } = req.body;
    db.run(
        `INSERT INTO issues (site, issue_type, description, reporter, report_date) VALUES (?, ?, ?, ?, ?)`,
        [site, issue_type, description, reporter, report_date],
        function (err) {
            if (err) {
                res.status(400).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID });
        }
    );
});

app.put('/api/issues/:id', (req, res) => {
    const { resolution_method, resolution_date, resolver } = req.body;
    db.run(
        `UPDATE issues SET resolution_method = ?, resolution_date = ?, resolver = ?, status = 'Resolved' WHERE id = ?`,
        [resolution_method, resolution_date, resolver, req.params.id],
        function (err) {
            if (err) {
                res.status(400).json({ error: err.message });
                return;
            }
            res.json({ changes: this.changes });
        }
    );
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
