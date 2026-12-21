import { CATEGORY_MAP } from './constants.js';
import {
    formatDateDayMonth,
    formatIDR,
    formatMonthLabel,
    getPreviousMonthKey,
} from './format.js';

const MONTH_NAMES = {
    january: '01', jan: '01',
    february: '02', feb: '02',
    march: '03', mar: '03',
    april: '04', apr: '04',
    may: '05',
    june: '06', jun: '06',
    july: '07', jul: '07',
    august: '08', aug: '08',
    september: '09', sep: '09', sept: '09',
    october: '10', oct: '10',
    november: '11', nov: '11',
    december: '12', dec: '12',
};

const CATEGORY_KEYWORDS = [
    { id: 'food', terms: ['food', 'dining', 'eat', 'meal', 'lunch', 'dinner', 'coffee', 'grocery', 'groceries', 'makan', 'kopi'] },
    { id: 'housing', terms: ['housing', 'rent', 'kost', 'bills', 'electricity', 'pln', 'wifi', 'internet', 'utilities'] },
    { id: 'transport', terms: ['transport', 'transportation', 'commute', 'mrt', 'goride', 'gocar', 'grab', 'fuel', 'gas', 'bensin'] },
    { id: 'shopping', terms: ['shopping', 'shop', 'clothes', 'shirt', 'belanja', 'order', 'marketplace'] },
    { id: 'entertainment', terms: ['entertainment', 'movie', 'cinema', 'concert', 'music', 'netflix', 'spotify', 'hangout', 'fun'] },
    { id: 'health', terms: ['health', 'medical', 'pharmacy', 'vitamin', 'clinic', 'gym', 'haircut', 'grooming'] },
    { id: 'education', terms: ['education', 'course', 'book', 'tuition', 'study', 'class'] },
];

function extractAmount(query) {
    const q = query.toLowerCase();
    // Matches: Rp500.000, Rp 500,000, 500rb, 500k, 1.2jt, 1,5 juta, 500000
    const jutaMatch = q.match(/(\d+(?:[.,]\d+)?)\s*(?:jt|juta|m\b)/);
    if (jutaMatch) {
        return Math.round(parseFloat(jutaMatch[1].replace(',', '.')) * 1_000_000);
    }
    const rbMatch = q.match(/(\d+(?:[.,]\d+)?)\s*(?:rb|ribu|k\b)/);
    if (rbMatch) {
        return Math.round(parseFloat(rbMatch[1].replace(',', '.')) * 1_000);
    }
    const rpMatch = q.match(/rp\.?\s*([\d.,]+)/);
    if (rpMatch) {
        const cleaned = rpMatch[1].replace(/[.,]/g, '');
        const num = Number(cleaned);
        if (Number.isFinite(num) && num > 0) return num;
    }
    const rawNum = q.match(/\b(\d{4,9})\b/);
    if (rawNum) return Number(rawNum[1]);
    return null;
}

function extractMonths(query, activeMonth) {
    const q = query.toLowerCase();
    const found = [];
    const defaultYear = activeMonth.slice(0, 4);

    // Match explicit month + optional year
    const regex = /\b(january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec)(?:\s+(\d{4}))?\b/g;
    let m;
    while ((m = regex.exec(q)) !== null) {
        const monthNum = MONTH_NAMES[m[1]];
        const year = m[2] || defaultYear;
        const key = `${year}-${monthNum}`;
        if (!found.includes(key)) found.push(key);
    }
    return found;
}

function extractCategory(query) {
    const q = query.toLowerCase();
    for (const entry of CATEGORY_KEYWORDS) {
        if (entry.terms.some((term) => new RegExp(`\\b${term}\\b`, 'i').test(q))) {
            return entry.id;
        }
    }
    return null;
}

function classifyIntent(query, activeMonth) {
    const q = query.toLowerCase();
    const months = extractMonths(query, activeMonth);
    const category = extractCategory(query);
    const amount = extractAmount(query);

    // Detect explicitly out-of-scope questions (stocks, crypto, tax, investments advice)
    if (/\b(crypto|bitcoin|btc|eth|stock|saham|forex|loan interest|tax return|pajak|credit score|mortgage)\b/.test(q)) {
        return { intent: 'out_of_scope', confidence: 'high', months, category, amount };
    }

    if (/\b(afford|buy|purchase|spend.*worth|enough money|can i get|beli|mampu)\b/.test(q) && (amount !== null || /\bafford\b/.test(q))) {
        return { intent: 'affordability_check', confidence: 'high', months, category, amount: amount || 500000 };
    }

    if (/\b(compare|comparison|versus|vs|difference between|between)\b/.test(q) && months.length >= 2) {
        return { intent: 'month_comparison', confidence: 'high', months, category, amount };
    }

    if (/\b(compare|comparison|last month|previous month|mom)\b/.test(q)) {
        return { intent: 'month_comparison', confidence: 'medium', months, category, amount };
    }

    if (/\b(why|higher|increase|rose|more this month|spike|went up)\b/.test(q)) {
        return { intent: 'spending_increase_explanation', confidence: 'high', months, category, amount };
    }

    if (/\b(reduce|cut|save on|overspend|overspending|exceed|exceeded|highest|biggest|most expensive)\b/.test(q)) {
        return { intent: 'reduction_recommendation', confidence: 'high', months, category, amount };
    }

    if (/\b(save|saving|savings|leftover|unspent|remaining cash|savings rate|target)\b/.test(q)) {
        return { intent: 'savings_projection', confidence: 'high', months, category, amount };
    }

    if (category) {
        return { intent: 'category_spending', confidence: 'high', months, category, amount };
    }

    if (/\b(budget|budgets|limit|utilization)\b/.test(q)) {
        return { intent: 'budget_overview', confidence: 'medium', months, category, amount };
    }

    if (/\b(balance|total|summary|overview|income|expense|expenses|spent|spend)\b/.test(q)) {
        return { intent: 'monthly_summary', confidence: 'medium', months, category, amount };
    }

    return { intent: 'unknown', confidence: 'low', months, category, amount };
}

export function runSimulatedRagQuery(rawQuery, store) {
    const query = (rawQuery || '').trim();
    const state = store.getState();
    const activeMonth = state.activeMonth;
    const availableMonths = store.getAvailableMonths();
    const parsed = classifyIntent(query, activeMonth);

    // Check if user requested a month that has no transaction records
    const missingMonths = parsed.months.filter((mk) => !availableMonths.includes(mk));
    if (missingMonths.length > 0 && parsed.intent !== 'out_of_scope') {
        const missingList = missingMonths.map((mk) => formatMonthLabel(mk)).join(', ');
        const availList = availableMonths.map((mk) => formatMonthLabel(mk, { short: true })).join(', ');
        return {
            intent: 'missing_period',
            confidence: 'high',
            answer: `I don't have transaction records for **${missingList}** in your local ledger, so I can't calculate exact figures for that period without inventing numbers.\n\nAvailable periods right now: **${availList}**. Try asking about one of those months instead.`,
            highlights: [],
            sources: [
                { label: 'Indexed date coverage', value: `${availableMonths.length} months (${availList})` },
                { label: 'Requested period', value: missingList },
            ],
            evidenceRecords: [],
        };
    }

    const targetMonth = parsed.months[0] || activeMonth;
    const prevMonth = getPreviousMonthKey(targetMonth);

    switch (parsed.intent) {
        case 'category_spending': {
            const catId = parsed.category;
            const catMeta = CATEGORY_MAP[catId] || { label: catId };
            const cur = store.getMonthSummary(targetMonth);
            const prev = store.getMonthSummary(prevMonth);
            const budget = store.getBudgetStatuses(targetMonth).items.find((b) => b.category === catId);
            const matching = cur.expenseTxs
                .filter((t) => t.category === catId)
                .sort((a, b) => b.date.localeCompare(a.date));
            const total = cur.categoryTotals[catId] || 0;
            const prevTotal = prev.categoryTotals[catId] || 0;
            const delta = total - prevTotal;
            const share = cur.expenses > 0 ? (total / cur.expenses) * 100 : 0;

            let momText = prevTotal > 0
                ? `${delta >= 0 ? 'up' : 'down'} **${formatIDR(Math.abs(delta))}** (${Math.abs((delta / prevTotal) * 100).toFixed(1)}%) compared to ${formatMonthLabel(prevMonth)}`
                : `with no recorded spending in ${formatMonthLabel(prevMonth)}`;

            let budgetText = '';
            if (budget) {
                budgetText = budget.remaining >= 0
                    ? ` You have **${formatIDR(budget.remaining)}** left in your **${formatIDR(budget.limit)}** ${catMeta.label} budget (${budget.status.pct.toFixed(0)}% used — ${budget.status.label}).`
                    : ` This exceeds your **${formatIDR(budget.limit)}** budget by **${formatIDR(Math.abs(budget.remaining))}** (${budget.status.pct.toFixed(0)}% used).`;
            }

            const topTx = [...matching].sort((a, b) => b.amount - a.amount)[0];
            const topNote = topTx
                ? `\n\nLargest single entry: **${topTx.name}** (${formatIDR(topTx.amount)} on ${formatDateDayMonth(topTx.date)}).`
                : '';

            return {
                intent: 'category_spending',
                confidence: parsed.confidence,
                answer: `In **${formatMonthLabel(targetMonth)}**, you spent **${formatIDR(total)}** on **${catMeta.label}** across **${matching.length}** transaction${matching.length === 1 ? '' : 's'} — **${share.toFixed(1)}%** of your total monthly spending, ${momText}.${budgetText}${topNote}`,
                highlights: [
                    { label: `${catMeta.label} spent`, value: formatIDR(total), tone: 'neutral' },
                    { label: 'Share of expenses', value: `${share.toFixed(1)}%`, tone: 'neutral' },
                    { label: budget ? 'Budget status' : 'MoM change', value: budget ? `${budget.status.pct.toFixed(0)}% (${budget.status.label})` : formatIDR(delta, { signed: true }), tone: budget ? (budget.status.key === 'exceeded' ? 'negative' : budget.status.key === 'warning' ? 'warning' : 'positive') : 'neutral' },
                ],
                sources: [
                    { label: `${catMeta.label} transactions (${formatMonthLabel(targetMonth, { short: true })})`, value: `${matching.length} record${matching.length === 1 ? '' : 's'}` },
                    ...(budget ? [{ label: `Budget limit`, value: `${catMeta.label}: ${formatIDR(budget.limit)}` }] : []),
                    { label: `Previous month comparison`, value: `${formatMonthLabel(prevMonth, { short: true })}: ${formatIDR(prevTotal)}` },
                ],
                evidenceRecords: matching.slice(0, 6).map((t) => ({
                    date: formatDateDayMonth(t.date),
                    name: t.name,
                    category: catMeta.label,
                    amount: formatIDR(-t.amount),
                })),
            };
        }

        case 'spending_increase_explanation': {
            const insights = store.getInsights(targetMonth);
            const curLabel = formatMonthLabel(targetMonth);
            const prevLabel = formatMonthLabel(prevMonth);
            const diff = insights.expenseDelta;
            const increases = insights.categoryComparison.filter((c) => c.delta > 0).sort((a, b) => b.delta - a.delta);
            const decreases = insights.categoryComparison.filter((c) => c.delta < 0).sort((a, b) => a.delta - b.delta);

            if (insights.prev.expenses === 0) {
                return {
                    intent: 'spending_increase_explanation',
                    confidence: 'medium',
                    answer: `I don't have baseline expense records for **${prevLabel}** to explain a change. In **${curLabel}**, total recorded expenses are **${formatIDR(insights.current.expenses)}**.`,
                    highlights: [{ label: `${curLabel} expenses`, value: formatIDR(insights.current.expenses), tone: 'neutral' }],
                    sources: [{ label: 'Transactions analyzed', value: `${insights.current.expenseTxs.length} records in ${curLabel}` }],
                    evidenceRecords: [],
                };
            }

            const pct = Math.abs((diff / insights.prev.expenses) * 100).toFixed(1);
            let answer;
            if (diff > 0) {
                const topDrivers = increases.slice(0, 2)
                    .map((c) => `**${c.meta.label}** (${formatIDR(c.delta, { signed: true })}${c.deltaPct !== null ? `, +${c.deltaPct.toFixed(0)}%` : ''})`)
                    .join(' and ');
                const offsetNote = decreases.length > 0
                    ? ` This was partially offset by lower **${decreases[0].meta.label}** spending (${formatIDR(decreases[0].delta, { signed: true })}).`
                    : '';
                answer = `Your expenses in **${curLabel}** are **${formatIDR(insights.current.expenses)}**, which is **${formatIDR(diff)} (+${pct}%) higher** than **${prevLabel}** (${formatIDR(insights.prev.expenses)}).\n\nThe main drivers were ${topDrivers}.${offsetNote}`;
            } else if (diff < 0) {
                answer = `Good news — your expenses in **${curLabel}** are actually **${formatIDR(Math.abs(diff))} (-${pct}%) lower** than **${prevLabel}** (${formatIDR(insights.current.expenses)} vs ${formatIDR(insights.prev.expenses)}).`;
            } else {
                answer = `Your expenses in **${curLabel}** are identical to **${prevLabel}** at **${formatIDR(insights.current.expenses)}**.`;
            }

            const topCat = increases[0]?.category;
            const evidence = topCat
                ? insights.current.expenseTxs
                    .filter((t) => t.category === topCat)
                    .sort((a, b) => b.amount - a.amount)
                    .slice(0, 5)
                : insights.current.expenseTxs.slice(0, 5);

            return {
                intent: 'spending_increase_explanation',
                confidence: parsed.confidence,
                answer,
                highlights: [
                    { label: `${formatMonthLabel(targetMonth, { short: true })} expenses`, value: formatIDR(insights.current.expenses), tone: 'neutral' },
                    { label: `${formatMonthLabel(prevMonth, { short: true })} expenses`, value: formatIDR(insights.prev.expenses), tone: 'neutral' },
                    { label: 'Net change', value: `${formatIDR(diff, { signed: true })} (${diff >= 0 ? '+' : '-'}${pct}%)`, tone: diff > 0 ? 'negative' : 'positive' },
                ],
                sources: [
                    { label: `Current month expenses (${formatMonthLabel(targetMonth, { short: true })})`, value: `${insights.current.expenseTxs.length} records` },
                    { label: `Previous month expenses (${formatMonthLabel(prevMonth, { short: true })})`, value: `${insights.prev.expenseTxs.length} records` },
                    { label: 'Category diffs evaluated', value: `${insights.categoryComparison.length} categories` },
                ],
                evidenceRecords: evidence.map((t) => ({
                    date: formatDateDayMonth(t.date),
                    name: t.name,
                    category: CATEGORY_MAP[t.category]?.label || t.category,
                    amount: formatIDR(-t.amount),
                })),
            };
        }

        case 'affordability_check': {
            const amount = parsed.amount;
            const cur = store.getMonthSummary(activeMonth);
            const budgets = store.getBudgetStatuses(activeMonth);
            const unspentCash = cur.net;
            const surplusAboveGoal = unspentCash - cur.savingsTarget;
            const remainingBudget = budgets.remainingBudget;
            const balanceAfter = cur.totalBalance - amount;

            let verdict;
            let tone;
            if (amount <= surplusAboveGoal && amount > 0) {
                verdict = `Yes, you can comfortably afford **${formatIDR(amount)}** this month without dipping into your savings target.`;
                tone = 'positive';
            } else if (amount <= unspentCash && unspentCash > 0) {
                const shortfall = amount - surplusAboveGoal;
                verdict = `You can cover **${formatIDR(amount)}** from this month's cash flow, though it would cut **${formatIDR(shortfall)}** into your **${formatIDR(cur.savingsTarget)}** savings goal.`;
                tone = 'warning';
            } else if (amount <= cur.totalBalance) {
                verdict = `I'd recommend waiting. **${formatIDR(amount)}** exceeds your unspent monthly cash flow (**${formatIDR(unspentCash)}**), so paying now would draw from your existing balance (reducing it to **${formatIDR(balanceAfter)}**).`;
                tone = 'negative';
            } else {
                verdict = `No — **${formatIDR(amount)}** exceeds your current total balance of **${formatIDR(cur.totalBalance)}**.`;
                tone = 'negative';
            }

            const detail = `\n\nIn **${formatMonthLabel(activeMonth)}**: income is **${formatIDR(cur.income)}**, expenses are **${formatIDR(cur.expenses)}**, leaving **${formatIDR(unspentCash)}** unspent cash (**${formatIDR(Math.max(0, surplusAboveGoal))}** above your savings target). Remaining planned budget across categories is **${formatIDR(remainingBudget)}**.`;

            return {
                intent: 'affordability_check',
                confidence: parsed.confidence,
                answer: verdict + detail,
                highlights: [
                    { label: 'Unspent cash', value: formatIDR(unspentCash), tone: unspentCash >= amount ? 'positive' : 'negative' },
                    { label: 'Above savings goal', value: formatIDR(surplusAboveGoal, { signed: true }), tone: surplusAboveGoal >= amount ? 'positive' : 'warning' },
                    { label: 'Balance after', value: formatIDR(balanceAfter), tone: balanceAfter >= 0 ? 'neutral' : 'negative' },
                ],
                sources: [
                    { label: `Monthly cash flow (${formatMonthLabel(activeMonth, { short: true })})`, value: `${cur.transactions.length} records` },
                    { label: 'Monthly savings goal', value: formatIDR(cur.savingsTarget) },
                    { label: 'Combined budget remaining', value: formatIDR(remainingBudget) },
                    { label: 'Proposed purchase', value: formatIDR(amount) },
                ],
                evidenceRecords: [
                    { date: formatMonthLabel(activeMonth, { short: true }), name: 'Total Balance', category: 'Account', amount: formatIDR(cur.totalBalance) },
                    { date: formatMonthLabel(activeMonth, { short: true }), name: 'Monthly Income', category: 'Summary', amount: formatIDR(cur.income, { signed: true }) },
                    { date: formatMonthLabel(activeMonth, { short: true }), name: 'Monthly Expenses', category: 'Summary', amount: formatIDR(-cur.expenses) },
                    { date: formatMonthLabel(activeMonth, { short: true }), name: 'Savings Target', category: 'Goal', amount: formatIDR(cur.savingsTarget) },
                ],
            };
        }

        case 'reduction_recommendation': {
            const budgets = store.getBudgetStatuses(targetMonth);
            const insights = store.getInsights(targetMonth);
            const overBudget = budgets.items.filter((b) => b.status.key === 'exceeded');
            const nearLimit = budgets.items.filter((b) => b.status.key === 'warning');
            const discretionaryIncrease = insights.categoryComparison
                .filter((c) => c.category !== 'housing' && c.delta > 0)
                .sort((a, b) => b.delta - a.delta);

            const recommendations = [];
            if (overBudget.length > 0) {
                const top = overBudget[0];
                recommendations.push(`**${top.meta.label}** is your top priority: it exceeded its **${formatIDR(top.limit)}** budget by **${formatIDR(Math.abs(top.remaining))}** (${top.status.pct.toFixed(0)}% used).`);
            }
            if (nearLimit.length > 0) {
                const next = nearLimit[0];
                recommendations.push(`Watch **${next.meta.label}**: you've used **${next.status.pct.toFixed(0)}%** (${formatIDR(next.spent)} of ${formatIDR(next.limit)}), leaving only **${formatIDR(next.remaining)}**.`);
            }
            if (discretionaryIncrease.length > 0 && discretionaryIncrease[0].category !== overBudget[0]?.category) {
                const inc = discretionaryIncrease[0];
                recommendations.push(`**${inc.meta.label}** jumped **${formatIDR(inc.delta, { signed: true })}** compared to ${formatMonthLabel(prevMonth)}, making it a strong candidate for quick savings.`);
            }

            const answer = recommendations.length > 0
                ? `Based on your **${formatMonthLabel(targetMonth)}** budgets and month-over-month trends, here is where trimming spending will help most:\n\n- ${recommendations.join('\n- ')}`
                : `All your budgeted categories are currently within healthy limits (< 80% used) for **${formatMonthLabel(targetMonth)}**.`;

            const focusCats = new Set([
                ...overBudget.map((b) => b.category),
                ...nearLimit.slice(0, 1).map((b) => b.category),
            ]);
            const evidence = insights.current.expenseTxs
                .filter((t) => focusCats.has(t.category))
                .sort((a, b) => b.amount - a.amount)
                .slice(0, 5);

            return {
                intent: 'reduction_recommendation',
                confidence: parsed.confidence,
                answer,
                highlights: [
                    { label: 'Exceeded budgets', value: String(overBudget.length), tone: overBudget.length > 0 ? 'negative' : 'positive' },
                    { label: 'Warning budgets', value: String(nearLimit.length), tone: nearLimit.length > 0 ? 'warning' : 'neutral' },
                    { label: 'Total overspent', value: formatIDR(overBudget.reduce((s, b) => s + Math.abs(b.remaining), 0)), tone: overBudget.length > 0 ? 'negative' : 'positive' },
                ],
                sources: [
                    { label: `Budget utilization (${formatMonthLabel(targetMonth, { short: true })})`, value: `${budgets.items.length} categories` },
                    { label: 'MoM comparison window', value: `${formatMonthLabel(prevMonth, { short: true })} → ${formatMonthLabel(targetMonth, { short: true })}` },
                    { label: 'Flagged high-usage transactions', value: `${evidence.length} shown` },
                ],
                evidenceRecords: evidence.map((t) => ({
                    date: formatDateDayMonth(t.date),
                    name: t.name,
                    category: CATEGORY_MAP[t.category]?.label || t.category,
                    amount: formatIDR(-t.amount),
                })),
            };
        }

        case 'savings_projection': {
            const cur = store.getMonthSummary(targetMonth);
            const targetGap = cur.net - cur.savingsTarget;
            const statusText = cur.net >= cur.savingsTarget
                ? `You are **${formatIDR(targetGap)} above** your **${formatIDR(cur.savingsTarget)}** savings goal.`
                : `You are **${formatIDR(Math.abs(targetGap))} short** of your **${formatIDR(cur.savingsTarget)}** savings goal.`;

            return {
                intent: 'savings_projection',
                confidence: parsed.confidence,
                answer: `Based on your current **${formatMonthLabel(targetMonth)}** ledger, you can save **${formatIDR(Math.max(0, cur.net))}** this month (**${cur.savingsRate.toFixed(1)}%** savings rate).\n\nThat equals **${formatIDR(cur.income)}** income minus **${formatIDR(cur.expenses)}** expenses. ${statusText}`,
                highlights: [
                    { label: 'Projected savings', value: formatIDR(cur.net), tone: cur.net >= 0 ? 'positive' : 'negative' },
                    { label: 'Savings rate', value: `${cur.savingsRate.toFixed(1)}%`, tone: cur.savingsRate >= 20 ? 'positive' : 'warning' },
                    { label: 'Goal variance', value: formatIDR(targetGap, { signed: true }), tone: targetGap >= 0 ? 'positive' : 'warning' },
                ],
                sources: [
                    { label: `Income entries (${formatMonthLabel(targetMonth, { short: true })})`, value: `${cur.incomeTxs.length} records` },
                    { label: `Expense entries (${formatMonthLabel(targetMonth, { short: true })})`, value: `${cur.expenseTxs.length} records` },
                    { label: 'Configured savings target', value: formatIDR(cur.savingsTarget) },
                ],
                evidenceRecords: [
                    ...cur.incomeTxs.map((t) => ({
                        date: formatDateDayMonth(t.date),
                        name: t.name,
                        category: CATEGORY_MAP[t.category]?.label || t.category,
                        amount: formatIDR(t.amount, { signed: true }),
                    })),
                    {
                        date: formatMonthLabel(targetMonth, { short: true }),
                        name: 'Combined Expenses',
                        category: `${cur.expenseTxs.length} entries`,
                        amount: formatIDR(-cur.expenses),
                    },
                ],
            };
        }

        case 'month_comparison': {
            let mA;
            let mB;
            if (parsed.months.length >= 2) {
                const sorted = [...parsed.months].sort();
                mA = sorted[0];
                mB = sorted[1];
            } else {
                mB = targetMonth;
                mA = prevMonth;
            }
            const sumA = store.getMonthSummary(mA);
            const sumB = store.getMonthSummary(mB);
            const diffExp = sumB.expenses - sumA.expenses;
            const pctExp = sumA.expenses > 0 ? (diffExp / sumA.expenses) * 100 : 0;
            const diffInc = sumB.income - sumA.income;

            const cats = Array.from(new Set([...Object.keys(sumA.categoryTotals), ...Object.keys(sumB.categoryTotals)]));
            const catDiffs = cats
                .map((cat) => ({
                    cat,
                    label: CATEGORY_MAP[cat]?.label || cat,
                    a: sumA.categoryTotals[cat] || 0,
                    b: sumB.categoryTotals[cat] || 0,
                    diff: (sumB.categoryTotals[cat] || 0) - (sumA.categoryTotals[cat] || 0),
                }))
                .sort((x, y) => Math.abs(y.diff) - Math.abs(x.diff));

            const topChanges = catDiffs
                .filter((c) => c.diff !== 0)
                .slice(0, 3)
                .map((c) => `**${c.label}**: ${formatIDR(c.a)} → ${formatIDR(c.b)} (${formatIDR(c.diff, { signed: true })})`);

            return {
                intent: 'month_comparison',
                confidence: parsed.confidence,
                answer: `Comparing **${formatMonthLabel(mA)}** to **${formatMonthLabel(mB)}**:\n\nTotal expenses moved from **${formatIDR(sumA.expenses)}** to **${formatIDR(sumB.expenses)}** (**${formatIDR(diffExp, { signed: true })}**, ${diffExp >= 0 ? '+' : ''}${pctExp.toFixed(1)}%). Income changed by **${formatIDR(diffInc, { signed: true })}** (${formatIDR(sumA.income)} → ${formatIDR(sumB.income)}).\n\nLargest category shifts:\n- ${topChanges.join('\n- ') || 'No category differences recorded.'}`,
                highlights: [
                    { label: `${formatMonthLabel(mA, { short: true })} spend`, value: formatIDR(sumA.expenses), tone: 'neutral' },
                    { label: `${formatMonthLabel(mB, { short: true })} spend`, value: formatIDR(sumB.expenses), tone: 'neutral' },
                    { label: 'Expense delta', value: `${formatIDR(diffExp, { signed: true })}`, tone: diffExp > 0 ? 'negative' : 'positive' },
                ],
                sources: [
                    { label: `${formatMonthLabel(mA, { short: true })} ledger`, value: `${sumA.transactions.length} records` },
                    { label: `${formatMonthLabel(mB, { short: true })} ledger`, value: `${sumB.transactions.length} records` },
                    { label: 'Categories compared', value: `${cats.length} categories` },
                ],
                evidenceRecords: catDiffs.slice(0, 5).map((c) => ({
                    date: `${formatMonthLabel(mA, { short: true })}→${formatMonthLabel(mB, { short: true })}`,
                    name: c.label,
                    category: `${formatIDR(c.a)} → ${formatIDR(c.b)}`,
                    amount: formatIDR(c.diff, { signed: true }),
                })),
            };
        }

        case 'budget_overview':
        case 'monthly_summary': {
            const cur = store.getMonthSummary(targetMonth);
            const budgets = store.getBudgetStatuses(targetMonth);
            const exceededNames = budgets.items.filter((b) => b.status.key === 'exceeded').map((b) => b.meta.label);
            const budgetLine = budgets.items.length > 0
                ? `You have used **${budgets.overallPct.toFixed(1)}%** of your **${formatIDR(budgets.totalLimit)}** combined budget (${formatIDR(budgets.remainingBudget)} remaining).` +
                  (exceededNames.length ? ` Exceeded: **${exceededNames.join(', ')}**.` : ' Every category is within its limit.')
                : 'No monthly budgets are currently configured.';

            return {
                intent: parsed.intent,
                confidence: parsed.confidence,
                answer: `Here is your **${formatMonthLabel(targetMonth)}** snapshot:\n\n- Income: **${formatIDR(cur.income)}**\n- Expenses: **${formatIDR(cur.expenses)}**\n- Net cash flow: **${formatIDR(cur.net, { signed: true })}** (${cur.savingsRate.toFixed(1)}% savings rate)\n- Total balance: **${formatIDR(cur.totalBalance)}**\n\n${budgetLine}`,
                highlights: [
                    { label: 'Income', value: formatIDR(cur.income), tone: 'positive' },
                    { label: 'Expenses', value: formatIDR(cur.expenses), tone: 'negative' },
                    { label: 'Total Balance', value: formatIDR(cur.totalBalance), tone: 'neutral' },
                ],
                sources: [
                    { label: `Ledger entries (${formatMonthLabel(targetMonth, { short: true })})`, value: `${cur.transactions.length} records` },
                    { label: 'Configured budgets', value: `${budgets.items.length} categories` },
                ],
                evidenceRecords: budgets.items.slice(0, 5).map((b) => ({
                    date: `${b.status.pct.toFixed(0)}%`,
                    name: b.meta.label,
                    category: `Limit ${formatIDR(b.limit)}`,
                    amount: formatIDR(b.spent),
                })),
            };
        }

        case 'out_of_scope': {
            return {
                intent: 'out_of_scope',
                confidence: 'high',
                answer: `I'm a simulated local RAG assistant restricted to your **personal transaction and budget records**. I don't have access to live market prices, investment advice, tax filings, or external financial APIs.\n\nTry asking about your spending by category, budget limits, affordability for a purchase, or month-over-month comparisons.`,
                highlights: [],
                sources: [
                    { label: 'Query scope check', value: 'External financial data unavailable' },
                    { label: 'Local data available', value: `${state.transactions.length} transactions, ${state.budgets.length} budgets` },
                ],
                evidenceRecords: [],
            };
        }

        default: {
            const avail = availableMonths.map((mk) => formatMonthLabel(mk, { short: true })).join(', ');
            return {
                intent: 'unknown',
                confidence: 'low',
                answer: `I couldn't map that question to a supported local query template. Because this assistant only answers from your indexed ledger (no external LLM), I won't guess or fabricate figures.\n\nTry asking something specific about your **${avail}** records — for example: *"How much did I spend on food this month?"*, *"Can I afford Rp500.000?"*, or *"Compare November and December."*`,
                highlights: [],
                sources: [
                    { label: 'Supported intents', value: 'Category spend, MoM diff, affordability, budgets, savings' },
                    { label: 'Available records', value: `${state.transactions.length} transactions` },
                ],
                evidenceRecords: [],
            };
        }
    }
}
