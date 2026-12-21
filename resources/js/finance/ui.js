import {
    CATEGORY_MAP,
    EXPENSE_CATEGORIES,
    INCOME_CATEGORIES,
    SUGGESTED_PROMPTS,
    VIEW_META,
} from './constants.js';
import {
    escapeHtml,
    formatDateShort,
    formatIDR,
    formatMonthLabel,
    getMonthKey,
    getPreviousMonthKey,
} from './format.js';
import { refreshIcons } from './icons.js';

function renderSafeMarkdown(rawText) {
    const escaped = escapeHtml(rawText);
    const lines = escaped.split('\n');
    const blocks = [];
    let listItems = [];

    const formatInline = (text) =>
        text
            .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-ink">$1</strong>')
            .replace(/\*(.+?)\*/g, '<em class="italic">$1</em>');

    const flushList = () => {
        if (listItems.length > 0) {
            blocks.push(
                `<ul class="list-disc pl-5 space-y-1 text-ink-secondary">${listItems
                    .map((li) => `<li>${formatInline(li)}</li>`)
                    .join('')}</ul>`
            );
            listItems = [];
        }
    };

    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('- ')) {
            listItems.push(trimmed.slice(2));
        } else {
            flushList();
            if (trimmed === '') {
                continue;
            }
            blocks.push(`<p class="leading-relaxed">${formatInline(trimmed)}</p>`);
        }
    }
    flushList();
    return blocks.join('');
}

function deltaBadgeHtml(current, previous, { invertColor = false, prevLabel = 'prev' } = {}) {
    if (previous <= 0) {
        return `<span class="text-ink-muted">No ${escapeHtml(prevLabel)} data</span>`;
    }
    const diff = current - previous;
    const pct = (diff / previous) * 100;
    if (diff === 0) {
        return `<span class="text-ink-muted">Flat vs ${escapeHtml(prevLabel)}</span>`;
    }
    const isUp = diff > 0;
    const good = invertColor ? !isUp : isUp;
    const colorClass = good ? 'text-positive' : 'text-negative';
    const arrow = isUp ? '↑' : '↓';
    return `<span class="font-semibold ${colorClass}">${arrow} ${Math.abs(pct).toFixed(1)}%</span> <span class="text-ink-muted">vs ${escapeHtml(prevLabel)}</span>`;
}

export function createUI(store, charts) {
    const els = {
        pageTitle: document.getElementById('page-title'),
        pageSubtitle: document.getElementById('page-subtitle'),
        monthSelect: document.getElementById('month-select'),
        monthPrev: document.getElementById('month-prev-btn'),
        monthNext: document.getElementById('month-next-btn'),
        headerAction: document.getElementById('header-primary-action'),
        headerActionLabel: document.getElementById('header-primary-label'),
        sidebarTxCount: document.getElementById('sidebar-tx-count'),
        sidebarBudgetAlert: document.getElementById('sidebar-budget-alert'),
        toastContainer: document.getElementById('toast-container'),
    };

    function showToast(message, tone = 'success') {
        const iconMap = {
            success: { icon: 'check-circle-2', color: 'text-positive', bg: 'border-positive-border' },
            error: { icon: 'alert-circle', color: 'text-negative', bg: 'border-negative-border' },
            info: { icon: 'info', color: 'text-accent', bg: 'border-accent-border' },
        };
        const cfg = iconMap[tone] || iconMap.success;
        const el = document.createElement('div');
        el.className = `pointer-events-auto flex items-center gap-2.5 rounded-lg border ${cfg.bg} bg-surface px-3.5 py-2.5 shadow-popover text-xs font-medium text-ink transition-all duration-200`;
        el.setAttribute('role', 'status');
        el.innerHTML = `<i data-lucide="${cfg.icon}" class="h-4 w-4 shrink-0 ${cfg.color}"></i><span class="flex-1">${escapeHtml(message)}</span>`;
        els.toastContainer.appendChild(el);
        refreshIcons(el);

        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(6px)';
            setTimeout(() => el.remove(), 220);
        }, 3200);
    }

    function renderChrome(activeView) {
        const state = store.getState();
        const months = store.getAvailableMonths();
        const activeMonth = state.activeMonth;
        const meta = VIEW_META[activeView] || VIEW_META.overview;
        const monthLabel = formatMonthLabel(activeMonth);

        // Title & contextual subtitle
        els.pageTitle.textContent = meta.title;
        els.pageSubtitle.textContent =
            activeView === 'assistant'
                ? `${meta.subtitlePrefix} ${state.transactions.length} local records`
                : `${meta.subtitlePrefix} ${monthLabel}`;

        // Contextual primary action button
        els.headerAction.dataset.headerAction = meta.actionType;
        els.headerAction.innerHTML = `<i data-lucide="${meta.actionIcon}" class="h-4 w-4"></i><span class="hidden sm:inline">${escapeHtml(meta.actionLabel)}</span>`;
        els.headerAction.setAttribute('aria-label', meta.actionLabel);

        // Month selector options
        els.monthSelect.innerHTML = months
            .map(
                (mk) =>
                    `<option value="${escapeHtml(mk)}" ${mk === activeMonth ? 'selected' : ''}>${escapeHtml(formatMonthLabel(mk, { short: false }))}</option>`
            )
            .join('');

        const idx = months.indexOf(activeMonth);
        els.monthPrev.disabled = idx <= 0;
        els.monthNext.disabled = idx >= months.length - 1;

        // Sidebar counts
        const monthTxCount = store.getTransactionsForMonth(activeMonth).length;
        els.sidebarTxCount.textContent = String(monthTxCount);

        const budgets = store.getBudgetStatuses(activeMonth);
        if (budgets.exceededCount > 0) {
            els.sidebarBudgetAlert.textContent = `${budgets.exceededCount}!`;
            els.sidebarBudgetAlert.classList.remove('hidden');
        } else {
            els.sidebarBudgetAlert.classList.add('hidden');
        }

        // Active nav attributes
        document.querySelectorAll('[data-nav-trigger]').forEach((btn) => {
            if (btn.dataset.navTrigger === activeView) {
                btn.setAttribute('aria-current', 'page');
            } else {
                btn.removeAttribute('aria-current');
            }
        });

        // Visible view section
        ['overview', 'transactions', 'budgets', 'insights', 'assistant'].forEach((name) => {
            const section = document.getElementById(`view-${name}`);
            if (section) section.classList.toggle('hidden', name !== activeView);
        });
    }

    function renderOverview(cashflowMode) {
        const state = store.getState();
        const curKey = state.activeMonth;
        const prevKey = getPreviousMonthKey(curKey);
        const cur = store.getMonthSummary(curKey);
        const prev = store.getMonthSummary(prevKey);
        const budgets = store.getBudgetStatuses(curKey);
        const prevShort = formatMonthLabel(prevKey, { short: true });

        // Hero balance card
        document.getElementById('ov-total-balance').textContent = formatIDR(cur.totalBalance);
        const balanceBadge = document.getElementById('ov-balance-badge');
        const netPositive = cur.net >= 0;
        balanceBadge.className = `status-chip ${netPositive ? 'bg-positive-soft text-positive' : 'bg-negative-soft text-negative'}`;
        balanceBadge.innerHTML = `<i data-lucide="${netPositive ? 'trending-up' : 'trending-down'}" class="h-3.5 w-3.5"></i><span>${formatIDR(cur.net, { signed: true })} this mo</span>`;

        document.getElementById('ov-balance-context').textContent =
            `Opening ${formatIDR(state.openingBalance)} + net cash flow through ${formatMonthLabel(curKey, { short: true })}`;

        // Savings progress
        const saved = Math.max(0, cur.net);
        const goal = state.savingsTarget;
        const goalPct = goal > 0 ? Math.min(100, (saved / goal) * 100) : 100;
        const actualPct = goal > 0 ? Math.round((saved / goal) * 100) : 0;
        document.getElementById('ov-savings-ratio').textContent =
            goal > 0 ? `${actualPct}%` : 'No goal';
        const savingsBar = document.getElementById('ov-savings-bar');
        savingsBar.style.width = `${goalPct}%`;
        savingsBar.className = `h-full rounded-full transition-all duration-300 ${
            actualPct >= 100 ? 'bg-positive' : actualPct >= 60 ? 'bg-accent' : 'bg-warning'
        }`;
        document.getElementById('ov-savings-bar-wrap').setAttribute('aria-valuenow', String(Math.round(goalPct)));
        document.getElementById('ov-savings-actual').textContent = `${formatIDR(saved)} saved`;
        document.getElementById('ov-savings-target').textContent = `Goal: ${formatIDR(goal)}`;

        // Unified 3-metric panel
        document.getElementById('ov-income').textContent = formatIDR(cur.income);
        document.getElementById('ov-income-delta').innerHTML = deltaBadgeHtml(cur.income, prev.income, { prevLabel: prevShort });
        document.getElementById('ov-income-count').textContent = `${cur.incomeTxs.length} ${cur.incomeTxs.length === 1 ? 'entry' : 'entries'}`;

        document.getElementById('ov-expenses').textContent = formatIDR(cur.expenses);
        document.getElementById('ov-expenses-delta').innerHTML = deltaBadgeHtml(cur.expenses, prev.expenses, { invertColor: true, prevLabel: prevShort });
        document.getElementById('ov-expenses-count').textContent = `${cur.expenseTxs.length} ${cur.expenseTxs.length === 1 ? 'entry' : 'entries'}`;

        const remCashEl = document.getElementById('ov-remaining-cash');
        remCashEl.textContent = formatIDR(cur.net, { signed: cur.net < 0 });
        remCashEl.className = `mt-3 text-xl xl:text-[22px] font-bold tracking-tight tabular-nums ${cur.net >= 0 ? 'text-ink' : 'text-negative'}`;

        const budgetLeft = budgets.remainingBudget;
        const leftNote = document.getElementById('ov-budget-left-note');
        leftNote.textContent =
            budgets.totalLimit > 0
                ? budgetLeft >= 0
                    ? `Budget left: ${formatIDR(budgetLeft)}`
                    : `Over budget: ${formatIDR(Math.abs(budgetLeft))}`
                : 'No budgets set';
        leftNote.className = `font-medium tabular-nums ${budgetLeft >= 0 ? 'text-ink-secondary' : 'text-negative'}`;

        // Cash flow chart caption & mode tabs
        document.getElementById('ov-cashflow-caption').textContent =
            cashflowMode === 'cumulative'
                ? `Daily inflows, outflows, and running net balance in ${formatMonthLabel(curKey)}`
                : 'Monthly income versus expenses across all indexed periods';
        document.querySelectorAll('.cf-mode-btn').forEach((btn) => {
            const active = btn.dataset.cashflowMode === cashflowMode;
            btn.className = `cf-mode-btn rounded px-2.5 py-1 transition-colors ${
                active ? 'bg-surface text-ink shadow-card' : 'text-ink-muted hover:text-ink'
            }`;
            btn.setAttribute('aria-selected', String(active));
        });

        // Charts
        charts.renderCashFlow(document.getElementById('chart-cashflow'), store, cashflowMode);
        charts.renderOverviewCategories(document.getElementById('chart-overview-categories'), cur.categoryBreakdown);

        document.getElementById('ov-cat-caption').textContent = `Expense distribution for ${formatMonthLabel(curKey)}`;
        document.getElementById('ov-donut-total').textContent = formatIDR(cur.expenses);

        // Category legend
        const legendEl = document.getElementById('ov-category-legend');
        if (cur.categoryBreakdown.length === 0) {
            legendEl.innerHTML = `<p class="text-xs text-ink-muted text-center py-2">No expenses recorded in ${escapeHtml(formatMonthLabel(curKey))}.</p>`;
        } else {
            legendEl.innerHTML = cur.categoryBreakdown
                .slice(0, 6)
                .map(
                    (item) => `
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                            <span class="h-2.5 w-2.5 rounded-sm shrink-0" style="background-color: ${item.meta.color}"></span>
                            <span class="truncate text-ink-secondary">${escapeHtml(item.meta.label)}</span>
                        </div>
                        <div class="flex items-center gap-2 shrink-0 tabular-nums">
                            <span class="font-semibold text-ink">${escapeHtml(formatIDR(item.amount))}</span>
                            <span class="w-9 text-right text-[11px] text-ink-muted">${item.share.toFixed(0)}%</span>
                        </div>
                    </div>`
                )
                .join('');
        }

        // Recent transactions (top 6)
        document.getElementById('ov-recent-subtitle').textContent = `Latest entries in ${formatMonthLabel(curKey)}`;
        const recent = [...cur.transactions]
            .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
            .slice(0, 6);
        const recentEl = document.getElementById('ov-recent-list');
        if (recent.length === 0) {
            recentEl.innerHTML = `
                <div class="px-6 py-10 text-center">
                    <p class="text-sm font-semibold text-ink">No transactions yet</p>
                    <p class="text-xs text-ink-muted mt-1">Record your first income or expense for ${escapeHtml(formatMonthLabel(curKey))}.</p>
                    <button type="button" data-action="open-add-tx" class="btn-primary text-xs py-1.5 mt-3">Add transaction</button>
                </div>`;
        } else {
            recentEl.innerHTML = recent
                .map((tx) => {
                    const cat = CATEGORY_MAP[tx.category] || { label: tx.category, icon: 'tag', color: '#64748B' };
                    const isIncome = tx.type === 'income';
                    return `
                    <button type="button" data-edit-tx="${escapeHtml(tx.id)}" class="w-full flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 text-left hover:bg-canvas/70 transition-colors">
                        <div class="flex items-center gap-3 min-w-0">
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-canvas border border-line text-ink-secondary">
                                <i data-lucide="${cat.icon}" class="h-4 w-4"></i>
                            </span>
                            <div class="min-w-0">
                                <p class="truncate text-sm font-semibold text-ink">${escapeHtml(tx.name)}</p>
                                <p class="truncate text-xs text-ink-muted">${escapeHtml(cat.label)} · ${escapeHtml(formatDateShort(tx.date))}</p>
                            </div>
                        </div>
                        <span class="shrink-0 text-sm font-semibold tabular-nums ${isIncome ? 'text-positive' : 'text-ink'}">
                            ${escapeHtml(formatIDR(isIncome ? tx.amount : -tx.amount, { signed: isIncome }))}
                        </span>
                    </button>`;
                })
                .join('');
        }

        // Budget utilization summary (top 5 sorted by highest %)
        const budgetListEl = document.getElementById('ov-budget-list');
        if (budgets.items.length === 0) {
            budgetListEl.innerHTML = `
                <div class="text-center py-8">
                    <p class="text-sm font-semibold text-ink">No monthly budgets configured</p>
                    <p class="text-xs text-ink-muted mt-1">Create category limits to track spending progress.</p>
                    <button type="button" data-action="open-add-budget" class="btn-secondary text-xs py-1.5 mt-3">New budget</button>
                </div>`;
        } else {
            budgetListEl.innerHTML = budgets.items
                .slice(0, 5)
                .map((b) => {
                    const barWidth = Math.min(100, b.status.pct);
                    return `
                    <div>
                        <div class="flex items-center justify-between gap-2 text-xs mb-1.5">
                            <div class="flex items-center gap-2 min-w-0">
                                <span class="font-semibold text-ink truncate">${escapeHtml(b.meta.label)}</span>
                                <span class="status-chip ${b.status.chipClass} text-[10px] py-0 px-1.5">${escapeHtml(b.status.label)}</span>
                            </div>
                            <span class="font-semibold tabular-nums shrink-0 ${b.status.textClass}">${b.status.pct.toFixed(0)}%</span>
                        </div>
                        <div class="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                            <div class="h-full rounded-full ${b.status.barClass} transition-all duration-300" style="width: ${barWidth}%"></div>
                        </div>
                        <div class="mt-1 flex items-center justify-between text-[11px] text-ink-muted tabular-nums">
                            <span>${escapeHtml(formatIDR(b.spent))} of ${escapeHtml(formatIDR(b.limit))}</span>
                            <span>${b.remaining >= 0 ? `${escapeHtml(formatIDR(b.remaining))} left` : `${escapeHtml(formatIDR(Math.abs(b.remaining)))} over`}</span>
                        </div>
                    </div>`;
                })
                .join('');
        }
    }

    function populateCategoryFilterSelects() {
        const filterCat = document.getElementById('tx-filter-category');
        const currentVal = filterCat.value || 'all';
        const usedExpense = EXPENSE_CATEGORIES;
        const usedIncome = INCOME_CATEGORIES;
        filterCat.innerHTML = `
            <option value="all">All categories</option>
            <optgroup label="Expenses">
                ${usedExpense.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join('')}
            </optgroup>
            <optgroup label="Income">
                ${usedIncome.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join('')}
            </optgroup>`;
        filterCat.value = currentVal;

        const trendSelect = document.getElementById('in-trend-category');
        const trendVal = trendSelect.value || 'all';
        trendSelect.innerHTML = `
            <option value="all">All expenses</option>
            ${store
                .getAllExpenseCategoriesInUse()
                .map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`)
                .join('')}`;
        trendSelect.value = trendVal;
    }

    function renderTransactions(filters) {
        const state = store.getState();
        populateCategoryFilterSelects();

        // Scope toggle UI
        document.querySelectorAll('.tx-scope-btn').forEach((btn) => {
            const active = btn.dataset.txScope === filters.scope;
            btn.className = `tx-scope-btn rounded px-2.5 py-1.5 transition-colors ${
                active ? 'bg-surface text-ink shadow-card' : 'text-ink-muted hover:text-ink'
            }`;
        });

        // Filter pipeline
        let list = [...state.transactions];
        if (filters.scope === 'month') {
            list = list.filter((t) => getMonthKey(t.date) === state.activeMonth);
        }
        if (filters.type !== 'all') {
            list = list.filter((t) => t.type === filters.type);
        }
        if (filters.category !== 'all') {
            list = list.filter((t) => t.category === filters.category);
        }
        if (filters.from) {
            list = list.filter((t) => t.date >= filters.from);
        }
        if (filters.to) {
            list = list.filter((t) => t.date <= filters.to);
        }
        if (filters.search.trim()) {
            const q = filters.search.trim().toLowerCase();
            list = list.filter((t) => {
                const catLabel = (CATEGORY_MAP[t.category]?.label || '').toLowerCase();
                return (
                    t.name.toLowerCase().includes(q) ||
                    (t.description || '').toLowerCase().includes(q) ||
                    catLabel.includes(q)
                );
            });
        }

        // Sorting
        list.sort((a, b) => {
            switch (filters.sort) {
                case 'date-asc':
                    return a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
                case 'amount-desc':
                    return b.amount - a.amount;
                case 'amount-asc':
                    return a.amount - b.amount;
                case 'name-asc':
                    return a.name.localeCompare(b.name);
                default:
                    return b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
            }
        });

        // Show/hide reset button
        const hasFilters =
            filters.search.trim() !== '' ||
            filters.type !== 'all' ||
            filters.category !== 'all' ||
            filters.from !== '' ||
            filters.to !== '' ||
            filters.sort !== 'date-desc' ||
            filters.scope !== 'month';
        document.getElementById('tx-filter-reset').classList.toggle('hidden', !hasFilters);

        // Summary micro-bar
        const sumIncome = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const sumExpense = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        const sumNet = sumIncome - sumExpense;
        document.getElementById('tx-sum-count').textContent = String(list.length);
        document.getElementById('tx-sum-income').textContent = formatIDR(sumIncome);
        document.getElementById('tx-sum-expense').textContent = formatIDR(sumExpense);
        const netEl = document.getElementById('tx-sum-net');
        netEl.textContent = formatIDR(sumNet, { signed: true });
        netEl.className = `mt-1 text-lg font-bold tabular-nums ${sumNet >= 0 ? 'text-ink' : 'text-negative'}`;

        const tbody = document.getElementById('tx-table-body');
        const mobileList = document.getElementById('tx-mobile-list');
        const emptyState = document.getElementById('tx-empty-state');

        if (list.length === 0) {
            tbody.innerHTML = '';
            mobileList.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }
        emptyState.classList.add('hidden');

        // Desktop table rows
        tbody.innerHTML = list
            .map((tx) => {
                const cat = CATEGORY_MAP[tx.category] || { label: tx.category, icon: 'tag', color: '#64748B' };
                const isIncome = tx.type === 'income';
                return `
                <tr class="hover:bg-canvas/70 transition-colors group">
                    <td class="px-5 py-3.5">
                        <div class="flex items-center gap-3 min-w-0">
                            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-canvas border border-line text-ink-secondary">
                                <i data-lucide="${cat.icon}" class="h-4 w-4"></i>
                            </span>
                            <div class="min-w-0">
                                <p class="font-semibold text-ink truncate max-w-[260px]">${escapeHtml(tx.name)}</p>
                                ${tx.description ? `<p class="text-xs text-ink-muted truncate max-w-[260px]">${escapeHtml(tx.description)}</p>` : ''}
                            </div>
                        </div>
                    </td>
                    <td class="px-4 py-3.5 text-ink-secondary whitespace-nowrap">${escapeHtml(cat.label)}</td>
                    <td class="px-4 py-3.5 text-ink-secondary whitespace-nowrap tabular-nums">${escapeHtml(formatDateShort(tx.date))}</td>
                    <td class="px-4 py-3.5 whitespace-nowrap">
                        <span class="status-chip ${isIncome ? 'bg-positive-soft text-positive' : 'bg-canvas border border-line text-ink-secondary'}">
                            ${isIncome ? 'Income' : 'Expense'}
                        </span>
                    </td>
                    <td class="px-4 py-3.5 text-right font-semibold whitespace-nowrap tabular-nums ${isIncome ? 'text-positive' : 'text-ink'}">
                        ${escapeHtml(formatIDR(isIncome ? tx.amount : -tx.amount, { signed: isIncome }))}
                    </td>
                    <td class="px-5 py-3.5 text-right whitespace-nowrap">
                        <div class="inline-flex items-center gap-1">
                            <button type="button" data-edit-tx="${escapeHtml(tx.id)}" class="rounded p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors" title="Edit transaction" aria-label="Edit ${escapeHtml(tx.name)}">
                                <i data-lucide="pencil" class="h-4 w-4"></i>
                            </button>
                            <button type="button" data-delete-tx="${escapeHtml(tx.id)}" class="rounded p-1.5 text-ink-muted hover:bg-negative-soft hover:text-negative transition-colors" title="Delete transaction" aria-label="Delete ${escapeHtml(tx.name)}">
                                <i data-lucide="trash-2" class="h-4 w-4"></i>
                            </button>
                        </div>
                    </td>
                </tr>`;
            })
            .join('');

        // Mobile stacked list
        mobileList.innerHTML = list
            .map((tx) => {
                const cat = CATEGORY_MAP[tx.category] || { label: tx.category, icon: 'tag', color: '#64748B' };
                const isIncome = tx.type === 'income';
                return `
                <div class="flex items-start justify-between gap-3 px-4 py-3.5 hover:bg-canvas/70 transition-colors">
                    <button type="button" data-edit-tx="${escapeHtml(tx.id)}" class="flex items-start gap-3 min-w-0 flex-1 text-left">
                        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-canvas border border-line text-ink-secondary mt-0.5">
                            <i data-lucide="${cat.icon}" class="h-4 w-4"></i>
                        </span>
                        <div class="min-w-0">
                            <p class="text-sm font-semibold text-ink truncate">${escapeHtml(tx.name)}</p>
                            <p class="text-xs text-ink-muted mt-0.5">${escapeHtml(cat.label)} · ${escapeHtml(formatDateShort(tx.date))}</p>
                            ${tx.description ? `<p class="text-[11px] text-ink-muted mt-0.5 truncate">${escapeHtml(tx.description)}</p>` : ''}
                        </div>
                    </button>
                    <div class="flex flex-col items-end shrink-0 gap-1">
                        <span class="text-sm font-semibold tabular-nums ${isIncome ? 'text-positive' : 'text-ink'}">
                            ${escapeHtml(formatIDR(isIncome ? tx.amount : -tx.amount, { signed: isIncome }))}
                        </span>
                        <button type="button" data-delete-tx="${escapeHtml(tx.id)}" class="text-[11px] font-medium text-ink-muted hover:text-negative py-0.5 px-1" aria-label="Delete ${escapeHtml(tx.name)}">Delete</button>
                    </div>
                </div>`;
            })
            .join('');
    }

    function renderBudgets(statusFilter) {
        const state = store.getState();
        const data = store.getBudgetStatuses(state.activeMonth);

        document.getElementById('bg-total-limit').textContent = formatIDR(data.totalLimit);
        document.getElementById('bg-total-spent').textContent = formatIDR(data.totalBudgetedSpent);

        const remEl = document.getElementById('bg-total-remaining');
        remEl.textContent = formatIDR(Math.abs(data.remainingBudget));
        remEl.className = `mt-1.5 text-xl sm:text-2xl font-bold tracking-tight tabular-nums ${
            data.remainingBudget >= 0 ? 'text-positive' : 'text-negative'
        }`;
        if (data.remainingBudget < 0) remEl.textContent = `-${formatIDR(Math.abs(data.remainingBudget))}`;

        document.getElementById('bg-savings-goal').textContent = formatIDR(state.savingsTarget);

        const overallLabel = document.getElementById('bg-overall-label');
        overallLabel.textContent = `${data.overallPct.toFixed(1)}% used (${formatIDR(data.totalBudgetedSpent)} / ${formatIDR(data.totalLimit)})`;

        const overallBar = document.getElementById('bg-overall-bar');
        const overallWidth = Math.min(100, data.overallPct);
        overallBar.style.width = `${overallWidth}%`;
        overallBar.className = `h-full rounded-full transition-all duration-300 ${
            data.overallPct > 100 ? 'bg-negative' : data.overallPct >= 80 ? 'bg-warning' : 'bg-accent'
        }`;
        document.getElementById('bg-overall-bar-wrap').setAttribute('aria-valuenow', String(Math.round(overallWidth)));

        // Filter counts
        document.getElementById('bg-count-all').textContent = String(data.items.length);
        document.getElementById('bg-count-exceeded').textContent = String(data.exceededCount);
        document.getElementById('bg-count-warning').textContent = String(data.warningCount);
        document.getElementById('bg-count-healthy').textContent = String(data.healthyCount);

        document.querySelectorAll('.bg-filter-btn').forEach((btn) => {
            const active = btn.dataset.budgetFilter === statusFilter;
            btn.className = `bg-filter-btn rounded-md border px-3 py-1.5 text-xs transition-colors ${
                active
                    ? 'border-ink bg-ink font-semibold text-white'
                    : 'border-line-strong bg-surface font-medium text-ink-secondary hover:text-ink'
            }`;
        });

        const filtered =
            statusFilter === 'all' ? data.items : data.items.filter((i) => i.status.key === statusFilter);
        const grid = document.getElementById('bg-cards-grid');
        const empty = document.getElementById('bg-empty-state');

        if (filtered.length === 0) {
            grid.innerHTML = '';
            empty.classList.remove('hidden');
        } else {
            empty.classList.add('hidden');
            grid.innerHTML = filtered
                .map((b) => {
                    const barWidth = Math.min(100, b.status.pct);
                    return `
                    <article class="panel p-5 flex flex-col justify-between">
                        <div>
                            <div class="flex items-start justify-between gap-2">
                                <div class="flex items-center gap-2.5 min-w-0">
                                    <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-canvas border border-line text-ink-secondary">
                                        <i data-lucide="${b.meta.icon}" class="h-4 w-4"></i>
                                    </span>
                                    <div class="min-w-0">
                                        <h3 class="text-sm font-bold text-ink truncate">${escapeHtml(b.meta.label)}</h3>
                                        <button type="button" data-jump-category="${escapeHtml(b.category)}" class="text-[11px] text-ink-muted hover:text-accent transition-colors">
                                            ${b.count} transaction${b.count === 1 ? '' : 's'} →
                                        </button>
                                    </div>
                                </div>
                                <span class="status-chip ${b.status.chipClass}">
                                    <i data-lucide="${b.status.icon}" class="h-3 w-3"></i>
                                    <span>${escapeHtml(b.status.label)}</span>
                                </span>
                            </div>

                            <div class="mt-4 flex items-baseline justify-between gap-2 tabular-nums">
                                <div>
                                    <p class="text-lg font-bold text-ink">${escapeHtml(formatIDR(b.spent))}</p>
                                    <p class="text-xs text-ink-muted">of ${escapeHtml(formatIDR(b.limit))} limit</p>
                                </div>
                                <span class="text-sm font-bold ${b.status.textClass}">${b.status.pct.toFixed(0)}%</span>
                            </div>

                            <div class="mt-3 h-2 w-full rounded-full bg-surface-muted overflow-hidden" role="progressbar" aria-valuenow="${Math.round(barWidth)}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(b.meta.label)} utilization">
                                <div class="h-full rounded-full ${b.status.barClass} transition-all duration-300" style="width: ${barWidth}%"></div>
                            </div>
                        </div>

                        <div class="mt-4 pt-3 border-t border-line flex items-center justify-between gap-2">
                            <span class="text-xs font-medium tabular-nums ${b.remaining >= 0 ? 'text-ink-secondary' : 'text-negative'}">
                                ${b.remaining >= 0 ? `${escapeHtml(formatIDR(b.remaining))} remaining` : `${escapeHtml(formatIDR(Math.abs(b.remaining)))} over budget`}
                            </span>
                            <div class="flex items-center gap-1">
                                <button type="button" data-edit-budget="${escapeHtml(b.category)}" class="rounded p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors" title="Edit limit" aria-label="Edit ${escapeHtml(b.meta.label)} budget">
                                    <i data-lucide="pencil" class="h-3.5 w-3.5"></i>
                                </button>
                                <button type="button" data-delete-budget="${escapeHtml(b.category)}" class="rounded p-1.5 text-ink-muted hover:bg-negative-soft hover:text-negative transition-colors" title="Delete budget" aria-label="Delete ${escapeHtml(b.meta.label)} budget">
                                    <i data-lucide="trash-2" class="h-3.5 w-3.5"></i>
                                </button>
                            </div>
                        </div>
                    </article>`;
                })
                .join('');
        }

        // Unbudgeted callout
        const unbudgetedPanel = document.getElementById('bg-unbudgeted-panel');
        if (data.unbudgeted.length > 0) {
            const totalUnb = data.unbudgeted.reduce((s, u) => s + u.amount, 0);
            document.getElementById('bg-unbudgeted-text').textContent =
                `You spent ${formatIDR(totalUnb)} in ${data.unbudgeted.length} ${data.unbudgeted.length === 1 ? 'category' : 'categories'} without a monthly budget limit.`;
            document.getElementById('bg-unbudgeted-actions').innerHTML = data.unbudgeted
                .map(
                    (u) =>
                        `<button type="button" data-quick-budget="${escapeHtml(u.category)}" class="btn-secondary py-1 px-2.5 text-xs">Set ${escapeHtml(u.meta.label)} (${escapeHtml(formatIDR(u.amount))})</button>`
                )
                .join('');
            unbudgetedPanel.classList.remove('hidden');
        } else {
            unbudgetedPanel.classList.add('hidden');
        }
    }

    function renderInsights(trendCategory) {
        const state = store.getState();
        populateCategoryFilterSelects();

        const data = store.getInsights(state.activeMonth);
        const prevShort = formatMonthLabel(data.prevKey, { short: true });
        const curShort = formatMonthLabel(data.monthKey, { short: true });

        // Top KPI strip
        document.getElementById('in-savings-rate').textContent = `${data.current.savingsRate.toFixed(1)}%`;
        document.getElementById('in-savings-rate').className = `mt-1.5 text-xl sm:text-2xl font-bold tracking-tight tabular-nums ${
            data.current.savingsRate >= 20 ? 'text-positive' : data.current.savingsRate >= 0 ? 'text-ink' : 'text-negative'
        }`;
        document.getElementById('in-savings-rate-note').textContent = `${formatIDR(data.current.net, { signed: true })} net saved`;

        const momEl = document.getElementById('in-mom-change');
        if (data.expenseDeltaPct !== null) {
            momEl.textContent = `${data.expenseDelta >= 0 ? '+' : ''}${data.expenseDeltaPct.toFixed(1)}%`;
            momEl.className = `mt-1.5 text-xl sm:text-2xl font-bold tracking-tight tabular-nums ${
                data.expenseDelta > 0 ? 'text-negative' : data.expenseDelta < 0 ? 'text-positive' : 'text-ink'
            }`;
            document.getElementById('in-mom-note').textContent = `${formatIDR(data.expenseDelta, { signed: true })} vs ${prevShort}`;
        } else {
            momEl.textContent = '—';
            momEl.className = 'mt-1.5 text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-ink-muted';
            document.getElementById('in-mom-note').textContent = `No ${prevShort} baseline`;
        }

        const topCat = data.current.categoryBreakdown[0];
        document.getElementById('in-top-category').textContent = topCat ? topCat.meta.label : '—';
        document.getElementById('in-top-category-note').textContent = topCat
            ? `${topCat.share.toFixed(1)}% · ${formatIDR(topCat.amount)}`
            : 'No expenses recorded';

        const within = data.budgets.items.filter((b) => b.status.key !== 'exceeded').length;
        document.getElementById('in-budget-health').textContent = `${within} / ${data.budgets.items.length}`;
        document.getElementById('in-budget-health-note').textContent =
            data.budgets.exceededCount > 0
                ? `${data.budgets.exceededCount} exceeded limit`
                : 'All budgets within limit';

        // Key observations
        document.getElementById('in-observations-sub').textContent =
            `Generated from ${formatMonthLabel(data.monthKey)} records compared to ${formatMonthLabel(data.prevKey)}`;
        const takeawaysEl = document.getElementById('in-takeaways-list');
        if (data.takeaways.length === 0) {
            takeawaysEl.innerHTML = `<p class="px-6 py-8 text-xs text-ink-muted text-center">Add transactions to generate contextual spending observations.</p>`;
        } else {
            const toneStyles = {
                negative: 'bg-negative-soft text-negative',
                warning: 'bg-warning-soft text-warning',
                positive: 'bg-positive-soft text-positive',
                info: 'bg-accent-soft text-accent',
                neutral: 'bg-canvas text-ink-secondary',
            };
            takeawaysEl.innerHTML = data.takeaways
                .map(
                    (item) => `
                    <div class="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div class="flex items-start gap-3 min-w-0">
                            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${toneStyles[item.tone] || toneStyles.neutral} mt-0.5">
                                <i data-lucide="${item.icon}" class="h-4 w-4"></i>
                            </span>
                            <div class="min-w-0">
                                <h4 class="text-sm font-semibold text-ink">${escapeHtml(item.title)}</h4>
                                <p class="text-xs text-ink-secondary mt-0.5 leading-relaxed">${escapeHtml(item.detail)}</p>
                            </div>
                        </div>
                        <button type="button" data-ask-prompt="${escapeHtml(item.prompt)}" class="shrink-0 self-start sm:self-center text-xs font-semibold text-accent hover:text-accent-hover whitespace-nowrap">
                            Ask why →
                        </button>
                    </div>`
                )
                .join('');
        }

        // Charts
        document.getElementById('in-mom-chart-sub').textContent = `${curShort} vs ${prevShort} by expense category`;
        charts.renderInsightsTrend(document.getElementById('chart-insights-trend'), store, trendCategory);
        charts.renderInsightsMoM(
            document.getElementById('chart-insights-mom'),
            data.categoryComparison,
            data.monthKey,
            data.prevKey
        );

        // Category performance table
        document.getElementById('in-table-sub').textContent = `Comparison between ${formatMonthLabel(data.monthKey)} and ${formatMonthLabel(data.prevKey)}`;
        const tableEl = document.getElementById('in-category-table');
        if (data.categoryComparison.length === 0) {
            tableEl.innerHTML = `<tr><td colspan="6" class="px-5 py-8 text-center text-xs text-ink-muted">No expense data for this comparison period.</td></tr>`;
        } else {
            tableEl.innerHTML = data.categoryComparison
                .map((row) => {
                    const pctText =
                        row.deltaPct !== null
                            ? `${row.delta >= 0 ? '+' : ''}${row.deltaPct.toFixed(0)}%`
                            : 'New';
                    const deltaClass =
                        row.delta > 0 ? 'text-negative' : row.delta < 0 ? 'text-positive' : 'text-ink-muted';
                    const budgetHtml = row.budget
                        ? `<span class="status-chip ${row.budget.status.chipClass}">${row.budget.status.pct.toFixed(0)}% · ${escapeHtml(row.budget.status.label)}</span>`
                        : `<span class="text-xs text-ink-muted">Unbudgeted</span>`;
                    return `
                    <tr class="hover:bg-canvas/70 transition-colors">
                        <td class="px-5 py-3 font-medium text-ink whitespace-nowrap">
                            <span class="inline-flex items-center gap-2">
                                <span class="h-2.5 w-2.5 rounded-sm" style="background-color:${row.meta.color}"></span>
                                ${escapeHtml(row.meta.label)}
                            </span>
                        </td>
                        <td class="px-4 py-3 text-right font-semibold text-ink tabular-nums whitespace-nowrap">${escapeHtml(formatIDR(row.current))}</td>
                        <td class="px-4 py-3 text-right text-ink-secondary tabular-nums whitespace-nowrap">${escapeHtml(formatIDR(row.previous))}</td>
                        <td class="px-4 py-3 text-right font-semibold tabular-nums whitespace-nowrap ${deltaClass}">${escapeHtml(pctText)}</td>
                        <td class="px-4 py-3 text-right text-ink-secondary tabular-nums whitespace-nowrap">${row.share.toFixed(1)}%</td>
                        <td class="px-5 py-3 text-right whitespace-nowrap">${budgetHtml}</td>
                    </tr>`;
                })
                .join('');
        }

        // Outliers list
        const outliersEl = document.getElementById('in-outliers-list');
        if (data.outliers.length === 0) {
            outliersEl.innerHTML = `<div class="p-6 text-center text-xs text-ink-muted">No unusual discretionary spending spikes detected in ${escapeHtml(formatMonthLabel(data.monthKey))}.</div>`;
        } else {
            outliersEl.innerHTML = data.outliers
                .map(
                    (tx) => `
                    <button type="button" data-edit-tx="${escapeHtml(tx.id)}" class="w-full px-5 py-3.5 text-left hover:bg-canvas/70 transition-colors flex items-start justify-between gap-3">
                        <div class="min-w-0">
                            <p class="text-sm font-semibold text-ink truncate">${escapeHtml(tx.name)}</p>
                            <p class="text-xs text-ink-muted mt-0.5">${escapeHtml(tx.meta.label)} · ${escapeHtml(formatDateShort(tx.date))}</p>
                            <span class="mt-1.5 inline-block font-mono text-[10px] font-medium px-1.5 py-0.5 rounded bg-warning-soft text-warning">
                                ${tx.ratio.toFixed(1)}× typical entry
                            </span>
                        </div>
                        <span class="text-sm font-bold text-ink tabular-nums shrink-0">${escapeHtml(formatIDR(tx.amount))}</span>
                    </button>`
                )
                .join('');
        }
    }

    function renderAssistant(ragStatus = null) {
        const state = store.getState();
        const months = store.getAvailableMonths();
        const activeSummary = store.getMonthSummary(state.activeMonth);

        // Right rail scope info
        document.getElementById('rag-scope-tx').textContent = `${state.transactions.length} records`;
        document.getElementById('rag-scope-budgets').textContent = `${state.budgets.length} categories`;
        document.getElementById('rag-scope-months').textContent =
            months.length > 0
                ? `${formatMonthLabel(months[0], { short: true })} – ${formatMonthLabel(months[months.length - 1], { short: true })}`
                : '—';
        document.getElementById('rag-scope-active').textContent = formatMonthLabel(state.activeMonth);
        const scopeNet = document.getElementById('rag-scope-net');
        scopeNet.textContent = formatIDR(activeSummary.net, { signed: true });
        scopeNet.className = `font-semibold tabular-nums ${activeSummary.net >= 0 ? 'text-positive' : 'text-negative'}`;

        // Sidebar prompts
        document.getElementById('rag-sidebar-prompts').innerHTML = SUGGESTED_PROMPTS.map(
            (prompt) => `
            <button type="button" data-rag-prompt="${escapeHtml(prompt)}" class="w-full text-left rounded-md border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink-secondary hover:border-accent-border hover:bg-accent-soft hover:text-accent transition-colors">
                ${escapeHtml(prompt)}
            </button>`
        ).join('');

        // Clear button disabled when empty
        document.getElementById('rag-clear-btn').disabled = state.chatHistory.length === 0;

        const container = document.getElementById('rag-messages');
        if (state.chatHistory.length === 0 && !ragStatus) {
            container.innerHTML = `
                <div class="max-w-lg mx-auto py-8 text-center">
                    <div class="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-surface border border-line text-accent shadow-card">
                        <i data-lucide="database" class="h-5 w-5"></i>
                    </div>
                    <h4 class="mt-3 text-base font-bold text-ink">Ask about your financial records</h4>
                    <p class="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                        Every response runs a local simulation of intent classification, transaction retrieval, and grounded calculation against your browser's ledger state.
                    </p>
                    <div class="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                        ${SUGGESTED_PROMPTS.map(
                            (p) => `
                            <button type="button" data-rag-prompt="${escapeHtml(p)}" class="rounded-lg border border-line bg-surface px-3.5 py-2.5 text-xs font-medium text-ink hover:border-accent-border hover:bg-accent-soft transition-colors">
                                ${escapeHtml(p)}
                            </button>`
                        ).join('')}
                    </div>
                </div>`;
            return;
        }

        const msgHtml = state.chatHistory
            .map((msg) => {
                if (msg.role === 'user') {
                    return `
                    <div class="flex justify-end">
                        <div class="max-w-[85%] sm:max-w-[75%] rounded-lg bg-ink px-4 py-2.5 text-sm text-white leading-relaxed">
                            ${escapeHtml(msg.content)}
                        </div>
                    </div>`;
                }

                const highlightsHtml =
                    Array.isArray(msg.highlights) && msg.highlights.length > 0
                        ? `<div class="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 pt-3 border-t border-line">
                            ${msg.highlights
                                .map((h) => {
                                    const toneClass =
                                        h.tone === 'positive'
                                            ? 'text-positive'
                                            : h.tone === 'negative'
                                                ? 'text-negative'
                                                : h.tone === 'warning'
                                                    ? 'text-warning'
                                                    : 'text-ink';
                                    return `
                                    <div class="rounded-md bg-canvas px-3 py-2">
                                        <p class="text-[10px] font-semibold uppercase tracking-wide text-ink-muted">${escapeHtml(h.label)}</p>
                                        <p class="mt-0.5 text-sm font-bold tabular-nums ${toneClass}">${escapeHtml(h.value)}</p>
                                    </div>`;
                                })
                                .join('')}
                           </div>`
                        : '';

                const sourcesList = Array.isArray(msg.sources) ? msg.sources : [];
                const evidenceRows = Array.isArray(msg.evidenceRecords) ? msg.evidenceRecords : [];

                const contextPanel = `
                    <details class="mt-3 rounded-md border border-line bg-canvas group">
                        <summary class="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-xs font-medium text-ink-secondary hover:text-ink">
                            <span class="inline-flex items-center gap-1.5">
                                <i data-lucide="database" class="h-3.5 w-3.5 text-accent"></i>
                                <span class="font-semibold text-ink">Financial context used</span>
                                <span class="text-ink-muted">(${sourcesList.length} sources${evidenceRows.length ? ` · ${evidenceRows.length} records` : ''})</span>
                            </span>
                            <i data-lucide="chevron-down" class="h-3.5 w-3.5 text-ink-muted transition-transform group-open:rotate-180"></i>
                        </summary>
                        <div class="border-t border-line px-3 py-2.5 space-y-2.5 text-xs">
                            <div class="flex flex-wrap items-center gap-2 text-[11px]">
                                <span class="font-mono px-1.5 py-0.5 rounded bg-surface border border-line text-ink-secondary">intent: ${escapeHtml(msg.intent || 'unknown')}</span>
                                <span class="font-mono px-1.5 py-0.5 rounded bg-surface border border-line text-ink-muted">confidence: ${escapeHtml(msg.confidence || 'medium')}</span>
                            </div>
                            <ul class="space-y-1 text-ink-secondary">
                                ${sourcesList
                                    .map(
                                        (s) =>
                                            `<li class="flex items-center justify-between gap-3"><span class="truncate">${escapeHtml(s.label)}</span><span class="font-medium text-ink tabular-nums shrink-0">${escapeHtml(s.value)}</span></li>`
                                    )
                                    .join('')}
                            </ul>
                            ${
                                evidenceRows.length > 0
                                    ? `<div class="border-t border-line pt-2 overflow-x-auto">
                                        <table class="w-full text-[11px]">
                                            <tbody class="divide-y divide-line/60">
                                                ${evidenceRows
                                                    .map(
                                                        (r) => `
                                                        <tr>
                                                            <td class="py-1 pr-2 text-ink-muted whitespace-nowrap tabular-nums">${escapeHtml(r.date)}</td>
                                                            <td class="py-1 pr-2 font-medium text-ink">${escapeHtml(r.name)}</td>
                                                            <td class="py-1 pr-2 text-ink-muted hidden sm:table-cell">${escapeHtml(r.category)}</td>
                                                            <td class="py-1 text-right font-semibold tabular-nums whitespace-nowrap text-ink">${escapeHtml(r.amount)}</td>
                                                        </tr>`
                                                    )
                                                    .join('')}
                                            </tbody>
                                        </table>
                                       </div>`
                                    : ''
                            }
                        </div>
                    </details>`;

                return `
                <div class="flex justify-start">
                    <div class="w-full max-w-[92%] sm:max-w-[85%] rounded-lg border border-line bg-surface p-4 shadow-card">
                        <div class="flex items-center gap-2 mb-2">
                            <span class="flex h-5 w-5 items-center justify-center rounded bg-accent-soft text-accent">
                                <i data-lucide="message-square-text" class="h-3 w-3"></i>
                            </span>
                            <span class="text-xs font-semibold text-ink">Arus Assistant</span>
                            <span class="text-[11px] text-ink-muted">· Local RAG simulation</span>
                        </div>
                        <div class="space-y-2 text-sm text-ink-secondary">
                            ${renderSafeMarkdown(msg.content)}
                        </div>
                        ${highlightsHtml}
                        ${contextPanel}
                    </div>
                </div>`;
            })
            .join('');

        const loadingHtml = ragStatus
            ? `
            <div class="flex justify-start">
                <div class="rounded-lg border border-line bg-surface px-4 py-3 shadow-card flex items-center gap-3">
                    <div class="flex items-center gap-1" aria-hidden="true">
                        <span class="rag-dot"></span>
                        <span class="rag-dot"></span>
                        <span class="rag-dot"></span>
                    </div>
                    <span class="text-xs font-medium text-ink-secondary">${escapeHtml(ragStatus)}</span>
                </div>
            </div>`
            : '';

        container.innerHTML = msgHtml + loadingHtml;
        container.scrollTop = container.scrollHeight;
    }

    function renderActiveView(view, appState) {
        renderChrome(view);
        if (view === 'overview') renderOverview(appState.cashflowMode);
        if (view === 'transactions') renderTransactions(appState.txFilters);
        if (view === 'budgets') renderBudgets(appState.budgetFilter);
        if (view === 'insights') renderInsights(appState.trendCategory);
        if (view === 'assistant') renderAssistant(appState.ragStatus);
        refreshIcons(document.getElementById('finance-app'));
    }

    return {
        renderActiveView,
        renderAssistant,
        showToast,
    };
}
