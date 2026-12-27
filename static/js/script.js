let dashboardCharts = [];
let cachedDashboardData = null;

document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();

    // Only initialize charts if we are on the dashboard
    const pieCanvas = document.getElementById('performancePieChart');
    const barCanvas = document.getElementById('marksBarChart');

    if (pieCanvas && barCanvas) {
        fetchChartData();
    }
});

function getThemeChartColors() {
    const isLight = document.documentElement.classList.contains('light-theme');
    return {
        text: isLight ? '#0f172a' : '#f8fafc',
        muted: isLight ? '#475569' : '#94a3b8',
        grid: isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.05)'
    };
}

function initThemeToggle() {
    const toggleBtn = document.getElementById('themeToggle');
    if (!toggleBtn) return;

    const updateIcon = () => {
        const isLight = document.documentElement.classList.contains('light-theme');
        toggleBtn.textContent = isLight ? '☀️' : '🌙';
    };

    updateIcon();

    toggleBtn.addEventListener('click', () => {
        document.documentElement.classList.toggle('light-theme');
        const isLight = document.documentElement.classList.contains('light-theme');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        updateIcon();

        // Update Chart.js colors if dashboard charts are rendered
        if (cachedDashboardData) {
            dashboardCharts.forEach(chart => chart.destroy());
            dashboardCharts = [];
            initPieChart(cachedDashboardData.pie_chart);
            initBarChart(cachedDashboardData.bar_chart);
        }
    });
}

async function fetchChartData() {
    try {
        const response = await fetch('/api/stats');
        if (!response.ok) throw new Error('Failed to fetch data');
        const data = await response.json();
        cachedDashboardData = data;

        initPieChart(data.pie_chart);
        initBarChart(data.bar_chart);
    } catch (error) {
        console.error('Error loading chart data:', error);
    }
}

function initPieChart(data) {
    const ctx = document.getElementById('performancePieChart').getContext('2d');
    const theme = getThemeChartColors();

    // Map colors based on AI Prediction labels to match CSS theme
    const colors = data.labels.map(label => {
        if (label === 'Excellent') return '#10b981'; // Success green
        if (label === 'Good') return '#3b82f6'; // Primary blue
        if (label === 'Average') return '#f59e0b'; // Warning yellow
        if (label === 'Needs Improvement') return '#ef4444'; // Danger red
        return '#94a3b8'; // Fallback gray
    });

    dashboardCharts.push(new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: data.labels,
            datasets: [{
                data: data.data,
                backgroundColor: colors,
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: { color: theme.text, font: { family: 'Inter' } }
                }
            },
            cutout: '70%'
        }
    }));
}

function initBarChart(data) {
    const ctx = document.getElementById('marksBarChart').getContext('2d');
    const theme = getThemeChartColors();

    // Create gradient for bars
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.8)');
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0.2)');

    dashboardCharts.push(new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Marks (%)',
                data: data.data,
                backgroundColor: gradient,
                borderRadius: 6,
                borderSkipped: false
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
                    max: 100,
                    grid: { color: theme.grid },
                    ticks: { color: theme.muted }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: theme.muted }
                }
            }
        }
    }));
}
