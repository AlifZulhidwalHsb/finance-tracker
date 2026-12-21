import { CATEGORY_MAP, EXPENSE_CATEGORIES, STORAGE_KEY, createDefaultState } from './constants.js';
import {
    formatIDR,
    formatMonthLabel,
    getBudgetStatus,
    getMonthKey,
    getPreviousMonthKey,
    generateId,
} from './format.js';

function loadState() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return createDefaultState();
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.budgets)) {
            return createDefaultState();
        }
        return {
            ...createDefaultState(),
            ...parsed,
            chatHistory: Array.isArray(parsed.chatHistory) ? parsed.chatHistory : [],
        };
    } catch {
        return createDefaultState();
    }
}

export function createStore() {
    let state = loadState();
    const listeners = new Set();

    function persist() {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // Gracefully ignore storage quota errors
        }
    }

    function notify(changeType = 'update') {
        persist();
        listeners.forEach((fn) => fn(state, changeType));
    }

    function getState() {
        return state;
    }

    function subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
    }

    function setActiveMonth(monthKey) {
        if (state.activeMonth === monthKey) return;
        state.activeMonth = monthKey;
        notify('month');
    }

    function addTransaction(payload) {
        const tx = {
            id: generateId('tx'),
            name: payload.name.trim(),
            amount: Math.round(Number(payload.amount)),
            category: payload.category,
            type: payload.type,
            date: payload.date,
            description: (payload.description || '').trim(),
        };
        state.transactions.push(tx);
        notify('tx');
        return tx;
    }

    function updateTransaction(id, payload) {
        const idx = state.transactions.findIndex((t) => t.id === id);
        if (idx === -1) return null;
        state.transactions[idx] = {
            ...state.transactions[idx],
            name: payload.name.trim(),
            amount: Math.round(Number(payload.amount)),
            category: payload.category,
            type: payload.type,
            date: payload.date,
            description: (payload.description || '').trim(),
        };
        notify('tx');
        return state.transactions[idx];
    }

    function deleteTransaction(id) {
        const before = state.transactions.length;
        state.transactions = state.transactions.filter((t) => t.id !== id);
        if (state.transactions.length !== before) {
            notify('tx');
            return true;
        }
        return false;
    }

    function upsertBudget(category, limit) {
        const cleanLimit = Math.round(Number(limit));
        const existing = state.budgets.find((b) => b.category === category);
        if (existing) {
            existing.limit = cleanLimit;
        } else {
            state.budgets.push({ category, limit: cleanLimit });
        }
        notify('budget');
    }

    function deleteBudget(category) {
        const before = state.budgets.length;
        state.budgets = state.budgets.filter((b) => b.category !== category);
        if (state.budgets.length !== before) {
            notify('budget');
            return true;
        }
        return false;
    }

    function setSavingsTarget(target) {
        state.savingsTarget = Math.max(0, Math.round(Number(target) || 0));
        notify('settings');
    }

    function appendChatMessage(msg) {
        state.chatHistory.push({
            id: generateId('msg'),
            timestamp: new Date().toISOString(),
            ...msg,
        });
        notify('chat');
    }

    function clearChatHistory() {
        state.chatHistory = [];
        notify('chat');
    }

    function resetDemoData() {
        state = createDefaultState();
        notify('reset');
    }

    // --- Derived selectors (single source of truth for all views & RAG) ---

    function getAvailableMonths() {
        const set = new Set(['2026-09', '2026-10', '2026-11', '2026-12', state.activeMonth]);
        state.transactions.forEach((tx) => {
            const mk = getMonthKey(tx.date);
            if (/^\d{4}-\d{2}$/.test(mk)) set.add(mk);
        });
        return Array.from(set).sort();
    }

    function getTransactionsForMonth(monthKey) {
        return state.transactions.filter((tx) => getMonthKey(tx.date) === monthKey);
    }

    function getMonthSummary(monthKey = state.activeMonth) {
        const txs = getTransactionsForMonth(monthKey);
        const incomeTxs = txs.filter((t) => t.type === 'income');
        const expenseTxs = txs.filter((t) => t.type === 'expense');

        const income = incomeTxs.reduce((sum, t) => sum + t.amount, 0);
        const expenses = expenseTxs.reduce((sum, t) => sum + t.amount, 0);
        const net = income - expenses;
        const savingsRate = income > 0 ? (net / income) * 100 : 0;

        // Category spend map
        const categoryTotals = {};
        expenseTxs.forEach((t) => {
            categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
        });

        const categoryBreakdown = Object.entries(categoryTotals)
            .map(([category, amount]) => ({
                category,
                meta: CATEGORY_MAP[category] || { label: category, icon: 'tag', color: '#64748B' },
                amount,
                share: expenses > 0 ? (amount / expenses) * 100 : 0,
                count: expenseTxs.filter((t) => t.category === category).length,
            }))
            .sort((a, b) => b.amount - a.amount);

        // Balance through end of selected month
        const cumulativeTxs = state.transactions.filter((t) => getMonthKey(t.date) <= monthKey);
        const totalBalance =
            state.openingBalance +
            cumulativeTxs.reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);

        return {
            monthKey,
            transactions: txs,
            incomeTxs,
            expenseTxs,
            income,
            expenses,
            net,
            savingsRate,
            savingsTarget: state.savingsTarget,
            totalBalance,
            categoryTotals,
            categoryBreakdown,
        };
    }

    function getBudgetStatuses(monthKey = state.activeMonth) {
        const summary = getMonthSummary(monthKey);
        const items = state.budgets
            .map((b) => {
                const spent = summary.categoryTotals[b.category] || 0;
                const remaining = b.limit - spent;
                const status = getBudgetStatus(spent, b.limit);
                const meta = CATEGORY_MAP[b.category] || { label: b.category, icon: 'tag', color: '#64748B' };
                const count = summary.expenseTxs.filter((t) => t.category === b.category).length;
                return {
                    category: b.category,
                    meta,
                    limit: b.limit,
                    spent,
                    remaining,
                    count,
                    status,
                };
            })
            .sort((a, b) => b.status.pct - a.status.pct);

        const totalLimit = items.reduce((sum, i) => sum + i.limit, 0);
        const totalBudgetedSpent = items.reduce((sum, i) => sum + i.spent, 0);
        const remainingBudget = totalLimit - totalBudgetedSpent;
        const overallPct = totalLimit > 0 ? (totalBudgetedSpent / totalLimit) * 100 : 0;

        // Categories with spending but no budget defined
        const budgetedSet = new Set(state.budgets.map((b) => b.category));
        const unbudgeted = summary.categoryBreakdown.filter((c) => !budgetedSet.has(c.category));

        return {
            items,
            totalLimit,
            totalBudgetedSpent,
            remainingBudget,
            overallPct,
            exceededCount: items.filter((i) => i.status.key === 'exceeded').length,
            warningCount: items.filter((i) => i.status.key === 'warning').length,
            healthyCount: items.filter((i) => i.status.key === 'healthy').length,
            unbudgeted,
        };
    }

    function getInsights(monthKey = state.activeMonth) {
        const current = getMonthSummary(monthKey);
        const prevKey = getPreviousMonthKey(monthKey);
        const prev = getMonthSummary(prevKey);
        const budgets = getBudgetStatuses(monthKey);

        const expenseDelta = current.expenses - prev.expenses;
        const expenseDeltaPct = prev.expenses > 0 ? (expenseDelta / prev.expenses) * 100 : null;
        const incomeDelta = current.income - prev.income;
        const incomeDeltaPct = prev.income > 0 ? (incomeDelta / prev.income) * 100 : null;

        // Combine expense categories across both months
        const catSet = new Set([
            ...Object.keys(current.categoryTotals),
            ...Object.keys(prev.categoryTotals),
        ]);
        const budgetMap = Object.fromEntries(budgets.items.map((b) => [b.category, b]));

        const categoryComparison = Array.from(catSet)
            .map((cat) => {
                const curAmt = current.categoryTotals[cat] || 0;
                const prevAmt = prev.categoryTotals[cat] || 0;
                const delta = curAmt - prevAmt;
                const deltaPct = prevAmt > 0 ? (delta / prevAmt) * 100 : null;
                const share = current.expenses > 0 ? (curAmt / current.expenses) * 100 : 0;
                const meta = CATEGORY_MAP[cat] || { label: cat, icon: 'tag', color: '#64748B' };
                return {
                    category: cat,
                    meta,
                    current: curAmt,
                    previous: prevAmt,
                    delta,
                    deltaPct,
                    share,
                    budget: budgetMap[cat] || null,
                };
            })
            .sort((a, b) => b.current - a.current || b.previous - a.previous);

        // Unusual spending detection (excluding fixed rent to surface genuine discretionary spikes)
        const nonFixedExpenses = current.expenseTxs.filter((t) => t.category !== 'housing');
        const avgNonFixed = nonFixedExpenses.length > 0
            ? nonFixedExpenses.reduce((sum, t) => sum + t.amount, 0) / nonFixedExpenses.length
            : 0;
        const outliers = nonFixedExpenses
            .filter((t) => t.amount >= Math.max(avgNonFixed * 1.5, 150000))
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5)
            .map((t) => ({
                ...t,
                meta: CATEGORY_MAP[t.category] || { label: t.category, icon: 'tag', color: '#64748B' },
                ratio: avgNonFixed > 0 ? t.amount / avgNonFixed : 1,
            }));

        // Generate grounded narrative observations
        const takeaways = [];
        const curLabel = formatMonthLabel(monthKey);
        const prevLabel = formatMonthLabel(prevKey);

        // 1. Biggest MoM increase category
        const biggestIncrease = [...categoryComparison]
            .filter((c) => c.delta > 0 && c.previous > 0)
            .sort((a, b) => b.delta - a.delta)[0];
        if (biggestIncrease) {
            takeaways.push({
                tone: biggestIncrease.deltaPct >= 15 ? 'warning' : 'neutral',
                icon: 'trending-up',
                title: `${biggestIncrease.meta.label} rose ${Math.abs(biggestIncrease.deltaPct).toFixed(0)}% vs ${formatMonthLabel(prevKey, { short: true })}`,
                detail: `You spent ${formatIDR(biggestIncrease.current)} on ${biggestIncrease.meta.label.toLowerCase()} in ${curLabel}, up ${formatIDR(biggestIncrease.delta)} from ${formatIDR(biggestIncrease.previous)} in ${prevLabel}.`,
                prompt: `How much did I spend on ${biggestIncrease.meta.label.toLowerCase()} this month?`,
            });
        }

        // 2. Highest category share
        if (current.categoryBreakdown.length > 0) {
            const top = current.categoryBreakdown[0];
            takeaways.push({
                tone: 'info',
                icon: 'pie-chart',
                title: `${top.meta.label} accounts for ${top.share.toFixed(0)}% of monthly spending`,
                detail: `With ${formatIDR(top.amount)} across ${top.count} transaction${top.count === 1 ? '' : 's'}, it is your largest outflow category in ${curLabel}.`,
                prompt: `Which category should I reduce?`,
            });
        }

        // 3. Exceeded or warning budget
        const exceeded = budgets.items.find((b) => b.status.key === 'exceeded');
        const warning = budgets.items.find((b) => b.status.key === 'warning');
        if (exceeded) {
            takeaways.push({
                tone: 'negative',
                icon: 'alert-circle',
                title: `${exceeded.meta.label} budget exceeded by ${formatIDR(Math.abs(exceeded.remaining))}`,
                detail: `Spent ${formatIDR(exceeded.spent)} against a ${formatIDR(exceeded.limit)} limit (${exceeded.status.pct.toFixed(0)}% utilization).`,
                prompt: 'Which category should I reduce?',
            });
        } else if (warning) {
            takeaways.push({
                tone: 'warning',
                icon: 'alert-triangle',
                title: `You have used ${warning.status.pct.toFixed(0)}% of your ${warning.meta.label} budget`,
                detail: `${formatIDR(warning.remaining)} remains before reaching your ${formatIDR(warning.limit)} monthly limit.`,
                prompt: `How much did I spend on ${warning.meta.label.toLowerCase()} this month?`,
            });
        }

        // 4. Savings performance
        if (current.income > 0) {
            const diffTarget = current.net - state.savingsTarget;
            takeaways.push({
                tone: current.net >= state.savingsTarget ? 'positive' : 'warning',
                icon: 'piggy-bank',
                title: current.net >= state.savingsTarget
                    ? `Savings rate reached ${current.savingsRate.toFixed(1)}% (above goal)`
                    : `Net savings is ${formatIDR(Math.abs(diffTarget))} below your target`,
                detail: `Net cash flow for ${curLabel} is ${formatIDR(current.net, { signed: true })} compared to your ${formatIDR(state.savingsTarget)} monthly savings goal.`,
                prompt: 'How much money can I save this month?',
            });
        }

        return {
            monthKey,
            prevKey,
            current,
            prev,
            budgets,
            expenseDelta,
            expenseDeltaPct,
            incomeDelta,
            incomeDeltaPct,
            categoryComparison,
            outliers,
            avgNonFixed,
            takeaways: takeaways.slice(0, 4),
        };
    }

    function getAllExpenseCategoriesInUse() {
        const ids = new Set(EXPENSE_CATEGORIES.map((c) => c.id));
        state.transactions.filter((t) => t.type === 'expense').forEach((t) => ids.add(t.category));
        return Array.from(ids).map((id) => CATEGORY_MAP[id] || { id, label: id, icon: 'tag', color: '#64748B' });
    }

    return {
        getState,
        subscribe,
        setActiveMonth,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        upsertBudget,
        deleteBudget,
        setSavingsTarget,
        appendChatMessage,
        clearChatHistory,
        resetDemoData,
        getAvailableMonths,
        getTransactionsForMonth,
        getMonthSummary,
        getBudgetStatuses,
        getInsights,
        getAllExpenseCategoriesInUse,
    };
}
