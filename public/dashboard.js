document.addEventListener('DOMContentLoaded', () => {
    fetchIssueDataAndRenderCharts();
});

async function fetchIssueDataAndRenderCharts() {
    try {
        const response = await fetch('/api/issues');
        const result = await response.json();
        const data = result.data || [];

        renderCharts(data);
    } catch (error) {
        console.error('Error fetching data for dashboard:', error);
    }
}

function renderCharts(issues) {
    if (issues.length === 0) {
        // Handle empty state if needed.
        return;
    }

    // Default styling injected into Chart.js
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Inter', sans-serif";

    // 1. Process Data
    const siteCounts = {};
    const typeCounts = {};
    const statusCounts = {};
    const dateCounts = {};

    issues.forEach(issue => {
        // Site
        siteCounts[issue.site] = (siteCounts[issue.site] || 0) + 1;
        // Type
        typeCounts[issue.issue_type] = (typeCounts[issue.issue_type] || 0) + 1;
        // Status
        statusCounts[issue.status] = (statusCounts[issue.status] || 0) + 1;
        // Date
        dateCounts[issue.report_date] = (dateCounts[issue.report_date] || 0) + 1;
    });

    // 2. Render Site Chart (Doughnut)
    const ctxSite = document.getElementById('siteChart').getContext('2d');
    new Chart(ctxSite, {
        type: 'doughnut',
        data: {
            labels: Object.keys(siteCounts),
            datasets: [{
                data: Object.values(siteCounts),
                backgroundColor: ['#8b5cf6', '#3b82f6', '#ec4899', '#f59e0b', '#10b981'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });

    // 3. Render Type Chart (Polar Area or Pie)
    const ctxType = document.getElementById('typeChart').getContext('2d');
    new Chart(ctxType, {
        type: 'polarArea',
        data: {
            labels: Object.keys(typeCounts),
            datasets: [{
                data: Object.values(typeCounts),
                backgroundColor: ['rgba(239, 68, 68, 0.7)', 'rgba(59, 130, 246, 0.7)', 'rgba(16, 185, 129, 0.7)'],
                borderWidth: 1,
                borderColor: '#1e293b'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            },
            scales: {
                r: {
                    ticks: {
                        backdropColor: 'transparent',
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                }
            }
        }
    });

    // 4. Render Status Chart (Pie)
    const ctxStatus = document.getElementById('statusChart').getContext('2d');
    new Chart(ctxStatus, {
        type: 'pie',
        data: {
            labels: Object.keys(statusCounts),
            datasets: [{
                data: Object.values(statusCounts),
                backgroundColor: ['#f59e0b', '#10b981'], // Custom colors for Open / Resolved
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });

    // 5. Render Trend Chart (Line)
    // Sort dates
    const sortedDates = Object.keys(dateCounts).sort();
    const trendData = sortedDates.map(date => dateCounts[date]);

    const ctxTrend = document.getElementById('trendChart').getContext('2d');
    new Chart(ctxTrend, {
        type: 'line',
        data: {
            labels: sortedDates,
            datasets: [{
                label: 'Issues Reported',
                data: trendData,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#3b82f6',
                pointBorderWidth: 2,
                pointRadius: 4,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                },
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                }
            }
        }
    });
}
