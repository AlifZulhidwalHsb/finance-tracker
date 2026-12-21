import {
    Chart,
    BarController,
    BarElement,
    LineController,
    LineElement,
    PointElement,
    DoughnutController,
    ArcElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Filler,
} from 'chart.js';
import { formatIDR, formatIDRCompact, formatMonthLabel } from './format.js';

Chart.register(
    BarController,
    BarElement,
    LineController,
    LineElement,
    PointElement,
    DoughnutController,
    ArcElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Filler
);

Chart.defaults.font.family = '"Plus Jakarta Sans", sans-serif';
Chart.defaults.color = '#5C6878';

const PALETTE = {
    ink: '#17202B',
    muted: '#5C6878',
    grid: '#E6EAF0',
    accent: '#2563EB',
    accentSoft: 'rgba(37, 99, 235, 0.12)',
    positive: '#16845B',
    negative: '#D94F45',
    lineStrong: '#CBD5E1',
};

const commonTooltip = {
    backgroundColor: '#17202B',
    titleColor: '#FFFFFF',
    bodyColor: '#E2E8F0',
    borderColor: '#334155',
    borderWidth: 1,
    padding: 10,
    cornerRadius: 6,
    displayColors: true,
    boxPadding: 4,
    titleFont: { size: 12, weight: '600' },
    bodyFont: { size: 12 },
};

export function createChartManager() {
    const instances = {};

    function destroy(key) {
        if (instances[key]) {
            instances[key].destroy();
            delete instances[key];
        }
    }

    function renderCashFlow(canvas, store, mode = 'monthly') {
        if (!canvas) return;
        destroy('cashflow');

        const state = store.getState();
        let dataConfig;

        if (mode === 'cumulative') {
            const summary = store.getMonthSummary(state.activeMonth);
            const [year, month] = state.activeMonth.split('-').map(Number);
            const daysInMonth = new Date(year, month, 0).getDate();
            const dailyIncome = Array(daysInMonth).fill(0);
            const dailyExpense = Array(daysInMonth).fill(0);

            summary.transactions.forEach((tx) => {
                const day = Number(tx.date.slice(8, 10));
                if (day >= 1 && day <= daysInMonth) {
                    if (tx.type === 'income') dailyIncome[day - 1] += tx.amount;
                    else dailyExpense[day - 1] += tx.amount;
                }
            });

            let running = 0;
            const netSeries = dailyIncome.map((inc, idx) => {
                running += inc - dailyExpense[idx];
                return running;
            });

            dataConfig = {
                type: 'bar',
                data: {
                    labels: Array.from({ length: daysInMonth }, (_, i) => String(i + 1)),
                    datasets: [
                        {
                            type: 'bar',
                            label: 'Income',
                            data: dailyIncome,
                            backgroundColor: PALETTE.positive,
                            borderRadius: 3,
                            barPercentage: 0.75,
                        },
                        {
                            type: 'bar',
                            label: 'Expenses',
                            data: dailyExpense,
                            backgroundColor: PALETTE.negative,
                            borderRadius: 3,
                            barPercentage: 0.75,
                        },
                        {
                            type: 'line',
                            label: 'Cumulative net',
                            data: netSeries,
                            borderColor: PALETTE.accent,
                            backgroundColor: PALETTE.accentSoft,
                            borderWidth: 2,
                            pointRadius: 0,
                            pointHoverRadius: 4,
                            tension: 0.25,
                            fill: false,
                        },
                    ],
                },
            };
        } else {
            const months = store.getAvailableMonths();
            const summaries = months.map((mk) => store.getMonthSummary(mk));
            dataConfig = {
                type: 'bar',
                data: {
                    labels: months.map((mk) => formatMonthLabel(mk, { short: true })),
                    datasets: [
                        {
                            type: 'bar',
                            label: 'Income',
                            data: summaries.map((s) => s.income),
                            backgroundColor: PALETTE.positive,
                            borderRadius: 4,
                            maxBarThickness: 28,
                        },
                        {
                            type: 'bar',
                            label: 'Expenses',
                            data: summaries.map((s) => s.expenses),
                            backgroundColor: PALETTE.negative,
                            borderRadius: 4,
                            maxBarThickness: 28,
                        },
                        {
                            type: 'line',
                            label: 'Net cash flow',
                            data: summaries.map((s) => s.net),
                            borderColor: PALETTE.accent,
                            backgroundColor: PALETTE.accent,
                            borderWidth: 2,
                            pointRadius: 4,
                            pointHoverRadius: 5,
                            pointBackgroundColor: '#FFFFFF',
                            pointBorderColor: PALETTE.accent,
                            pointBorderWidth: 2,
                            tension: 0.25,
                        },
                    ],
                },
            };
        }

        instances.cashflow = new Chart(canvas, {
            ...dataConfig,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        ...commonTooltip,
                        callbacks: {
                            label: (ctx) => `${ctx.dataset.label}: ${formatIDR(ctx.raw)}`,
                        },
                    },
                },
                scales: {
                    x: {
                        grid: { display: false },
                        border: { color: PALETTE.grid },
                        ticks: {
                            color: PALETTE.muted,
                            font: { size: 11, weight: '500' },
                            maxTicksLimit: mode === 'cumulative' ? 10 : 8,
                        },
                    },
                    y: {
                        grid: { color: PALETTE.grid, drawTicks: false },
                        border: { display: false },
                        ticks: {
                            color: PALETTE.muted,
                            font: { size: 11 },
                            padding: 8,
                            callback: (val) => formatIDRCompact(val),
                        },
                    },
                },
            },
        });
    }

    function renderOverviewCategories(canvas, breakdown) {
        if (!canvas) return;
        destroy('overviewCategories');

        const hasData = breakdown.length > 0;
        const labels = hasData ? breakdown.map((b) => b.meta.label) : ['No expenses'];
        const values = hasData ? breakdown.map((b) => b.amount) : [1];
        const colors = hasData ? breakdown.map((b) => b.meta.color) : ['#E6EAF0'];

        instances.overviewCategories = new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels,
                datasets: [
                    {
                        data: values,
                        backgroundColor: colors,
                        borderColor: '#FFFFFF',
                        borderWidth: 2,
                        hoverOffset: hasData ? 4 : 0,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        ...commonTooltip,
                        enabled: hasData,
                        callbacks: {
                            label: (ctx) => {
                                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                                const pct = total > 0 ? ((ctx.raw / total) * 100).toFixed(1) : '0';
                                return `${ctx.label}: ${formatIDR(ctx.raw)} (${pct}%)`;
                            },
                        },
                    },
                },
            },
        });
    }

    function renderInsightsTrend(canvas, store, category = 'all') {
        if (!canvas) return;
        destroy('insightsTrend');

        const months = store.getAvailableMonths();
        const values = months.map((mk) => {
            const summary = store.getMonthSummary(mk);
            return category === 'all' ? summary.expenses : (summary.categoryTotals[category] || 0);
        });

        instances.insightsTrend = new Chart(canvas, {
            type: 'line',
            data: {
                labels: months.map((mk) => formatMonthLabel(mk, { short: true })),
                datasets: [
                    {
                        label: category === 'all' ? 'Total Expenses' : 'Category Spend',
                        data: values,
                        borderColor: PALETTE.accent,
                        backgroundColor: PALETTE.accentSoft,
                        borderWidth: 2.25,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        pointBackgroundColor: '#FFFFFF',
                        pointBorderColor: PALETTE.accent,
                        pointBorderWidth: 2,
                        tension: 0.25,
                        fill: true,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        ...commonTooltip,
                        callbacks: {
                            label: (ctx) => `${ctx.dataset.label}: ${formatIDR(ctx.raw)}`,
                        },
                    },
                },
                scales: {
                    x: {
                        grid: { display: false },
                        border: { color: PALETTE.grid },
                        ticks: { color: PALETTE.muted, font: { size: 11, weight: '500' } },
                    },
                    y: {
                        beginAtZero: true,
                        grid: { color: PALETTE.grid, drawTicks: false },
                        border: { display: false },
                        ticks: {
                            color: PALETTE.muted,
                            font: { size: 11 },
                            padding: 8,
                            callback: (val) => formatIDRCompact(val),
                        },
                    },
                },
            },
        });
    }

    function renderInsightsMoM(canvas, comparison, curMonthKey, prevMonthKey) {
        if (!canvas) return;
        destroy('insightsMoM');

        const rows = comparison.slice(0, 6);
        instances.insightsMoM = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: rows.map((r) => r.meta.label),
                datasets: [
                    {
                        label: formatMonthLabel(curMonthKey, { short: true }),
                        data: rows.map((r) => r.current),
                        backgroundColor: PALETTE.accent,
                        borderRadius: 3,
                        barPercentage: 0.85,
                    },
                    {
                        label: formatMonthLabel(prevMonthKey, { short: true }),
                        data: rows.map((r) => r.previous),
                        backgroundColor: PALETTE.lineStrong,
                        borderRadius: 3,
                        barPercentage: 0.85,
                    },
                ],
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        ...commonTooltip,
                        callbacks: {
                            label: (ctx) => `${ctx.dataset.label}: ${formatIDR(ctx.raw)}`,
                        },
                    },
                },
                scales: {
                    x: {
                        grid: { color: PALETTE.grid, drawTicks: false },
                        border: { display: false },
                        ticks: {
                            color: PALETTE.muted,
                            font: { size: 11 },
                            callback: (val) => formatIDRCompact(val),
                        },
                    },
                    y: {
                        grid: { display: false },
                        border: { color: PALETTE.grid },
                        ticks: { color: PALETTE.ink, font: { size: 11, weight: '500' } },
                    },
                },
            },
        });
    }

    function destroyAll() {
        Object.keys(instances).forEach(destroy);
    }

    return {
        renderCashFlow,
        renderOverviewCategories,
        renderInsightsTrend,
        renderInsightsMoM,
        destroyAll,
    };
}
