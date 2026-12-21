<section id="view-overview" class="app-view space-y-6" aria-labelledby="overview-heading">
    <h2 id="overview-heading" class="sr-only">Financial Overview</h2>

    <!-- Primary asymmetric summary row: Hero Balance + Unified 3-Metric Strip -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <!-- Total Balance (dominant metric) -->
        <div class="lg:col-span-5 panel p-5 sm:p-6 flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-semibold uppercase tracking-wide text-ink-muted">Total Balance</span>
                    <span id="ov-balance-badge" class="status-chip bg-positive-soft text-positive">
                        <i data-lucide="trending-up" class="h-3.5 w-3.5"></i>
                        <span>Positive</span>
                    </span>
                </div>
                <p id="ov-total-balance" class="mt-2 text-3xl sm:text-[34px] font-bold tracking-tight text-ink tabular-nums leading-tight">Rp0</p>
                <p id="ov-balance-context" class="mt-1 text-xs text-ink-muted tabular-nums">Opening balance plus cumulative net cash flow</p>
            </div>

            <!-- Savings progress inline inside hero card (no nested card) -->
            <div class="mt-5 pt-4 border-t border-line">
                <div class="flex items-center justify-between gap-2 text-xs">
                    <div class="flex items-center gap-1.5 min-w-0">
                        <span class="font-semibold text-ink">Savings target</span>
                        <button type="button" data-action="edit-savings" class="text-accent hover:text-accent-hover font-medium underline underline-offset-2 shrink-0">Edit</button>
                    </div>
                    <span id="ov-savings-ratio" class="font-semibold text-ink tabular-nums">0%</span>
                </div>
                <div class="mt-2 h-2 w-full rounded-full bg-surface-muted overflow-hidden" role="progressbar" aria-label="Monthly savings progress" id="ov-savings-bar-wrap" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
                    <div id="ov-savings-bar" class="h-full rounded-full bg-positive transition-all duration-300" style="width: 0%"></div>
                </div>
                <div class="mt-1.5 flex items-center justify-between text-[11px] text-ink-muted tabular-nums">
                    <span id="ov-savings-actual">Rp0 saved</span>
                    <span id="ov-savings-target">Goal: Rp1.000.000</span>
                </div>
            </div>
        </div>

        <!-- Secondary metrics unified panel with clean hairline dividers -->
        <div class="lg:col-span-7 panel grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-line">
            <div class="p-5 flex flex-col justify-between">
                <div>
                    <div class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                        <span class="h-2 w-2 rounded-full bg-positive" aria-hidden="true"></span>
                        <span>Monthly Income</span>
                    </div>
                    <p id="ov-income" class="mt-3 text-xl xl:text-[22px] font-bold tracking-tight text-ink tabular-nums">Rp0</p>
                </div>
                <div class="mt-4 pt-3 border-t border-line/70 flex items-center justify-between gap-2 text-xs">
                    <span id="ov-income-delta" class="font-medium text-ink-muted tabular-nums">vs prev month</span>
                    <span id="ov-income-count" class="text-ink-muted tabular-nums">0 entries</span>
                </div>
            </div>

            <div class="p-5 flex flex-col justify-between">
                <div>
                    <div class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                        <span class="h-2 w-2 rounded-full bg-negative" aria-hidden="true"></span>
                        <span>Monthly Expenses</span>
                    </div>
                    <p id="ov-expenses" class="mt-3 text-xl xl:text-[22px] font-bold tracking-tight text-ink tabular-nums">Rp0</p>
                </div>
                <div class="mt-4 pt-3 border-t border-line/70 flex items-center justify-between gap-2 text-xs">
                    <span id="ov-expenses-delta" class="font-medium text-ink-muted tabular-nums">vs prev month</span>
                    <span id="ov-expenses-count" class="text-ink-muted tabular-nums">0 entries</span>
                </div>
            </div>

            <div class="p-5 flex flex-col justify-between">
                <div>
                    <div class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                        <span class="h-2 w-2 rounded-full bg-accent" aria-hidden="true"></span>
                        <span>Unspent Cash</span>
                    </div>
                    <p id="ov-remaining-cash" class="mt-3 text-xl xl:text-[22px] font-bold tracking-tight text-ink tabular-nums">Rp0</p>
                </div>
                <div class="mt-4 pt-3 border-t border-line/70 flex items-center justify-between gap-2 text-xs">
                    <span id="ov-budget-left-note" class="font-medium text-ink-secondary tabular-nums">Budget left: Rp0</span>
                </div>
            </div>
        </div>
    </div>

    <!-- Charts row -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <!-- Monthly cash flow -->
        <div class="xl:col-span-8 panel p-5 sm:p-6">
            <div class="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div>
                    <h3 class="text-sm font-bold text-ink">Cash Flow</h3>
                    <p id="ov-cashflow-caption" class="text-xs text-ink-muted mt-0.5">Income versus expenses across recent months</p>
                </div>
                <div class="inline-flex rounded-md border border-line bg-canvas p-0.5 text-xs font-medium" role="tablist" aria-label="Cash flow granularity">
                    <button type="button" data-cashflow-mode="monthly" class="cf-mode-btn rounded px-2.5 py-1 bg-surface text-ink shadow-card" role="tab" aria-selected="true">Monthly</button>
                    <button type="button" data-cashflow-mode="cumulative" class="cf-mode-btn rounded px-2.5 py-1 text-ink-muted hover:text-ink" role="tab" aria-selected="false">Daily Net</button>
                </div>
            </div>
            <div class="relative h-[260px] sm:h-[285px] w-full">
                <canvas id="chart-cashflow" aria-label="Cash flow chart"></canvas>
            </div>
            <div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-secondary">
                <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-sm bg-positive"></span> Income</span>
                <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-sm bg-negative"></span> Expenses</span>
                <span class="inline-flex items-center gap-1.5"><span class="h-0.5 w-3.5 rounded bg-accent"></span> Net cash flow</span>
            </div>
        </div>

        <!-- Spending by category -->
        <div class="xl:col-span-4 panel p-5 sm:p-6 flex flex-col">
            <div class="flex items-start justify-between gap-2 mb-4">
                <div>
                    <h3 class="text-sm font-bold text-ink">Spending by Category</h3>
                    <p id="ov-cat-caption" class="text-xs text-ink-muted mt-0.5">Distribution for active month</p>
                </div>
                <button type="button" data-nav-trigger="insights" class="text-xs font-semibold text-accent hover:text-accent-hover whitespace-nowrap">Details →</button>
            </div>
            <div class="relative mx-auto h-[176px] w-[176px] shrink-0">
                <canvas id="chart-overview-categories" aria-label="Spending by category doughnut chart"></canvas>
                <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span class="text-[10px] font-semibold uppercase tracking-wide text-ink-muted">Spent</span>
                    <span id="ov-donut-total" class="text-sm font-bold text-ink tabular-nums">Rp0</span>
                </div>
            </div>
            <div id="ov-category-legend" class="mt-4 flex-1 space-y-2 text-xs">
                <!-- Populated by JS -->
            </div>
        </div>
    </div>

    <!-- Bottom row: Recent Transactions + Budget Utilization -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <!-- Recent transactions -->
        <div class="xl:col-span-7 panel overflow-hidden">
            <div class="flex items-center justify-between gap-2 px-5 sm:px-6 py-4 border-b border-line">
                <div>
                    <h3 class="text-sm font-bold text-ink">Recent Transactions</h3>
                    <p id="ov-recent-subtitle" class="text-xs text-ink-muted mt-0.5">Latest entries for active month</p>
                </div>
                <button type="button" data-nav-trigger="transactions" class="text-xs font-semibold text-accent hover:text-accent-hover whitespace-nowrap">View all →</button>
            </div>
            <div id="ov-recent-list" class="divide-y divide-line">
                <!-- Populated by JS -->
            </div>
        </div>

        <!-- Budget utilization -->
        <div class="xl:col-span-5 panel overflow-hidden flex flex-col">
            <div class="flex items-center justify-between gap-2 px-5 sm:px-6 py-4 border-b border-line">
                <div>
                    <h3 class="text-sm font-bold text-ink">Budget Utilization</h3>
                    <p id="ov-budget-subtitle" class="text-xs text-ink-muted mt-0.5">Highest utilization categories first</p>
                </div>
                <button type="button" data-nav-trigger="budgets" class="text-xs font-semibold text-accent hover:text-accent-hover whitespace-nowrap">Manage →</button>
            </div>
            <div id="ov-budget-list" class="p-5 sm:p-6 space-y-4 flex-1">
                <!-- Populated by JS -->
            </div>
            <div class="border-t border-line bg-canvas px-5 sm:px-6 py-3 flex items-center justify-between gap-3">
                <span class="text-xs text-ink-secondary">Want a quick breakdown?</span>
                <button type="button" data-ask-prompt="Which category should I reduce?" class="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-hover">
                    <i data-lucide="message-square-text" class="h-3.5 w-3.5"></i>
                    <span>Ask Assistant</span>
                </button>
            </div>
        </div>
    </div>
</section>
