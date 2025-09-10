/**
 * Sample Data for Budget Tracker
 * 
 * Provides realistic sample data to demonstrate the application immediately.
 * Includes diverse transaction types, categories, budgets, and goals.
 */

// Sample categories
const sampleCategories = [
    // Income categories
    { id: 'cat_income_1', name: 'Salary', type: 'income', description: 'Regular salary income', color: '#10b981', icon: 'fas fa-briefcase' },
    { id: 'cat_income_2', name: 'Freelance', type: 'income', description: 'Freelance work income', color: '#059669', icon: 'fas fa-laptop' },
    { id: 'cat_income_3', name: 'Investment', type: 'income', description: 'Investment returns', color: '#047857', icon: 'fas fa-chart-line' },
    { id: 'cat_income_4', name: 'Business', type: 'income', description: 'Business income', color: '#065f46', icon: 'fas fa-store' },
    { id: 'cat_income_5', name: 'Gift', type: 'income', description: 'Gifts and bonuses', color: '#064e3b', icon: 'fas fa-gift' },
    
    // Expense categories
    { id: 'cat_expense_1', name: 'Food & Dining', type: 'expense', description: 'Restaurants, groceries, food delivery', color: '#ef4444', icon: 'fas fa-utensils' },
    { id: 'cat_expense_2', name: 'Transportation', type: 'expense', description: 'Gas, public transport, rideshare', color: '#dc2626', icon: 'fas fa-car' },
    { id: 'cat_expense_3', name: 'Housing', type: 'expense', description: 'Rent, mortgage, utilities', color: '#b91c1c', icon: 'fas fa-home' },
    { id: 'cat_expense_4', name: 'Entertainment', type: 'expense', description: 'Movies, games, subscriptions', color: '#f59e0b', icon: 'fas fa-gamepad' },
    { id: 'cat_expense_5', name: 'Shopping', type: 'expense', description: 'Clothing, electronics, general shopping', color: '#d97706', icon: 'fas fa-shopping-cart' },
    { id: 'cat_expense_6', name: 'Healthcare', type: 'expense', description: 'Medical expenses, insurance', color: '#b45309', icon: 'fas fa-medkit' },
    { id: 'cat_expense_7', name: 'Education', type: 'expense', description: 'Books, courses, tuition', color: '#8b5cf6', icon: 'fas fa-graduation-cap' },
    { id: 'cat_expense_8', name: 'Travel', type: 'expense', description: 'Vacation, business travel', color: '#7c3aed', icon: 'fas fa-plane' },
    { id: 'cat_expense_9', name: 'Utilities', type: 'expense', description: 'Electricity, water, internet', color: '#6d28d9', icon: 'fas fa-bolt' },
    { id: 'cat_expense_10', name: 'Personal Care', type: 'expense', description: 'Haircuts, skincare, gym', color: '#5b21b6', icon: 'fas fa-spa' }
];

// Generate sample transactions for the last 6 months
const generateSampleTransactions = () => {
    const transactions = [];
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);
    
    // Income transactions
    const incomeCategories = sampleCategories.filter(cat => cat.type === 'income');
    const expenseCategories = sampleCategories.filter(cat => cat.type === 'expense');
    
    // Regular salary (monthly)
    for (let i = 0; i < 6; i++) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        transactions.push({
            id: `txn_salary_${i}`,
            description: 'Monthly Salary',
            amount: 4500 + Math.random() * 500, // $4500-$5000
            type: 'income',
            category: 'Salary',
            date: date,
            notes: 'Regular monthly salary payment',
            createdAt: date,
            updatedAt: date
        });
    }
    
    // Freelance income (irregular)
    for (let i = 0; i < 8; i++) {
        const date = new Date(sixMonthsAgo.getTime() + Math.random() * (now.getTime() - sixMonthsAgo.getTime()));
        transactions.push({
            id: `txn_freelance_${i}`,
            description: `Freelance Project ${i + 1}`,
            amount: 800 + Math.random() * 1200, // $800-$2000
            type: 'income',
            category: 'Freelance',
            date: date,
            notes: 'Web development project',
            createdAt: date,
            updatedAt: date
        });
    }
    
    // Investment returns (quarterly)
    for (let i = 0; i < 2; i++) {
        const date = new Date(now.getFullYear(), now.getMonth() - (i * 3), 15);
        transactions.push({
            id: `txn_investment_${i}`,
            description: 'Investment Returns',
            amount: 200 + Math.random() * 300, // $200-$500
            type: 'income',
            category: 'Investment',
            date: date,
            notes: 'Quarterly dividend payments',
            createdAt: date,
            updatedAt: date
        });
    }
    
    // Expense transactions - generate realistic spending patterns
    const expenseDescriptions = {
        'Food & Dining': [
            'Grocery Shopping', 'Restaurant Dinner', 'Coffee Shop', 'Food Delivery',
            'Lunch with Colleagues', 'Weekend Brunch', 'Takeout', 'Grocery Store'
        ],
        'Transportation': [
            'Gas Station', 'Uber Ride', 'Public Transport', 'Car Maintenance',
            'Parking Fee', 'Taxi', 'Bus Pass', 'Car Insurance'
        ],
        'Housing': [
            'Rent Payment', 'Electricity Bill', 'Water Bill', 'Internet Bill',
            'Property Tax', 'Home Insurance', 'Maintenance', 'Cleaning Service'
        ],
        'Entertainment': [
            'Netflix Subscription', 'Movie Theater', 'Concert Tickets', 'Video Game',
            'Spotify Premium', 'Book Purchase', 'Gaming Console', 'Streaming Service'
        ],
        'Shopping': [
            'Clothing Store', 'Electronics Purchase', 'Online Shopping', 'Department Store',
            'Shoe Store', 'Accessories', 'Home Decor', 'Gift Purchase'
        ],
        'Healthcare': [
            'Doctor Visit', 'Pharmacy', 'Dental Checkup', 'Health Insurance',
            'Prescription', 'Eye Exam', 'Physical Therapy', 'Medical Test'
        ],
        'Education': [
            'Online Course', 'Book Purchase', 'Workshop Fee', 'Software License',
            'Conference Ticket', 'Training Program', 'Certification', 'Tutorial'
        ],
        'Travel': [
            'Flight Ticket', 'Hotel Booking', 'Car Rental', 'Travel Insurance',
            'Vacation Package', 'Business Trip', 'Weekend Getaway', 'Travel Gear'
        ],
        'Utilities': [
            'Electricity Bill', 'Water Bill', 'Internet Bill', 'Phone Bill',
            'Cable TV', 'Trash Service', 'Heating Bill', 'Security System'
        ],
        'Personal Care': [
            'Haircut', 'Gym Membership', 'Skincare Products', 'Massage',
            'Dental Cleaning', 'Spa Treatment', 'Personal Trainer', 'Beauty Products'
        ]
    };
    
    // Generate expense transactions
    for (let i = 0; i < 150; i++) {
        const category = expenseCategories[Math.floor(Math.random() * expenseCategories.length)];
        const descriptions = expenseDescriptions[category.name] || ['Expense'];
        const description = descriptions[Math.floor(Math.random() * descriptions.length)];
        
        const date = new Date(sixMonthsAgo.getTime() + Math.random() * (now.getTime() - sixMonthsAgo.getTime()));
        
        // Generate realistic amounts based on category
        let amount;
        switch (category.name) {
            case 'Food & Dining':
                amount = 5 + Math.random() * 95; // $5-$100
                break;
            case 'Transportation':
                amount = 10 + Math.random() * 90; // $10-$100
                break;
            case 'Housing':
                amount = 50 + Math.random() * 450; // $50-$500
                break;
            case 'Entertainment':
                amount = 5 + Math.random() * 145; // $5-$150
                break;
            case 'Shopping':
                amount = 20 + Math.random() * 180; // $20-$200
                break;
            case 'Healthcare':
                amount = 25 + Math.random() * 175; // $25-$200
                break;
            case 'Education':
                amount = 30 + Math.random() * 170; // $30-$200
                break;
            case 'Travel':
                amount = 100 + Math.random() * 400; // $100-$500
                break;
            case 'Utilities':
                amount = 20 + Math.random() * 80; // $20-$100
                break;
            case 'Personal Care':
                amount = 15 + Math.random() * 85; // $15-$100
                break;
            default:
                amount = 10 + Math.random() * 90; // $10-$100
        }
        
        transactions.push({
            id: `txn_expense_${i}`,
            description: description,
            amount: Math.round(amount * 100) / 100, // Round to 2 decimal places
            type: 'expense',
            category: category.name,
            date: date,
            notes: Math.random() > 0.7 ? 'Additional notes for this transaction' : '',
            createdAt: date,
            updatedAt: date
        });
    }
    
    // Sort transactions by date (newest first)
    return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
};

// Sample budgets
const sampleBudgets = [
    {
        id: 'budget_1',
        category: 'Food & Dining',
        amount: 600,
        period: 'monthly',
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        id: 'budget_2',
        category: 'Transportation',
        amount: 300,
        period: 'monthly',
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        id: 'budget_3',
        category: 'Entertainment',
        amount: 200,
        period: 'monthly',
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        id: 'budget_4',
        category: 'Shopping',
        amount: 400,
        period: 'monthly',
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        id: 'budget_5',
        category: 'Healthcare',
        amount: 150,
        period: 'monthly',
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        id: 'budget_6',
        category: 'Travel',
        amount: 800,
        period: 'yearly',
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        id: 'budget_7',
        category: 'Education',
        amount: 500,
        period: 'yearly',
        createdAt: new Date(),
        updatedAt: new Date()
    }
];

// Sample financial goals
const sampleGoals = [
    {
        id: 'goal_1',
        title: 'Emergency Fund',
        targetAmount: 10000,
        currentAmount: 3500,
        deadline: new Date(new Date().getFullYear() + 1, 11, 31), // End of next year
        priority: 'high',
        description: 'Build an emergency fund to cover 6 months of expenses',
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        id: 'goal_2',
        title: 'Vacation Fund',
        targetAmount: 3000,
        currentAmount: 1200,
        deadline: new Date(new Date().getFullYear(), 11, 15), // December 15th
        priority: 'medium',
        description: 'Save for a dream vacation to Europe',
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        id: 'goal_3',
        title: 'New Laptop',
        targetAmount: 2000,
        currentAmount: 800,
        deadline: new Date(new Date().getFullYear(), 5, 30), // June 30th
        priority: 'medium',
        description: 'Save for a new MacBook Pro for work',
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        id: 'goal_4',
        title: 'Home Down Payment',
        targetAmount: 50000,
        currentAmount: 15000,
        deadline: new Date(new Date().getFullYear() + 3, 11, 31), // End of 3 years
        priority: 'high',
        description: 'Save for a down payment on a house',
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        id: 'goal_5',
        title: 'Retirement Fund',
        targetAmount: 100000,
        currentAmount: 25000,
        deadline: new Date(new Date().getFullYear() + 10, 11, 31), // 10 years from now
        priority: 'high',
        description: 'Long-term retirement savings goal',
        createdAt: new Date(),
        updatedAt: new Date()
    },
    {
        id: 'goal_6',
        title: 'Car Upgrade',
        targetAmount: 15000,
        currentAmount: 5000,
        deadline: new Date(new Date().getFullYear() + 1, 5, 30), // June next year
        priority: 'low',
        description: 'Save for a newer, more reliable car',
        createdAt: new Date(),
        updatedAt: new Date()
    }
];

// Export sample data
export const sampleData = {
    categories: sampleCategories,
    transactions: generateSampleTransactions(),
    budgets: sampleBudgets,
    goals: sampleGoals,
    metadata: {
        generatedAt: new Date().toISOString(),
        version: '1.0.0',
        description: 'Sample data for Budget Tracker demonstration',
        transactionCount: generateSampleTransactions().length,
        categoryCount: sampleCategories.length,
        budgetCount: sampleBudgets.length,
        goalCount: sampleGoals.length
    }
};

// Export individual arrays for convenience
export { sampleCategories, sampleBudgets, sampleGoals };
export const sampleTransactions = generateSampleTransactions();
