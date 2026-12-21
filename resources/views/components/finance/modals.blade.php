<!-- Transaction Drawer Modal -->
<div id="tx-modal" class="fixed inset-0 z-50 hidden" role="dialog" aria-modal="true" aria-labelledby="tx-modal-title">
    <div class="fixed inset-0 bg-ink/40 transition-opacity" data-close-modal="tx-modal"></div>
    <div class="fixed inset-y-0 right-0 flex w-full max-w-md flex-col bg-surface border-l border-line shadow-modal">
        <div class="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
                <h2 id="tx-modal-title" class="text-base font-bold text-ink">Add Transaction</h2>
                <p class="text-xs text-ink-muted">Record an income or expense entry in your local ledger.</p>
            </div>
            <button type="button" class="rounded-md p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors" data-close-modal="tx-modal" aria-label="Close modal">
                <i data-lucide="x" class="h-5 w-5"></i>
            </button>
        </div>

        <form id="tx-form" class="flex-1 overflow-y-auto px-5 py-5 space-y-4 thin-scroll" novalidate>
            <input type="hidden" id="tx-id" value="">

            <!-- Type toggle -->
            <div>
                <span class="field-label">Transaction type</span>
                <div class="grid grid-cols-2 gap-2 p-1 rounded-md bg-canvas border border-line" role="radiogroup" aria-label="Transaction type">
                    <button type="button" data-tx-type="expense" class="tx-type-btn rounded py-2 text-sm font-semibold transition-colors bg-surface text-negative shadow-card border border-line">
                        Expense
                    </button>
                    <button type="button" data-tx-type="income" class="tx-type-btn rounded py-2 text-sm font-medium transition-colors text-ink-secondary hover:text-ink border border-transparent">
                        Income
                    </button>
                </div>
                <input type="hidden" id="tx-type" value="expense">
            </div>

            <!-- Amount -->
            <div>
                <label for="tx-amount" class="field-label">Amount (IDR)</label>
                <div class="relative">
                    <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm font-semibold text-ink-muted">Rp</span>
                    <input type="number" id="tx-amount" min="1" step="100" placeholder="50000" class="field-input pl-10 font-semibold tabular-nums" required>
                </div>
                <p id="tx-amount-preview" class="mt-1 text-[11px] text-ink-muted tabular-nums">Enter amount in Rupiah (e.g. 45000)</p>
                <p id="tx-amount-error" class="mt-1 hidden text-xs font-medium text-negative"></p>
            </div>

            <!-- Title -->
            <div>
                <label for="tx-name" class="field-label">Transaction name</label>
                <input type="text" id="tx-name" maxlength="80" placeholder="e.g. Lunch at Warung Padang" class="field-input" required>
                <p id="tx-name-error" class="mt-1 hidden text-xs font-medium text-negative"></p>
            </div>

            <!-- Category & Date -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label for="tx-category" class="field-label">Category</label>
                    <select id="tx-category" class="field-input" required></select>
                    <p id="tx-category-error" class="mt-1 hidden text-xs font-medium text-negative"></p>
                </div>
                <div>
                    <label for="tx-date" class="field-label">Date</label>
                    <input type="date" id="tx-date" class="field-input tabular-nums" required>
                    <p id="tx-date-error" class="mt-1 hidden text-xs font-medium text-negative"></p>
                </div>
            </div>

            <!-- Notes -->
            <div>
                <label for="tx-description" class="field-label">Description <span class="font-normal normal-case text-ink-muted">(optional)</span></label>
                <textarea id="tx-description" rows="3" maxlength="240" placeholder="Add context, payment method, or notes..." class="field-input resize-none"></textarea>
            </div>
        </form>

        <div class="flex items-center justify-between gap-3 border-t border-line bg-canvas px-5 py-3.5">
            <button type="button" id="tx-delete-in-modal" class="hidden btn-ghost text-negative hover:bg-negative-soft hover:text-negative">
                <i data-lucide="trash-2" class="h-4 w-4"></i>
                <span>Delete</span>
            </button>
            <div class="ml-auto flex items-center gap-2">
                <button type="button" class="btn-secondary" data-close-modal="tx-modal">Cancel</button>
                <button type="submit" form="tx-form" id="tx-submit-btn" class="btn-primary">Save transaction</button>
            </div>
        </div>
    </div>
</div>

<!-- Budget Modal -->
<div id="budget-modal" class="fixed inset-0 z-50 hidden" role="dialog" aria-modal="true" aria-labelledby="budget-modal-title">
    <div class="fixed inset-0 bg-ink/40 transition-opacity" data-close-modal="budget-modal"></div>
    <div class="fixed inset-0 flex items-center justify-center p-4 pointer-events-none">
    <div class="pointer-events-auto relative z-10 w-full max-w-md rounded-xl bg-surface border border-line shadow-modal overflow-hidden">
        <div class="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
                <h2 id="budget-modal-title" class="text-base font-bold text-ink">Add Budget</h2>
                <p class="text-xs text-ink-muted">Set a monthly spending limit for an expense category.</p>
            </div>
            <button type="button" class="rounded-md p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors" data-close-modal="budget-modal" aria-label="Close modal">
                <i data-lucide="x" class="h-5 w-5"></i>
            </button>
        </div>

        <form id="budget-form" class="px-5 py-5 space-y-4" novalidate>
            <input type="hidden" id="budget-edit-category" value="">
            <div>
                <label for="budget-category" class="field-label">Expense category</label>
                <select id="budget-category" class="field-input" required></select>
                <p id="budget-category-error" class="mt-1 hidden text-xs font-medium text-negative"></p>
            </div>
            <div>
                <label for="budget-limit" class="field-label">Monthly limit (IDR)</label>
                <div class="relative">
                    <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm font-semibold text-ink-muted">Rp</span>
                    <input type="number" id="budget-limit" min="1000" step="10000" placeholder="500000" class="field-input pl-10 font-semibold tabular-nums" required>
                </div>
                <p id="budget-current-spent" class="mt-1 text-[11px] text-ink-muted tabular-nums"></p>
                <p id="budget-limit-error" class="mt-1 hidden text-xs font-medium text-negative"></p>
            </div>
        </form>

        <div class="flex items-center justify-end gap-2 border-t border-line bg-canvas px-5 py-3.5">
            <button type="button" class="btn-secondary" data-close-modal="budget-modal">Cancel</button>
            <button type="submit" form="budget-form" id="budget-submit-btn" class="btn-primary">Save budget</button>
        </div>
    </div>
    </div>
</div>

<!-- Savings Target Modal -->
<div id="savings-modal" class="fixed inset-0 z-50 hidden" role="dialog" aria-modal="true" aria-labelledby="savings-modal-title">
    <div class="fixed inset-0 bg-ink/40 transition-opacity" data-close-modal="savings-modal"></div>
    <div class="fixed inset-0 flex items-center justify-center p-4 pointer-events-none">
    <div class="pointer-events-auto relative z-10 w-full max-w-sm rounded-xl bg-surface border border-line shadow-modal overflow-hidden">
        <div class="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 id="savings-modal-title" class="text-base font-bold text-ink">Monthly Savings Target</h2>
            <button type="button" class="rounded-md p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors" data-close-modal="savings-modal" aria-label="Close modal">
                <i data-lucide="x" class="h-5 w-5"></i>
            </button>
        </div>
        <form id="savings-form" class="px-5 py-5 space-y-3" novalidate>
            <p class="text-xs text-ink-muted">Used to track monthly savings progress, insights, and AI Assistant affordability checks.</p>
            <div>
                <label for="savings-target-input" class="field-label">Target amount (IDR)</label>
                <div class="relative">
                    <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm font-semibold text-ink-muted">Rp</span>
                    <input type="number" id="savings-target-input" min="0" step="50000" class="field-input pl-10 font-semibold tabular-nums" required>
                </div>
                <p id="savings-target-error" class="mt-1 hidden text-xs font-medium text-negative"></p>
            </div>
        </form>
        <div class="flex items-center justify-end gap-2 border-t border-line bg-canvas px-5 py-3.5">
            <button type="button" class="btn-secondary" data-close-modal="savings-modal">Cancel</button>
            <button type="submit" form="savings-form" class="btn-primary">Update target</button>
        </div>
    </div>
    </div>
</div>

<!-- Confirmation Dialog -->
<div id="confirm-modal" class="fixed inset-0 z-50 hidden" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
    <div class="fixed inset-0 bg-ink/40 transition-opacity" data-close-modal="confirm-modal"></div>
    <div class="fixed inset-0 flex items-center justify-center p-4 pointer-events-none">
    <div class="pointer-events-auto relative z-10 w-full max-w-sm rounded-xl bg-surface border border-line shadow-modal overflow-hidden">
        <div class="px-5 py-5">
            <div class="flex items-start gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-negative-soft text-negative">
                    <i data-lucide="alert-triangle" class="h-4 w-4"></i>
                </span>
                <div>
                    <h2 id="confirm-title" class="text-sm font-bold text-ink">Confirm action</h2>
                    <p id="confirm-message" class="mt-1 text-xs leading-relaxed text-ink-secondary">Are you sure you want to proceed?</p>
                </div>
            </div>
        </div>
        <div class="flex items-center justify-end gap-2 border-t border-line bg-canvas px-5 py-3">
            <button type="button" class="btn-secondary py-1.5 text-xs" data-close-modal="confirm-modal">Cancel</button>
            <button type="button" id="confirm-accept-btn" class="btn-danger py-1.5 text-xs">Confirm</button>
        </div>
    </div>
    </div>
</div>

<!-- Toast Container -->
<div id="toast-container" class="fixed bottom-20 lg:bottom-5 right-4 lg:right-6 z-50 flex flex-col gap-2 pointer-events-none max-w-xs w-[calc(100%-2rem)]" aria-live="polite" aria-atomic="true"></div>
