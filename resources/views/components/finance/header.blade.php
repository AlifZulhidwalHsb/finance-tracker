<header class="sticky top-0 z-20 h-14 lg:h-16 bg-canvas border-b border-line">
    <div class="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <!-- Left: mobile brand or desktop page heading -->
        <div class="flex min-w-0 items-center gap-3">
            <a href="#overview" data-nav-trigger="overview" class="flex lg:hidden h-8 w-8 shrink-0 items-center justify-center rounded-md bg-ink text-white" aria-label="Arus home">
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M4 17L10 11L14 15L20 7" />
                    <path d="M16 7H20V11" />
                </svg>
            </a>
            <div class="min-w-0">
                <h1 id="page-title" class="truncate text-[16px] lg:text-lg font-bold tracking-tight text-ink leading-tight">Overview</h1>
                <p id="page-subtitle" class="hidden sm:block truncate text-xs text-ink-muted">Financial snapshot and cash flow for December 2026</p>
            </div>
        </div>

        <!-- Right: Period selector & contextual action -->
        <div class="flex shrink-0 items-center gap-2">
            <!-- Month selector -->
            <div class="inline-flex items-center rounded-md border border-line-strong bg-surface shadow-card">
                <button type="button" id="month-prev-btn" class="p-1.5 text-ink-secondary hover:text-ink hover:bg-surface-muted rounded-l-md transition-colors disabled:opacity-35 disabled:hover:bg-transparent" aria-label="Previous month">
                    <i data-lucide="chevron-left" class="h-4 w-4"></i>
                </button>
                <label for="month-select" class="sr-only">Active month</label>
                <select id="month-select" class="border-0 bg-transparent py-1 pl-1 pr-6 text-xs sm:text-sm font-semibold text-ink focus:ring-0 cursor-pointer">
                    <!-- Populated by JS -->
                </select>
                <button type="button" id="month-next-btn" class="p-1.5 text-ink-secondary hover:text-ink hover:bg-surface-muted rounded-r-md transition-colors disabled:opacity-35 disabled:hover:bg-transparent" aria-label="Next month">
                    <i data-lucide="chevron-right" class="h-4 w-4"></i>
                </button>
            </div>

            <!-- Mobile menu for reset demo -->
            <button type="button" data-action="reset-demo" class="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-md border border-line-strong bg-surface text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors" aria-label="Reset demo data" title="Reset demo data">
                <i data-lucide="rotate-ccw" class="h-4 w-4"></i>
            </button>

            <!-- Primary contextual header action -->
            <button type="button" id="header-primary-action" class="btn-primary px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm">
                <i data-lucide="plus" class="h-4 w-4"></i>
                <span class="hidden sm:inline" id="header-primary-label">Add transaction</span>
            </button>
        </div>
    </div>
</header>
