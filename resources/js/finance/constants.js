export const STORAGE_KEY = 'arus_finance_state_v1';

export const EXPENSE_CATEGORIES = [
    { id: 'food', label: 'Food & Dining', icon: 'utensils', color: '#2563EB' },
    { id: 'housing', label: 'Housing & Bills', icon: 'home', color: '#334155' },
    { id: 'transport', label: 'Transportation', icon: 'car', color: '#0E7490' },
    { id: 'shopping', label: 'Shopping', icon: 'shopping-bag', color: '#B45309' },
    { id: 'entertainment', label: 'Entertainment', icon: 'film', color: '#D94F45' },
    { id: 'health', label: 'Health & Personal', icon: 'heart-pulse', color: '#16845B' },
    { id: 'education', label: 'Education', icon: 'book-open', color: '#475569' },
    { id: 'other_expense', label: 'Other Expense', icon: 'tag', color: '#64748B' },
];

export const INCOME_CATEGORIES = [
    { id: 'salary', label: 'Salary & Allowance', icon: 'briefcase', color: '#16845B' },
    { id: 'freelance', label: 'Freelance & Bonus', icon: 'laptop', color: '#2563EB' },
    { id: 'investment', label: 'Investment Return', icon: 'trending-up', color: '#0E7490' },
    { id: 'other_income', label: 'Other Income', icon: 'plus-circle', color: '#64748B' },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const CATEGORY_MAP = Object.fromEntries(
    ALL_CATEGORIES.map((cat) => [cat.id, cat])
);

export const SUGGESTED_PROMPTS = [
    'How much did I spend on food this month?',
    'Why are my expenses higher this month?',
    'Can I afford to buy something worth Rp500.000?',
    'Which category should I reduce?',
    'How much money can I save this month?',
    'Compare my spending between November and December.',
];

export const VIEW_META = {
    overview: {
        title: 'Overview',
        subtitlePrefix: 'Financial snapshot and cash flow for',
        actionLabel: 'Add transaction',
        actionIcon: 'plus',
        actionType: 'add-tx',
    },
    transactions: {
        title: 'Transactions',
        subtitlePrefix: 'Manage, filter, and audit ledger entries in',
        actionLabel: 'Add transaction',
        actionIcon: 'plus',
        actionType: 'add-tx',
    },
    budgets: {
        title: 'Budgets',
        subtitlePrefix: 'Category limits and utilization status for',
        actionLabel: 'New budget',
        actionIcon: 'plus',
        actionType: 'add-budget',
    },
    insights: {
        title: 'Insights',
        subtitlePrefix: 'Trends, comparisons, and spending patterns for',
        actionLabel: 'Ask assistant',
        actionIcon: 'message-square-text',
        actionType: 'open-assistant',
    },
    assistant: {
        title: 'AI Assistant',
        subtitlePrefix: 'Simulated inference-based RAG grounded in',
        actionLabel: 'Add transaction',
        actionIcon: 'plus',
        actionType: 'add-tx',
    },
};

export function createDefaultState() {
    return {
        version: 1,
        activeMonth: '2026-12',
        openingBalance: 9850000,
        savingsTarget: 1000000,
        budgets: [
            { category: 'housing', limit: 1200000 },
            { category: 'food', limit: 1000000 },
            { category: 'transport', limit: 600000 },
            { category: 'shopping', limit: 500000 },
            { category: 'entertainment', limit: 350000 },
            { category: 'health', limit: 350000 },
        ],
        transactions: [
            // --- September 2026 (Income: 4.500.000, Expense: 3.100.000) ---
            { id: 'tx-sep-01', name: 'Monthly Salary', amount: 4000000, category: 'salary', type: 'income', date: '2026-09-01', description: 'Bank transfer payroll' },
            { id: 'tx-sep-02', name: 'Campus Poster Design', amount: 500000, category: 'freelance', type: 'income', date: '2026-09-18', description: 'Freelance layout work' },
            { id: 'tx-sep-03', name: 'Kost Room Rent', amount: 650000, category: 'housing', type: 'expense', date: '2026-09-02', description: 'Monthly room rental' },
            { id: 'tx-sep-04', name: 'PLN Electricity Token', amount: 130000, category: 'housing', type: 'expense', date: '2026-09-04', description: 'Prepaid power voucher' },
            { id: 'tx-sep-05', name: 'Mobile Data & Wi-Fi', amount: 100000, category: 'housing', type: 'expense', date: '2026-09-05', description: 'Monthly connectivity plan' },
            { id: 'tx-sep-06', name: 'Groceries & Daily Meals', amount: 520000, category: 'food', type: 'expense', date: '2026-09-08', description: 'Superindo and warteg meals' },
            { id: 'tx-sep-07', name: 'Restaurants & Coffee', amount: 310000, category: 'food', type: 'expense', date: '2026-09-21', description: 'Dining out and coffee runs' },
            { id: 'tx-sep-08', name: 'MRT & Fuel Expenses', amount: 450000, category: 'transport', type: 'expense', date: '2026-09-12', description: 'Monthly commuter pass and fuel' },
            { id: 'tx-sep-09', name: 'Running Shoes Replacement', amount: 540000, category: 'shopping', type: 'expense', date: '2026-09-14', description: 'Everyday sneakers on sale' },
            { id: 'tx-sep-10', name: 'Streaming & Movie Night', amount: 220000, category: 'entertainment', type: 'expense', date: '2026-09-20', description: 'Monthly subscriptions and cinema' },
            { id: 'tx-sep-11', name: 'Clinic Checkup & Medicine', amount: 180000, category: 'health', type: 'expense', date: '2026-09-24', description: 'Routine pharmacy refill' },

            // --- October 2026 (Income: 4.650.000, Expense: 2.890.000) ---
            { id: 'tx-oct-01', name: 'Monthly Salary', amount: 4100000, category: 'salary', type: 'income', date: '2026-10-01', description: 'Bank transfer payroll' },
            { id: 'tx-oct-02', name: 'Dividend Payout', amount: 550000, category: 'investment', type: 'income', date: '2026-10-16', description: 'Index fund quarterly distribution' },
            { id: 'tx-oct-03', name: 'Kost Room Rent', amount: 650000, category: 'housing', type: 'expense', date: '2026-10-02', description: 'Monthly room rental' },
            { id: 'tx-oct-04', name: 'PLN Electricity Token', amount: 130000, category: 'housing', type: 'expense', date: '2026-10-04', description: 'Prepaid power voucher' },
            { id: 'tx-oct-05', name: 'Mobile Data & Wi-Fi', amount: 100000, category: 'housing', type: 'expense', date: '2026-10-05', description: 'Monthly connectivity plan' },
            { id: 'tx-oct-06', name: 'Monthly Groceries', amount: 490000, category: 'food', type: 'expense', date: '2026-10-09', description: 'Household groceries' },
            { id: 'tx-oct-07', name: 'Lunches & Delivery', amount: 260000, category: 'food', type: 'expense', date: '2026-10-22', description: 'Weekday meals and GrabFood' },
            { id: 'tx-oct-08', name: 'Commuter Pass & GoRide', amount: 390000, category: 'transport', type: 'expense', date: '2026-10-11', description: 'Public transit and ride-hailing' },
            { id: 'tx-oct-09', name: 'Home Essentials & Books', amount: 360000, category: 'shopping', type: 'expense', date: '2026-10-15', description: 'Kitchen items and paperback' },
            { id: 'tx-oct-10', name: 'Subscriptions & Bowling', amount: 250000, category: 'entertainment', type: 'expense', date: '2026-10-19', description: 'Spotify, Netflix, weekend hangout' },
            { id: 'tx-oct-11', name: 'Dental Cleaning & Care', amount: 260000, category: 'health', type: 'expense', date: '2026-10-25', description: 'Semi-annual checkup' },

            // --- November 2026 (Income: 4.800.000, Expense: 2.980.000) ---
            { id: 'tx-nov-01', name: 'Monthly Salary', amount: 4200000, category: 'salary', type: 'income', date: '2026-11-01', description: 'Bank transfer payroll' },
            { id: 'tx-nov-02', name: 'Landing Page Review', amount: 600000, category: 'freelance', type: 'income', date: '2026-11-17', description: 'UX audit consultation' },
            { id: 'tx-nov-03', name: 'Kost Room Rent', amount: 650000, category: 'housing', type: 'expense', date: '2026-11-02', description: 'Monthly room rental' },
            { id: 'tx-nov-04', name: 'PLN Electricity Token', amount: 130000, category: 'housing', type: 'expense', date: '2026-11-04', description: 'Prepaid power voucher' },
            { id: 'tx-nov-05', name: 'Mobile Data & Wi-Fi', amount: 100000, category: 'housing', type: 'expense', date: '2026-11-05', description: 'Monthly connectivity plan' },
            { id: 'tx-nov-06', name: 'Superindo Weekly Groceries', amount: 340000, category: 'food', type: 'expense', date: '2026-11-06', description: 'Produce, rice, eggs, milk' },
            { id: 'tx-nov-07', name: 'Warung Padang & Lunch', amount: 195000, category: 'food', type: 'expense', date: '2026-11-12', description: 'Weekday office lunches' },
            { id: 'tx-nov-08', name: 'Coffee Shop & Snacks', amount: 95000, category: 'food', type: 'expense', date: '2026-11-19', description: 'Afternoon coffee meetings' },
            { id: 'tx-nov-09', name: 'Weekend Family Dinner', amount: 150000, category: 'food', type: 'expense', date: '2026-11-26', description: 'Shared dinner bill' },
            { id: 'tx-nov-10', name: 'MRT & TransJakarta Pass', amount: 150000, category: 'transport', type: 'expense', date: '2026-11-03', description: 'Monthly top-up' },
            { id: 'tx-nov-11', name: 'Fuel & Ride-Hailing', amount: 270000, category: 'transport', type: 'expense', date: '2026-11-18', description: 'Pertalite and GoRide trips' },
            { id: 'tx-nov-12', name: 'Mechanical Keyboard Keycaps', amount: 280000, category: 'shopping', type: 'expense', date: '2026-11-11', description: '11.11 marketplace order' },
            { id: 'tx-nov-13', name: 'Skincare & Basic Tee', amount: 180000, category: 'shopping', type: 'expense', date: '2026-11-21', description: 'Monthly restock' },
            { id: 'tx-nov-14', name: 'Spotify & Netflix Split', amount: 85000, category: 'entertainment', type: 'expense', date: '2026-11-05', description: 'Shared family subscriptions' },
            { id: 'tx-nov-15', name: 'Cinema & Cafe Hangout', amount: 155000, category: 'entertainment', type: 'expense', date: '2026-11-23', description: 'Weekend movie with friends' },
            { id: 'tx-nov-16', name: 'Gym Day Passes & Vitamins', amount: 200000, category: 'health', type: 'expense', date: '2026-11-14', description: 'Fitness and supplements' },

            // --- December 2026 (Income: 5.000.000, Expense: 3.250.000) ---
            { id: 'tx-dec-01', name: 'Monthly Salary', amount: 4200000, category: 'salary', type: 'income', date: '2026-12-01', description: 'Primary monthly payroll' },
            { id: 'tx-dec-02', name: 'UI Design Side Project', amount: 800000, category: 'freelance', type: 'income', date: '2026-12-10', description: 'Dashboard wireframe milestone' },
            { id: 'tx-dec-03', name: 'Kost Room Rent', amount: 650000, category: 'housing', type: 'expense', date: '2026-12-02', description: 'Monthly room rental' },
            { id: 'tx-dec-04', name: 'Indomaret Weekly Groceries', amount: 210000, category: 'food', type: 'expense', date: '2026-12-03', description: 'Pantry staples and milk' },
            { id: 'tx-dec-05', name: 'MRT & TransJakarta Pass', amount: 150000, category: 'transport', type: 'expense', date: '2026-12-03', description: 'Monthly commuter top-up' },
            { id: 'tx-dec-06', name: 'PLN Electricity Token', amount: 130000, category: 'housing', type: 'expense', date: '2026-12-04', description: 'Prepaid 500 kWh voucher' },
            { id: 'tx-dec-07', name: 'Mobile Data & Wi-Fi', amount: 100000, category: 'housing', type: 'expense', date: '2026-12-05', description: 'Telkomsel & shared Wi-Fi' },
            { id: 'tx-dec-08', name: 'Spotify & Netflix Split', amount: 85000, category: 'entertainment', type: 'expense', date: '2026-12-05', description: 'Shared streaming plans' },
            { id: 'tx-dec-09', name: 'Warung Padang Lunch', amount: 45000, category: 'food', type: 'expense', date: '2026-12-06', description: 'QRIS payment near office' },
            { id: 'tx-dec-10', name: 'Pharmacy Vitamins', amount: 85000, category: 'health', type: 'expense', date: '2026-12-06', description: 'Vitamin C and electrolyte pack' },
            { id: 'tx-dec-11', name: 'GoRide to Office', amount: 38000, category: 'transport', type: 'expense', date: '2026-12-07', description: 'Morning commute' },
            { id: 'tx-dec-12', name: 'Coffee & Breakfast', amount: 52000, category: 'food', type: 'expense', date: '2026-12-08', description: 'Iced americano and toast' },
            { id: 'tx-dec-13', name: 'Uniqlo Work Shirt', amount: 199000, category: 'shopping', type: 'expense', date: '2026-12-09', description: 'Button-down cotton shirt' },
            { id: 'tx-dec-14', name: 'GrabFood Dinner', amount: 68000, category: 'food', type: 'expense', date: '2026-12-11', description: 'Ayam geprek & delivery fee' },
            { id: 'tx-dec-15', name: 'Pertalite Fuel Refill', amount: 120000, category: 'transport', type: 'expense', date: '2026-12-12', description: 'Full tank scooter refill' },
            { id: 'tx-dec-16', name: 'Superindo Fresh Produce', amount: 245000, category: 'food', type: 'expense', date: '2026-12-13', description: 'Chicken, veggies, eggs, fruit' },
            { id: 'tx-dec-17', name: 'Indie Music Showcase Ticket', amount: 220000, category: 'entertainment', type: 'expense', date: '2026-12-13', description: 'Weekend live gig entry' },
            { id: 'tx-dec-18', name: 'Desk Organizer & Notebook', amount: 96000, category: 'shopping', type: 'expense', date: '2026-12-14', description: 'Stationery restock' },
            { id: 'tx-dec-19', name: 'GoCar Rainy Commute', amount: 72000, category: 'transport', type: 'expense', date: '2026-12-15', description: 'Evening trip during storm' },
            { id: 'tx-dec-20', name: 'Barbershop & Grooming', amount: 115000, category: 'health', type: 'expense', date: '2026-12-15', description: 'Haircut and toiletries' },
            { id: 'tx-dec-21', name: 'Team Lunch at Bakmi GM', amount: 115000, category: 'food', type: 'expense', date: '2026-12-16', description: 'Year-end lunch gathering' },
            { id: 'tx-dec-22', name: 'Phone Cable & Adapter', amount: 120000, category: 'shopping', type: 'expense', date: '2026-12-17', description: 'USB-C fast charger' },
            { id: 'tx-dec-23', name: 'Kopi Kenangan & Bakery', amount: 65000, category: 'food', type: 'expense', date: '2026-12-18', description: 'Afternoon snack break' },
            { id: 'tx-dec-24', name: 'GrabBike & Parking', amount: 60000, category: 'transport', type: 'expense', date: '2026-12-19', description: 'Weekend errands around town' },
            { id: 'tx-dec-25', name: 'Cinema IMAX Weekend', amount: 90000, category: 'entertainment', type: 'expense', date: '2026-12-19', description: 'Movie ticket and water' },
            { id: 'tx-dec-26', name: 'Weekend Dinner with Friends', amount: 120000, category: 'food', type: 'expense', date: '2026-12-20', description: 'Split bill at local bistro' },
        ],
        chatHistory: [],
    };
}
