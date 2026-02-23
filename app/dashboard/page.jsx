'use client';
import { useEffect, useState } from 'react';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    RadialLinearScale,
    LineElement,
    PointElement,
    LinearScale,
    CategoryScale,
    Filler
} from 'chart.js';
import { Doughnut, PolarArea, Pie, Line } from 'react-chartjs-2';

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    RadialLinearScale,
    LineElement,
    PointElement,
    LinearScale,
    CategoryScale,
    Filler
);

export default function Dashboard() {
    const [issues, setIssues] = useState([]);

    useEffect(() => {
        fetch('/api/issues')
            .then(res => res.json())
            .then(data => {
                if (data.data) {
                    setIssues(data.data);
                }
            })
            .catch(err => console.error(err));
    }, []);

    // Set chart default config globally within the component context or here
    ChartJS.defaults.color = '#94a3b8';
    ChartJS.defaults.font.family = "'Inter', sans-serif";

    // Data Processing
    const siteCounts = {};
    const typeCounts = {};
    const statusCounts = {};
    const dateCounts = {};

    issues.forEach(issue => {
        siteCounts[issue.site] = (siteCounts[issue.site] || 0) + 1;
        typeCounts[issue.issue_type] = (typeCounts[issue.issue_type] || 0) + 1;
        statusCounts[issue.status] = (statusCounts[issue.status] || 0) + 1;
        dateCounts[issue.report_date] = (dateCounts[issue.report_date] || 0) + 1;
    });

    // Site Data
    const siteData = {
        labels: Object.keys(siteCounts),
        datasets: [{
            data: Object.values(siteCounts),
            backgroundColor: ['#8b5cf6', '#3b82f6', '#ec4899', '#f59e0b', '#10b981'],
            borderWidth: 0,
            hoverOffset: 4
        }]
    };

    // Type Data
    const typeData = {
        labels: Object.keys(typeCounts),
        datasets: [{
            data: Object.values(typeCounts),
            backgroundColor: ['rgba(239, 68, 68, 0.7)', 'rgba(59, 130, 246, 0.7)', 'rgba(16, 185, 129, 0.7)'],
            borderWidth: 1,
            borderColor: '#1e293b'
        }]
    };

    // Status Data
    const statusData = {
        labels: Object.keys(statusCounts),
        datasets: [{
            data: Object.values(statusCounts),
            backgroundColor: ['#f59e0b', '#10b981'],
            borderWidth: 0,
            hoverOffset: 4
        }]
    };

    // Trend Data
    const sortedDates = Object.keys(dateCounts).sort();
    const trendValues = sortedDates.map(date => dateCounts[date]);
    const trendData = {
        labels: sortedDates,
        datasets: [{
            label: 'Issues Reported',
            data: trendValues,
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
    };

    return (
        <div className="container dashboard-container">
            <header>
                <h1>Analytics Dashboard</h1>
                <p>Visualize issue distribution and status</p>
            </header>

            <section className="charts-grid">
                <div className="chart-card">
                    <h3>Issues by Site</h3>
                    <div className="chart-wrapper">
                        {issues.length > 0 && <Doughnut data={siteData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />}
                    </div>
                </div>

                <div className="chart-card">
                    <h3>Issues by Type</h3>
                    <div className="chart-wrapper">
                        {issues.length > 0 && <PolarArea data={typeData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, scales: { r: { ticks: { backdropColor: 'transparent', color: '#94a3b8' }, grid: { color: 'rgba(255, 255, 255, 0.1)' } } } }} />}
                    </div>
                </div>

                <div className="chart-card">
                    <h3>Issues by Status</h3>
                    <div className="chart-wrapper">
                        {issues.length > 0 && <Pie data={statusData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />}
                    </div>
                </div>

                <div className="chart-card chart-wide">
                    <h3>Reporting Trend</h3>
                    <div className="chart-wrapper">
                        {issues.length > 0 && <Line data={trendData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: 'rgba(255, 255, 255, 0.05)' } }, x: { grid: { color: 'rgba(255, 255, 255, 0.05)' } } } }} />}
                    </div>
                </div>
            </section>
        </div>
    );
}
