<x-finance.layout title="Arus — Personal Finance & Budgeting">
    <div id="finance-app" class="min-h-screen bg-canvas">
        <x-finance.sidebar />

        <div class="lg:pl-60 flex min-h-screen flex-col">
            <x-finance.header />

            <main class="flex-1 w-full mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:pb-10">
                <x-finance.views.overview />
                <x-finance.views.transactions />
                <x-finance.views.budgets />
                <x-finance.views.insights />
                <x-finance.views.assistant />
            </main>
        </div>

        <x-finance.mobile-nav />
        <x-finance.modals />
    </div>
</x-finance.layout>
