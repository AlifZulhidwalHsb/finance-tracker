<aside class="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 lg:flex-col bg-surface border-r border-line" aria-label="Primary navigation">
    <!-- Brand -->
    <div class="flex h-16 shrink-0 items-center justify-between px-5 border-b border-line">
        <a href="#overview" data-nav-trigger="overview" class="flex items-center gap-2.5 group">
            <span class="flex h-8 w-8 items-center justify-center rounded-md bg-ink text-white">
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M4 17L10 11L14 15L20 7" />
                    <path d="M16 7H20V11" />
                </svg>
            </span>
            <span class="flex flex-col leading-tight">
                <span class="text-[15px] font-bold tracking-tight text-ink">Arus</span>
                <span class="text-[11px] font-medium text-ink-muted">Personal Ledger</span>
            </span>
        </a>
    </div>

    <!-- Navigation links -->
    <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-1 thin-scroll" aria-label="Main sections">
        <p class="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Workspace</p>
        <button type="button" data-nav-trigger="overview" aria-current="page" class="nav-item w-full text-left">
            <i data-lucide="layout-dashboard" class="h-[18px] w-[18px] shrink-0"></i>
            <span>Overview</span>
        </button>
        <button type="button" data-nav-trigger="transactions" class="nav-item w-full text-left">
            <i data-lucide="arrow-left-right" class="h-[18px] w-[18px] shrink-0"></i>
            <span class="flex-1">Transactions</span>
            <span id="sidebar-tx-count" class="text-[11px] font-medium text-ink-muted tabular-nums">0</span>
        </button>
        <button type="button" data-nav-trigger="budgets" class="nav-item w-full text-left">
            <i data-lucide="wallet" class="h-[18px] w-[18px] shrink-0"></i>
            <span class="flex-1">Budgets</span>
            <span id="sidebar-budget-alert" class="hidden rounded px-1.5 py-0.5 text-[10px] font-semibold bg-negative-soft text-negative tabular-nums">0</span>
        </button>
        <button type="button" data-nav-trigger="insights" class="nav-item w-full text-left">
            <i data-lucide="bar-chart-3" class="h-[18px] w-[18px] shrink-0"></i>
            <span>Insights</span>
        </button>

        <div class="pt-4 mt-4 border-t border-line">
            <p class="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Intelligence</p>
            <button type="button" data-nav-trigger="assistant" class="nav-item w-full text-left">
                <i data-lucide="message-square-text" class="h-[18px] w-[18px] shrink-0"></i>
                <span class="flex-1">AI Assistant</span>
                <span class="font-mono text-[10px] font-medium text-ink-muted">RAG</span>
            </button>
        </div>
    </nav>

    <!-- Local demo status & profile -->
    <div class="border-t border-line p-3 space-y-2.5">
        <div class="flex items-center gap-2.5 rounded-md bg-canvas px-3 py-2.5">
            <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent-soft text-xs font-bold text-accent">DP</div>
            <div class="min-w-0 flex-1">
                <p class="truncate text-xs font-semibold text-ink">Dimas Pratama</p>
                <p class="truncate text-[11px] text-ink-muted">Local demo · IDR</p>
            </div>
        </div>
        <button type="button" data-action="reset-demo" class="w-full flex items-center justify-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors">
            <i data-lucide="rotate-ccw" class="h-3.5 w-3.5"></i>
            <span>Reset demo data</span>
        </button>
    </div>
</aside>
