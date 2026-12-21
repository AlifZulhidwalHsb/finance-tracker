<section id="view-assistant" class="app-view hidden" aria-labelledby="assistant-heading">
    <h2 id="assistant-heading" class="sr-only">AI Financial Assistant (Simulated RAG)</h2>

    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <!-- Main conversational workspace -->
        <div class="xl:col-span-8 panel flex flex-col h-[calc(100dvh-10.5rem)] lg:h-[calc(100dvh-7.5rem)] min-h-[520px] max-h-[820px] overflow-hidden">
            <!-- Assistant top bar -->
            <div class="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-line bg-surface shrink-0">
                <div class="min-w-0">
                    <div class="flex items-center gap-2">
                        <h3 class="text-sm font-bold text-ink truncate">Financial Query Engine</h3>
                        <span class="font-mono text-[10px] font-medium px-1.5 py-0.5 rounded bg-canvas border border-line text-ink-secondary shrink-0">Local RAG Sim</span>
                    </div>
                    <p class="text-xs text-ink-muted truncate mt-0.5">Retrieves from your local transaction and budget records before answering.</p>
                </div>
                <button type="button" id="rag-clear-btn" class="btn-ghost text-xs shrink-0">
                    <i data-lucide="trash-2" class="h-3.5 w-3.5"></i>
                    <span class="hidden sm:inline">Clear chat</span>
                </button>
            </div>

            <!-- Scrollable messages -->
            <div id="rag-messages" class="flex-1 overflow-y-auto px-4 sm:px-5 py-5 space-y-5 thin-scroll bg-canvas/40">
                <!-- Populated by JS (empty state or conversation) -->
            </div>

            <!-- Composer -->
            <div class="border-t border-line bg-surface p-3 sm:p-4 shrink-0">
                <form id="rag-form" class="flex items-end gap-2" novalidate>
                    <label for="rag-input" class="sr-only">Ask a financial question</label>
                    <textarea id="rag-input" rows="1" maxlength="320" placeholder="Ask about your spending, budgets, affordability, or month comparisons..." class="field-input resize-none py-2.5 text-sm max-h-28 thin-scroll" autocomplete="off"></textarea>
                    <button type="submit" id="rag-send-btn" class="btn-primary h-[42px] px-4 shrink-0">
                        <i data-lucide="send" class="h-4 w-4"></i>
                        <span class="hidden sm:inline">Ask</span>
                    </button>
                </form>
                <div class="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                    <span>Answers are deterministic simulations based on local mock records — no external LLM connected.</span>
                    <span class="hidden sm:inline font-mono">Enter to send</span>
                </div>
            </div>
        </div>

        <!-- Right rail: Retrieval Scope & Quick Prompts -->
        <aside class="xl:col-span-4 space-y-4">
            <div class="panel p-5">
                <div class="flex items-center justify-between gap-2">
                    <h3 class="text-sm font-bold text-ink">Active Knowledge Scope</h3>
                    <span class="status-chip bg-positive-soft text-positive">Synced</span>
                </div>
                <p class="mt-1 text-xs text-ink-muted">Records indexed locally and available for retrieval when you ask a question.</p>
                <dl class="mt-4 divide-y divide-line text-xs">
                    <div class="flex items-center justify-between py-2">
                        <dt class="text-ink-secondary">Total transactions</dt>
                        <dd id="rag-scope-tx" class="font-semibold text-ink tabular-nums">0 records</dd>
                    </div>
                    <div class="flex items-center justify-between py-2">
                        <dt class="text-ink-secondary">Active budgets</dt>
                        <dd id="rag-scope-budgets" class="font-semibold text-ink tabular-nums">0 categories</dd>
                    </div>
                    <div class="flex items-center justify-between py-2">
                        <dt class="text-ink-secondary">Date coverage</dt>
                        <dd id="rag-scope-months" class="font-semibold text-ink tabular-nums">—</dd>
                    </div>
                    <div class="flex items-center justify-between py-2">
                        <dt class="text-ink-secondary">Focus period</dt>
                        <dd id="rag-scope-active" class="font-semibold text-ink tabular-nums">—</dd>
                    </div>
                    <div class="flex items-center justify-between py-2">
                        <dt class="text-ink-secondary">Monthly net flow</dt>
                        <dd id="rag-scope-net" class="font-semibold text-ink tabular-nums">Rp0</dd>
                    </div>
                </dl>
            </div>

            <div class="panel p-5">
                <h3 class="text-sm font-bold text-ink">Suggested Questions</h3>
                <p class="mt-1 text-xs text-ink-muted">Select a prompt to inspect how context retrieval and inference work.</p>
                <div id="rag-sidebar-prompts" class="mt-3 space-y-1.5">
                    <!-- Populated by JS -->
                </div>
            </div>

            <div class="rounded-lg border border-line bg-canvas p-4 text-xs leading-relaxed text-ink-secondary">
                <p class="font-semibold text-ink mb-1">How this simulation works</p>
                <ol class="list-decimal list-inside space-y-1 text-[11px]">
                    <li>Classifies question intent, amount, category, and month.</li>
                    <li>Retrieves matching entries from your local ledger state.</li>
                    <li>Computes exact IDR totals and comparisons.</li>
                    <li>Renders a grounded reply with expandable source evidence.</li>
                </ol>
            </div>
        </aside>
    </div>
</section>
