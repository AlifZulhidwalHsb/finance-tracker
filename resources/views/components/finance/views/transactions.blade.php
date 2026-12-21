<section id="view-transactions" class="app-view hidden space-y-5" aria-labelledby="transactions-heading">
    <h2 id="transactions-heading" class="sr-only">Transaction Management</h2>

    <!-- Summary strip -->
    <div class="panel grid grid-cols-2 lg:grid-cols-4 overflow-hidden">
        <div class="px-4 sm:px-5 py-3.5 border-b lg:border-b-0 border-r border-line">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Matching Entries</p>
            <p id="tx-sum-count" class="mt-1 text-lg font-bold text-ink tabular-nums">0</p>
        </div>
        <div class="px-4 sm:px-5 py-3.5 border-b lg:border-b-0 lg:border-r border-line">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Income</p>
            <p id="tx-sum-income" class="mt-1 text-lg font-bold text-positive tabular-nums">Rp0</p>
        </div>
        <div class="px-4 sm:px-5 py-3.5 border-r border-line">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Expenses</p>
            <p id="tx-sum-expense" class="mt-1 text-lg font-bold text-negative tabular-nums">Rp0</p>
        </div>
        <div class="px-4 sm:px-5 py-3.5">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Net Cash Flow</p>
            <p id="tx-sum-net" class="mt-1 text-lg font-bold text-ink tabular-nums">Rp0</p>
        </div>
    </div>

    <!-- Main ledger panel -->
    <div class="panel overflow-hidden">
        <!-- Filters toolbar -->
        <div class="p-4 sm:p-5 border-b border-line space-y-3 bg-surface">
            <div class="flex flex-col md:flex-row md:items-center gap-3">
                <!-- Search -->
                <div class="relative flex-1 min-w-0">
                    <i data-lucide="search" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"></i>
                    <input type="search" id="tx-filter-search" placeholder="Search by name, category, or notes..." class="field-input pl-9 py-2 text-sm">
                </div>

                <!-- Scope toggle: Active month vs All months -->
                <div class="inline-flex shrink-0 rounded-md border border-line bg-canvas p-0.5 text-xs font-medium self-start md:self-auto" role="group" aria-label="Date scope">
                    <button type="button" data-tx-scope="month" class="tx-scope-btn rounded px-2.5 py-1.5 bg-surface text-ink shadow-card">Active Month</button>
                    <button type="button" data-tx-scope="all" class="tx-scope-btn rounded px-2.5 py-1.5 text-ink-muted hover:text-ink">All Months</button>
                </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-5 gap-2.5">
                <div>
                    <label for="tx-filter-type" class="sr-only">Filter by type</label>
                    <select id="tx-filter-type" class="field-input py-1.5 text-xs sm:text-sm">
                        <option value="all">All types</option>
                        <option value="expense">Expenses only</option>
                        <option value="income">Income only</option>
                    </select>
                </div>
                <div>
                    <label for="tx-filter-category" class="sr-only">Filter by category</label>
                    <select id="tx-filter-category" class="field-input py-1.5 text-xs sm:text-sm">
                        <option value="all">All categories</option>
                    </select>
                </div>
                <div>
                    <label for="tx-filter-from" class="sr-only">From date</label>
                    <input type="date" id="tx-filter-from" class="field-input py-1.5 text-xs sm:text-sm tabular-nums" title="From date">
                </div>
                <div>
                    <label for="tx-filter-to" class="sr-only">To date</label>
                    <input type="date" id="tx-filter-to" class="field-input py-1.5 text-xs sm:text-sm tabular-nums" title="To date">
                </div>
                <div class="col-span-2 sm:col-span-4 xl:col-span-1 flex items-center gap-2">
                    <label for="tx-filter-sort" class="sr-only">Sort transactions</label>
                    <select id="tx-filter-sort" class="field-input py-1.5 text-xs sm:text-sm flex-1">
                        <option value="date-desc">Newest first</option>
                        <option value="date-asc">Oldest first</option>
                        <option value="amount-desc">Highest amount</option>
                        <option value="amount-asc">Lowest amount</option>
                        <option value="name-asc">Name A–Z</option>
                    </select>
                    <button type="button" id="tx-filter-reset" class="hidden shrink-0 btn-secondary py-1.5 px-2.5 text-xs" title="Reset filters">
                        Reset
                    </button>
                </div>
            </div>
        </div>

        <!-- Desktop Table -->
        <div class="hidden md:block overflow-x-auto">
            <table class="w-full text-left border-collapse">
                <thead>
                    <tr class="bg-canvas border-b border-line text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                        <th class="px-5 py-3">Transaction</th>
                        <th class="px-4 py-3">Category</th>
                        <th class="px-4 py-3">Date</th>
                        <th class="px-4 py-3">Type</th>
                        <th class="px-4 py-3 text-right">Amount</th>
                        <th class="px-5 py-3 text-right w-24">Actions</th>
                    </tr>
                </thead>
                <tbody id="tx-table-body" class="divide-y divide-line text-sm">
                    <!-- Populated by JS -->
                </tbody>
            </table>
        </div>

        <!-- Mobile List -->
        <div id="tx-mobile-list" class="md:hidden divide-y divide-line">
            <!-- Populated by JS -->
        </div>

        <!-- Empty State -->
        <div id="tx-empty-state" class="hidden px-6 py-12 text-center">
            <div class="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-canvas border border-line text-ink-muted">
                <i data-lucide="search-x" class="h-5 w-5"></i>
            </div>
            <h3 class="mt-3 text-sm font-bold text-ink">No matching transactions</h3>
            <p class="mt-1 text-xs text-ink-muted max-w-xs mx-auto">Try adjusting your search query, category, or date range filters, or record a new transaction.</p>
            <div class="mt-4 flex items-center justify-center gap-2">
                <button type="button" id="tx-empty-clear" class="btn-secondary text-xs py-1.5">Clear filters</button>
                <button type="button" data-action="open-add-tx" class="btn-primary text-xs py-1.5">Add transaction</button>
            </div>
        </div>
    </div>
</section>
