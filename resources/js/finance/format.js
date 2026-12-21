const idrFormatter = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
});

export function formatIDR(amount, { signed = false } = {}) {
    const numeric = Math.round(Number(amount) || 0);
    const abs = Math.abs(numeric);
    const formatted = `Rp${idrFormatter.format(abs)}`;

    if (numeric < 0) return `-${formatted}`;
    if (signed && numeric > 0) return `+${formatted}`;
    return formatted;
}

export function formatIDRCompact(amount) {
    const numeric = Number(amount) || 0;
    const abs = Math.abs(numeric);
    const sign = numeric < 0 ? '-' : '';

    if (abs >= 1_000_000) {
        const val = abs / 1_000_000;
        const text = Number.isInteger(val) ? val.toFixed(0) : val.toFixed(1).replace('.', ',');
        return `${sign}Rp${text} jt`;
    }
    if (abs >= 1_000) {
        const val = abs / 1_000;
        return `${sign}Rp${Math.round(val)} rb`;
    }
    return `${sign}Rp${Math.round(abs)}`;
}

export function formatMonthLabel(monthKey, { short = false } = {}) {
    if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || '';
    const [year, month] = monthKey.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    return date.toLocaleDateString('en-US', {
        month: short ? 'short' : 'long',
        year: short ? '2-digit' : 'numeric',
    });
}

export function formatDateShort(dateStr) {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

export function formatDateDayMonth(dateStr) {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
    });
}

export function formatPercent(value, decimals = 0) {
    if (!Number.isFinite(value)) return '0%';
    return `${value.toFixed(decimals)}%`;
}

export function getMonthKey(dateStr) {
    return (dateStr || '').slice(0, 7);
}

export function getPreviousMonthKey(monthKey) {
    const [year, month] = monthKey.split('-').map(Number);
    const date = new Date(year, month - 2, 1);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
}

export function getNextMonthKey(monthKey) {
    const [year, month] = monthKey.split('-').map(Number);
    const date = new Date(year, month, 1);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
}

export function getBudgetStatus(spent, limit) {
    if (limit <= 0) {
        return { key: 'healthy', label: 'No limit', pct: 0, textClass: 'text-ink-muted', chipClass: 'bg-surface-muted text-ink-secondary', barClass: 'bg-accent', icon: 'minus-circle' };
    }
    const pct = (spent / limit) * 100;
    if (pct > 100) {
        return { key: 'exceeded', label: 'Exceeded', pct, textClass: 'text-negative', chipClass: 'bg-negative-soft text-negative', barClass: 'bg-negative', icon: 'alert-circle' };
    }
    if (pct >= 80) {
        return { key: 'warning', label: 'Warning', pct, textClass: 'text-warning', chipClass: 'bg-warning-soft text-warning', barClass: 'bg-warning', icon: 'alert-triangle' };
    }
    return { key: 'healthy', label: 'Healthy', pct, textClass: 'text-positive', chipClass: 'bg-positive-soft text-positive', barClass: 'bg-positive', icon: 'check-circle-2' };
}

export function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function generateId(prefix = 'tx') {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
