<section id="view-insights" class="app-view hidden space-y-6" aria-labelledby="insights-heading">
    <h2 id="insights-heading" class="sr-only">Financial Insights</h2>

    <!-- Top metrics row -->
    <div class="panel grid grid-cols-2 lg:grid-cols-4 overflow-hidden">
        <div class="p-4 sm:p-5 border-b lg:border-b-0 border-r border-line">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Savings Rate</p>
            <p id="in-savings-rate" class="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-ink tabular-nums">0%</p>
            <p id="in-savings-rate-note" class="mt-1 text-xs text-ink-muted tabular-nums">of monthly income</p>
        </div>
        <div class="p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-line">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">MoM Spending</p>
            <p id="in-mom-change" class="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-ink tabular-nums">0%</p>
            <p id="in-mom-note" class="mt-1 text-xs text-ink-muted tabular-nums">vs previous month</p>
        </div>
        <div class="p-4 sm:p-5 border-r border-line">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Top Category</p>
            <p id="in-top-category" class="mt-1.5 text-lg sm:text-xl font-bold tracking-tight text-ink truncate">—</p>
            <p id="in-top-category-note" class="mt-1 text-xs text-ink-muted tabular-nums">0% of expenses</p>
        </div>
        <div class="p-4 sm:p-5">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Budget Health</p>
            <p id="in-budget-health" class="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-ink tabular-nums">0 / 0</p>
            <p id="in-budget-health-note" class="mt-1 text-xs text-ink-muted">categories within limit</p>
        </div>
    </div>

    <!-- Contextual Observations (grounded in real data) -->
    <div class="panel overflow-hidden">
        <div class="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-4 border-b border-line">
            <div>
                <h3 class="text-sm font-bold text-ink">Key Observations</h3>
                <p id="in-observations-sub" class="text-xs text-ink-muted mt-0.5">Calculated directly from your transactions and budget limits</p>
            </div>
            <button type="button" data-ask-prompt="Why are my expenses higher this month?" class="btn-secondary py-1.5 text-xs">
                <i data-lucide="message-square-text" class="h-3.5 w-3.5"></i>
                <span>Explore in Assistant</span>
            </button>
        </div>
        <div id="in-takeaways-list" class="divide-y divide-line">
            <!-- Populated by JS -->
        </div>
    </div>

    <!-- Charts row -->
    <div class="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div class="panel p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                    <h3 class="text-sm font-bold text-ink">Spending Trend</h3>
                    <p class="text-xs text-ink-muted mt-0.5">Monthly outflow across available periods</p>
                </div>
                <label for="in-trend-category" class="sr-only">Filter trend by category</label>
                <select id="in-trend-category" class="field-input w-auto py-1 pr-7 text-xs font-medium">
                    <option value="all">All expenses</option>
                </select>
            </div>
            <div class="relative h-[250px] w-full">
                <canvas id="chart-insights-trend" aria-label="Monthly spending trend chart"></canvas>
            </div>
        </div>

        <div class="panel p-5 sm:p-6">
            <div class="flex items-start justify-between gap-3 mb-4">
                <div>
                    <h3 class="text-sm font-bold text-ink">Month-over-Month Comparison</h3>
                    <p id="in-mom-chart-sub" class="text-xs text-ink-muted mt-0.5">Current month vs previous month by category</p>
                </div>
                <div class="flex items-center gap-3 text-[11px] text-ink-secondary shrink-0">
                    <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-sm bg-accent"></span> Current</span>
                    <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-sm bg-line-strong"></span> Previous</span>
                </div>
            </div>
            <div class="relative h-[250px] w-full">
                <canvas id="chart-insights-mom" aria-label="Month over month category comparison chart"></canvas>
            </div>
        </div>
    </div>

    <!-- Bottom row: Category Performance Table + Unusual Spending -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div class="xl:col-span-8 panel overflow-hidden">
            <div class="px-5 sm:px-6 py-4 border-b border-line">
                <h3 class="text-sm font-bold text-ink">Category Performance</h3>
                <p id="in-table-sub" class="text-xs text-ink-muted mt-0.5">Share of total spending, MoM delta, and budget status</p>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                    <thead>
                        <tr class="bg-canvas border-b border-line text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            <th class="px-5 py-3">Category</th>
                            <th class="px-4 py-3 text-right">Current</th>
                            <th class="px-4 py-3 text-right">Previous</th>
                            <th class="px-4 py-3 text-right">Change</th>
                            <th class="px-4 py-3 text-right">Share</th>
                            <th class="px-5 py-3 text-right">Budget</th>
                        </tr>
                    </thead>
                    <tbody id="in-category-table" class="divide-y divide-line text-sm">
                        <!-- Populated by JS -->
                    </tbody>
                </table>
            </div>
        </div>

        <div class="xl:col-span-4 panel overflow-hidden flex flex-col">
            <div class="px-5 sm:px-6 py-4 border-b border-line">
                <h3 class="text-sm font-bold text-ink">Unusual Expenses</h3>
                <p class="text-xs text-ink-muted mt-0.5">Transactions significantly above your typical entry</p>
            </div>
            <div id="in-outliers-list" class="divide-y divide-line flex-1">
                <!-- Populated by JS -->
            </div>
        </div>
    </div>
</section>
