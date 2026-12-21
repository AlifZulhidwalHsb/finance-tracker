<section id="view-budgets" class="app-view hidden space-y-6" aria-labelledby="budgets-heading">
    <h2 id="budgets-heading" class="sr-only">Budget Management</h2>

    <!-- Summary panel -->
    <div class="panel p-5 sm:p-6">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-5 pb-5 border-b border-line">
            <div>
                <p class="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Total Budget</p>
                <p id="bg-total-limit" class="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-ink tabular-nums">Rp0</p>
            </div>
            <div>
                <p class="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Spent This Month</p>
                <p id="bg-total-spent" class="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-ink tabular-nums">Rp0</p>
            </div>
            <div>
                <p class="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Budget Remaining</p>
                <p id="bg-total-remaining" class="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-positive tabular-nums">Rp0</p>
            </div>
            <div>
                <p class="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Savings Goal</p>
                <div class="mt-1.5 flex items-baseline gap-2">
                    <p id="bg-savings-goal" class="text-xl sm:text-2xl font-bold tracking-tight text-ink tabular-nums">Rp0</p>
                    <button type="button" data-action="edit-savings" class="text-xs font-semibold text-accent hover:text-accent-hover">Edit</button>
                </div>
            </div>
        </div>

        <div class="pt-4">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                <span class="font-semibold text-ink">Overall budget utilization</span>
                <span id="bg-overall-label" class="font-semibold text-ink-secondary tabular-nums">0% used</span>
            </div>
            <div class="h-2.5 w-full rounded-full bg-surface-muted overflow-hidden" role="progressbar" id="bg-overall-bar-wrap" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" aria-label="Overall budget utilization">
                <div id="bg-overall-bar" class="h-full rounded-full bg-accent transition-all duration-300" style="width: 0%"></div>
            </div>
            <p class="mt-2 text-[11px] text-ink-muted">Monthly budget limits are evaluated against your selected month's expenses. Status thresholds: Healthy (&lt; 80%), Warning (80%–100%), Exceeded (&gt; 100%).</p>
        </div>
    </div>

    <!-- Filter bar -->
    <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="inline-flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter budgets by status">
            <button type="button" data-budget-filter="all" class="bg-filter-btn rounded-md border border-ink bg-ink px-3 py-1.5 text-xs font-semibold text-white">All (<span id="bg-count-all">0</span>)</button>
            <button type="button" data-budget-filter="exceeded" class="bg-filter-btn rounded-md border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink">Exceeded (<span id="bg-count-exceeded">0</span>)</button>
            <button type="button" data-budget-filter="warning" class="bg-filter-btn rounded-md border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink">Warning (<span id="bg-count-warning">0</span>)</button>
            <button type="button" data-budget-filter="healthy" class="bg-filter-btn rounded-md border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink">Healthy (<span id="bg-count-healthy">0</span>)</button>
        </div>
        <button type="button" data-action="open-add-budget" class="btn-secondary py-1.5 text-xs">
            <i data-lucide="plus" class="h-3.5 w-3.5"></i>
            <span>New budget</span>
        </button>
    </div>

    <!-- Budgets grid -->
    <div id="bg-cards-grid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <!-- Populated by JS -->
    </div>

    <!-- Empty state -->
    <div id="bg-empty-state" class="hidden panel px-6 py-12 text-center">
        <div class="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-canvas border border-line text-ink-muted">
            <i data-lucide="wallet" class="h-5 w-5"></i>
        </div>
        <h3 class="mt-3 text-sm font-bold text-ink">No budgets match this status</h3>
        <p class="mt-1 text-xs text-ink-muted">Switch status filters or create a budget limit for an expense category.</p>
    </div>

    <!-- Unbudgeted spending callout (shown conditionally by JS) -->
    <div id="bg-unbudgeted-panel" class="hidden panel p-5 border-l-4 border-l-warning">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
                <h3 class="text-sm font-bold text-ink">Unbudgeted Expenses Detected</h3>
                <p id="bg-unbudgeted-text" class="mt-0.5 text-xs text-ink-secondary"></p>
            </div>
            <div id="bg-unbudgeted-actions" class="flex flex-wrap gap-2"></div>
        </div>
    </div>
</section>
