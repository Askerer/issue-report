document.addEventListener('DOMContentLoaded', () => {
    // Set today's date in report_date and resolution_date by default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('report_date').value = today;
    document.getElementById('resolution_date').value = today;

    fetchIssues();

    // Submit Issue Form
    const issueForm = document.getElementById('issueForm');
    issueForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(issueForm);
        const data = Object.fromEntries(formData.entries());

        const saveBtn = issueForm.querySelector('.primary-btn');
        const originalText = saveBtn.innerText;
        saveBtn.innerText = 'Submitting...';
        saveBtn.disabled = true;

        try {
            const response = await fetch('/api/issues', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (response.ok) {
                issueForm.reset();
                // Retain today's date
                document.getElementById('report_date').value = today;
                fetchIssues();
            } else {
                alert('Failed to submit issue');
            }
        } catch (error) {
            console.error('Error submitting issue:', error);
            alert('Error submitting issue');
        } finally {
            saveBtn.innerText = originalText;
            saveBtn.disabled = false;
        }
    });

    // Modal Logic
    const modal = document.getElementById('resolveModal');
    const closeBtn = document.querySelector('.close-btn');

    closeBtn.onclick = () => {
        modal.style.display = 'none';
        document.getElementById('resolveForm').reset();
    };

    window.onclick = (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            document.getElementById('resolveForm').reset();
        }
    };

    // Resolve Form
    const resolveForm = document.getElementById('resolveForm');
    resolveForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(resolveForm);
        const data = Object.fromEntries(formData.entries());
        const id = data.resolve_id;

        const resBtn = resolveForm.querySelector('.resolved-btn');
        const originalText = resBtn.innerText;
        resBtn.innerText = 'Resolving...';
        resBtn.disabled = true;

        try {
            const response = await fetch(`/api/issues/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (response.ok) {
                modal.style.display = 'none';
                resolveForm.reset();
                document.getElementById('resolution_date').value = today;
                fetchIssues();
            } else {
                alert('Failed to resolve issue');
            }
        } catch (error) {
            console.error('Error resolving issue:', error);
            alert('Error resolving issue');
        } finally {
            resBtn.innerText = originalText;
            resBtn.disabled = false;
        }
    });
});

async function fetchIssues() {
    try {
        const response = await fetch('/api/issues');
        const result = await response.json();
        const container = document.getElementById('issuesContainer');

        container.innerHTML = '';

        if (result.data && result.data.length > 0) {
            result.data.forEach(issue => {
                const card = document.createElement('div');
                card.className = 'issue-card';

                const isResolved = issue.status === 'Resolved';

                let resolveButtonHTML = '';
                if (!isResolved) {
                    resolveButtonHTML = `<button class="resolve-btn-small" onclick="openResolveModal(${issue.id})">Mark as Resolved</button>`;
                }

                let resolutionBoxHTML = '';
                if (isResolved) {
                    resolutionBoxHTML = `
                        <div class="resolution-box">
                            <p><strong>Resolved By:</strong> ${escapeHtml(issue.resolver)}</p>
                            <p><strong>Date:</strong> ${issue.resolution_date}</p>
                            <p><strong>Method:</strong> ${escapeHtml(issue.resolution_method).replace(/\n/g, '<br>')}</p>
                        </div>
                    `;
                }

                card.innerHTML = `
                    <div class="issue-header">
                        <div class="badges-group">
                            <span class="badge site">Site: ${escapeHtml(issue.site)}</span>
                            <span class="badge type">Type: ${escapeHtml(issue.issue_type)}</span>
                        </div>
                        <span class="badge status-${issue.status.toLowerCase()}">${issue.status}</span>
                    </div>
                    
                    <div class="issue-desc">
                        ${escapeHtml(issue.description).replace(/\n/g, '<br>')}
                    </div>
                    
                    <div class="issue-meta">
                        <span><strong>Reporter:</strong> ${escapeHtml(issue.reporter)}</span>
                        <span><strong>Report Date:</strong> ${issue.report_date}</span>
                    </div>
                    
                    ${resolutionBoxHTML}
                    
                    ${!isResolved ? `<div class="issue-footer">${resolveButtonHTML}</div>` : ''}
                `;

                container.appendChild(card);
            });
        } else {
            container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">No issues reported yet. Be the first to report an issue!</p>';
        }
    } catch (error) {
        console.error('Error fetching issues:', error);
        document.getElementById('issuesContainer').innerHTML = '<p style="color: var(--danger-color); text-align: center;">Error loading issues. Ensure server is running.</p>';
    }
}

// Ensure this function is globally available
window.openResolveModal = function (id) {
    const modal = document.getElementById('resolveModal');
    document.getElementById('resolve_id').value = id;
    document.getElementById('resolution_date').value = new Date().toISOString().split('T')[0];
    modal.style.display = 'block';
}

function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe.toString()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
