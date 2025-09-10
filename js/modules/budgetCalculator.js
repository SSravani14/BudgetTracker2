/**
 * Budget Calculator Module
 * 
 * Handles all financial calculations, budget analysis, and statistical computations.
 * Demonstrates advanced JavaScript concepts including:
 * - Complex mathematical algorithms
 * - Statistical analysis and data processing
 * - Date manipulation and period calculations
 * - Performance optimization with memoization
 * - Functional programming patterns
 */

class BudgetCalculator {
    constructor(dataManager) {
        this.dataManager = dataManager;
        
        // Cache for expensive calculations
        this.calculationCache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
        
        // Statistical analysis tools
        this.statisticalMethods = {
            mean: this.calculateMean.bind(this),
            median: this.calculateMedian.bind(this),
            mode: this.calculateMode.bind(this),
            standardDeviation: this.calculateStandardDeviation.bind(this),
            variance: this.calculateVariance.bind(this),
            correlation: this.calculateCorrelation.bind(this)
        };
    }

    /**
     * Calculate period statistics for dashboard
     * @param {string} period - Period type (month, quarter, year)
     * @returns {Promise<Object>} Period statistics
     */
    async calculatePeriodStats(period = 'month') {
        const cacheKey = `period-stats-${period}`;
        const cached = this.getCachedResult(cacheKey);
        if (cached) return cached;

        try {
            const dateRange = this.getDateRange(period);
            const transactions = await this.dataManager.getTransactions();
            const budgets = await this.dataManager.getBudgets();
            
            const periodTransactions = this.filterTransactionsByDateRange(transactions, dateRange);
            const previousPeriodTransactions = this.getPreviousPeriodTransactions(transactions, dateRange, period);
            
            const stats = {
                // Current period totals
                totalIncome: this.calculateTotalByType(periodTransactions, 'income'),
                totalExpenses: this.calculateTotalByType(periodTransactions, 'expense'),
                netSavings: 0,
                savingsRate: 0,
                
                // Previous period totals for comparison
                previousTotalIncome: this.calculateTotalByType(previousPeriodTransactions, 'income'),
                previousTotalExpenses: this.calculateTotalByType(previousPeriodTransactions, 'expense'),
                
                // Changes from previous period
                incomeChange: 0,
                expenseChange: 0,
                
                // Budget analysis
                budgetStatus: 'On Track',
                budgetProgress: 0,
                
                // Additional metrics
                averageDailySpending: 0,
                largestExpense: null,
                topCategories: [],
                spendingTrend: 'stable'
            };
            
            // Calculate derived metrics
            stats.netSavings = stats.totalIncome - stats.totalExpenses;
            stats.savingsRate = stats.totalIncome > 0 ? (stats.netSavings / stats.totalIncome) * 100 : 0;
            
            // Calculate percentage changes
            stats.incomeChange = this.calculatePercentageChange(stats.previousTotalIncome, stats.totalIncome);
            stats.expenseChange = this.calculatePercentageChange(stats.previousTotalExpenses, stats.totalExpenses);
            
            // Calculate daily spending average
            const daysInPeriod = this.getDaysInPeriod(dateRange);
            stats.averageDailySpending = daysInPeriod > 0 ? stats.totalExpenses / daysInPeriod : 0;
            
            // Find largest expense
            stats.largestExpense = this.findLargestExpense(periodTransactions);
            
            // Get top spending categories
            stats.topCategories = this.getTopSpendingCategories(periodTransactions, 5);
            
            // Analyze spending trend
            stats.spendingTrend = this.analyzeSpendingTrend(periodTransactions);
            
            // Calculate budget status
            const budgetAnalysis = this.analyzeBudgetStatus(budgets, periodTransactions, period);
            stats.budgetStatus = budgetAnalysis.status;
            stats.budgetProgress = budgetAnalysis.progress;
            
            // Cache the result
            this.setCachedResult(cacheKey, stats);
            
            return stats;
            
        } catch (error) {
            console.error('Error calculating period stats:', error);
            throw new Error(`Failed to calculate period statistics: ${error.message}`);
        }
    }

    /**
     * Calculate category-wise spending analysis
     * @param {string} period - Period type
     * @returns {Promise<Object>} Category analysis
     */
    async calculateCategoryAnalysis(period = 'month') {
        const cacheKey = `category-analysis-${period}`;
        const cached = this.getCachedResult(cacheKey);
        if (cached) return cached;

        try {
            const dateRange = this.getDateRange(period);
            const transactions = await this.dataManager.getTransactions();
            const budgets = await this.dataManager.getBudgets();
            
            const periodTransactions = this.filterTransactionsByDateRange(transactions, dateRange);
            const expenseTransactions = periodTransactions.filter(t => t.type === 'expense');
            
            const analysis = {
                categories: [],
                totalSpending: 0,
                averageSpending: 0,
                budgetCompliance: 0,
                recommendations: []
            };
            
            // Group expenses by category
            const categorySpending = new Map();
            expenseTransactions.forEach(transaction => {
                const category = transaction.category;
                if (categorySpending.has(category)) {
                    categorySpending.set(category, categorySpending.get(category) + transaction.amount);
                } else {
                    categorySpending.set(category, transaction.amount);
                }
            });
            
            // Calculate category metrics
            analysis.totalSpending = Array.from(categorySpending.values()).reduce((sum, amount) => sum + amount, 0);
            analysis.averageSpending = analysis.totalSpending / categorySpending.size;
            
            // Create category analysis
            for (const [category, spending] of categorySpending.entries()) {
                const budget = budgets.find(b => b.category === category && b.period === period);
                const percentage = (spending / analysis.totalSpending) * 100;
                
                const categoryData = {
                    name: category,
                    spending: spending,
                    percentage: percentage,
                    budget: budget ? budget.amount : null,
                    budgetUsed: budget ? (spending / budget.amount) * 100 : null,
                    status: this.getCategoryStatus(spending, budget),
                    trend: this.calculateCategoryTrend(category, transactions, dateRange),
                    recommendations: this.generateCategoryRecommendations(category, spending, budget)
                };
                
                analysis.categories.push(categoryData);
            }
            
            // Sort by spending amount
            analysis.categories.sort((a, b) => b.spending - a.spending);
            
            // Calculate overall budget compliance
            const budgetedCategories = analysis.categories.filter(c => c.budget !== null);
            if (budgetedCategories.length > 0) {
                analysis.budgetCompliance = budgetedCategories.reduce((sum, cat) => sum + (cat.budgetUsed <= 100 ? 1 : 0), 0) / budgetedCategories.length * 100;
            }
            
            // Generate overall recommendations
            analysis.recommendations = this.generateOverallRecommendations(analysis);
            
            this.setCachedResult(cacheKey, analysis);
            return analysis;
            
        } catch (error) {
            console.error('Error calculating category analysis:', error);
            throw new Error(`Failed to calculate category analysis: ${error.message}`);
        }
    }

    /**
     * Calculate financial health score
     * @returns {Promise<Object>} Financial health analysis
     */
    async calculateFinancialHealth() {
        const cacheKey = 'financial-health';
        const cached = this.getCachedResult(cacheKey);
        if (cached) return cached;

        try {
            const transactions = await this.dataManager.getTransactions();
            const budgets = await this.dataManager.getBudgets();
            const goals = await this.dataManager.getGoals();
            
            const health = {
                overallScore: 0,
                components: {},
                recommendations: [],
                riskFactors: [],
                strengths: []
            };
            
            // Calculate savings rate score (0-25 points)
            const savingsRate = await this.calculateSavingsRate();
            health.components.savingsRate = {
                score: Math.min(25, Math.max(0, savingsRate * 0.25)),
                value: savingsRate,
                weight: 25
            };
            
            // Calculate budget adherence score (0-20 points)
            const budgetAdherence = await this.calculateBudgetAdherence();
            health.components.budgetAdherence = {
                score: budgetAdherence * 0.2,
                value: budgetAdherence,
                weight: 20
            };
            
            // Calculate spending consistency score (0-15 points)
            const spendingConsistency = this.calculateSpendingConsistency(transactions);
            health.components.spendingConsistency = {
                score: spendingConsistency * 0.15,
                value: spendingConsistency,
                weight: 15
            };
            
            // Calculate emergency fund score (0-20 points)
            const emergencyFundScore = this.calculateEmergencyFundScore(transactions);
            health.components.emergencyFund = {
                score: emergencyFundScore,
                value: emergencyFundScore / 20 * 100,
                weight: 20
            };
            
            // Calculate goal progress score (0-20 points)
            const goalProgressScore = this.calculateGoalProgressScore(goals);
            health.components.goalProgress = {
                score: goalProgressScore,
                value: goalProgressScore / 20 * 100,
                weight: 20
            };
            
            // Calculate overall score
            health.overallScore = Object.values(health.components).reduce((sum, comp) => sum + comp.score, 0);
            
            // Generate recommendations and risk factors
            health.recommendations = this.generateHealthRecommendations(health);
            health.riskFactors = this.identifyRiskFactors(health, transactions);
            health.strengths = this.identifyStrengths(health);
            
            this.setCachedResult(cacheKey, health);
            return health;
            
        } catch (error) {
            console.error('Error calculating financial health:', error);
            throw new Error(`Failed to calculate financial health: ${error.message}`);
        }
    }

    /**
     * Calculate spending predictions
     * @param {number} months - Number of months to predict
     * @returns {Promise<Object>} Spending predictions
     */
    async calculateSpendingPredictions(months = 6) {
        const cacheKey = `spending-predictions-${months}`;
        const cached = this.getCachedResult(cacheKey);
        if (cached) return cached;

        try {
            const transactions = await this.dataManager.getTransactions();
            const expenseTransactions = transactions.filter(t => t.type === 'expense');
            
            const predictions = {
                monthlyPredictions: [],
                categoryPredictions: {},
                confidence: 0,
                methodology: 'linear-regression'
            };
            
            // Group expenses by month
            const monthlySpending = this.groupExpensesByMonth(expenseTransactions);
            const monthlyAmounts = Array.from(monthlySpending.values());
            
            if (monthlyAmounts.length < 3) {
                throw new Error('Insufficient data for predictions');
            }
            
            // Calculate linear regression
            const regression = this.calculateLinearRegression(monthlyAmounts);
            
            // Generate monthly predictions
            for (let i = 1; i <= months; i++) {
                const predictedAmount = regression.slope * (monthlyAmounts.length + i) + regression.intercept;
                const date = new Date();
                date.setMonth(date.getMonth() + i);
                
                predictions.monthlyPredictions.push({
                    month: date.toISOString().substring(0, 7),
                    predictedAmount: Math.max(0, predictedAmount),
                    confidence: this.calculatePredictionConfidence(regression, monthlyAmounts.length + i)
                });
            }
            
            // Generate category predictions
            predictions.categoryPredictions = await this.calculateCategoryPredictions(expenseTransactions, months);
            
            // Calculate overall confidence
            predictions.confidence = this.calculateOverallConfidence(regression, monthlyAmounts);
            
            this.setCachedResult(cacheKey, predictions);
            return predictions;
            
        } catch (error) {
            console.error('Error calculating spending predictions:', error);
            throw new Error(`Failed to calculate spending predictions: ${error.message}`);
        }
    }

    /**
     * Calculate savings rate
     * @returns {Promise<number>} Savings rate percentage
     */
    async calculateSavingsRate() {
        const transactions = await this.dataManager.getTransactions();
        const lastMonth = this.getDateRange('month');
        const monthlyTransactions = this.filterTransactionsByDateRange(transactions, lastMonth);
        
        const income = this.calculateTotalByType(monthlyTransactions, 'income');
        const expenses = this.calculateTotalByType(monthlyTransactions, 'expense');
        
        return income > 0 ? ((income - expenses) / income) * 100 : 0;
    }

    /**
     * Calculate budget adherence percentage
     * @returns {Promise<number>} Budget adherence percentage
     */
    async calculateBudgetAdherence() {
        const budgets = await this.dataManager.getBudgets();
        const transactions = await this.dataManager.getTransactions();
        
        if (budgets.length === 0) return 0;
        
        let totalAdherence = 0;
        let budgetCount = 0;
        
        for (const budget of budgets) {
            const dateRange = this.getDateRange(budget.period);
            const periodTransactions = this.filterTransactionsByDateRange(transactions, dateRange);
            const categorySpending = this.calculateCategorySpending(budget.category, periodTransactions);
            
            const adherence = Math.min(100, (categorySpending / budget.amount) * 100);
            totalAdherence += adherence;
            budgetCount++;
        }
        
        return budgetCount > 0 ? totalAdherence / budgetCount : 0;
    }

    /**
     * Calculate spending consistency (lower coefficient of variation = more consistent)
     * @param {Array} transactions - All transactions
     * @returns {number} Consistency score (0-100)
     */
    calculateSpendingConsistency(transactions) {
        const monthlySpending = this.groupExpensesByMonth(transactions.filter(t => t.type === 'expense'));
        const amounts = Array.from(monthlySpending.values());
        
        if (amounts.length < 2) return 50; // Neutral score for insufficient data
        
        const mean = this.calculateMean(amounts);
        const standardDeviation = this.calculateStandardDeviation(amounts);
        const coefficientOfVariation = standardDeviation / mean;
        
        // Convert to 0-100 scale (lower CV = higher score)
        return Math.max(0, Math.min(100, 100 - (coefficientOfVariation * 100)));
    }

    /**
     * Calculate emergency fund score
     * @param {Array} transactions - All transactions
     * @returns {number} Emergency fund score (0-20)
     */
    calculateEmergencyFundScore(transactions) {
        const monthlyExpenses = this.calculateAverageMonthlyExpenses(transactions);
        const savings = this.calculateCurrentSavings(transactions);
        
        // Emergency fund should cover 3-6 months of expenses
        const emergencyFundTarget = monthlyExpenses * 4.5; // 4.5 months average
        const emergencyFundRatio = savings / emergencyFundTarget;
        
        return Math.min(20, emergencyFundRatio * 20);
    }

    /**
     * Calculate goal progress score
     * @param {Array} goals - All goals
     * @returns {number} Goal progress score (0-20)
     */
    calculateGoalProgressScore(goals) {
        if (goals.length === 0) return 10; // Neutral score for no goals
        
        const totalProgress = goals.reduce((sum, goal) => {
            const progress = (goal.currentAmount / goal.targetAmount) * 100;
            return sum + Math.min(100, progress);
        }, 0);
        
        return (totalProgress / goals.length) * 0.2;
    }

    /**
     * Get date range for a period
     * @param {string} period - Period type
     * @returns {Object} Date range with start and end dates
     */
    getDateRange(period) {
        const now = new Date();
        const start = new Date();
        
        switch (period) {
            case 'week':
                start.setDate(now.getDate() - 7);
                break;
            case 'month':
                start.setMonth(now.getMonth() - 1);
                break;
            case 'quarter':
                start.setMonth(now.getMonth() - 3);
                break;
            case 'year':
                start.setFullYear(now.getFullYear() - 1);
                break;
            default:
                start.setMonth(now.getMonth() - 1);
        }
        
        return { start, end: now };
    }

    /**
     * Filter transactions by date range
     * @param {Array} transactions - All transactions
     * @param {Object} dateRange - Date range object
     * @returns {Array} Filtered transactions
     */
    filterTransactionsByDateRange(transactions, dateRange) {
        return transactions.filter(transaction => 
            transaction.date >= dateRange.start && transaction.date <= dateRange.end
        );
    }

    /**
     * Get previous period transactions for comparison
     * @param {Array} transactions - All transactions
     * @param {Object} currentRange - Current period date range
     * @param {string} period - Period type
     * @returns {Array} Previous period transactions
     */
    getPreviousPeriodTransactions(transactions, currentRange, period) {
        const periodLength = currentRange.end.getTime() - currentRange.start.getTime();
        const previousStart = new Date(currentRange.start.getTime() - periodLength);
        const previousEnd = new Date(currentRange.start.getTime() - 1);
        
        return this.filterTransactionsByDateRange(transactions, {
            start: previousStart,
            end: previousEnd
        });
    }

    /**
     * Calculate total by transaction type
     * @param {Array} transactions - Transactions to sum
     * @param {string} type - Transaction type
     * @returns {number} Total amount
     */
    calculateTotalByType(transactions, type) {
        return transactions
            .filter(t => t.type === type)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    /**
     * Calculate percentage change between two values
     * @param {number} oldValue - Previous value
     * @param {number} newValue - Current value
     * @returns {number} Percentage change
     */
    calculatePercentageChange(oldValue, newValue) {
        if (oldValue === 0) return newValue > 0 ? 100 : 0;
        return ((newValue - oldValue) / oldValue) * 100;
    }

    /**
     * Find largest expense in transactions
     * @param {Array} transactions - Transactions to analyze
     * @returns {Object|null} Largest expense transaction
     */
    findLargestExpense(transactions) {
        const expenses = transactions.filter(t => t.type === 'expense');
        if (expenses.length === 0) return null;
        
        return expenses.reduce((largest, current) => 
            current.amount > largest.amount ? current : largest
        );
    }

    /**
     * Get top spending categories
     * @param {Array} transactions - Transactions to analyze
     * @param {number} limit - Number of top categories to return
     * @returns {Array} Top spending categories
     */
    getTopSpendingCategories(transactions, limit = 5) {
        const expenses = transactions.filter(t => t.type === 'expense');
        const categoryTotals = new Map();
        
        expenses.forEach(transaction => {
            const category = transaction.category;
            categoryTotals.set(category, (categoryTotals.get(category) || 0) + transaction.amount);
        });
        
        return Array.from(categoryTotals.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, limit)
            .map(([category, amount]) => ({ category, amount }));
    }

    /**
     * Analyze spending trend
     * @param {Array} transactions - Transactions to analyze
     * @returns {string} Trend description
     */
    analyzeSpendingTrend(transactions) {
        const expenses = transactions.filter(t => t.type === 'expense');
        if (expenses.length < 2) return 'insufficient-data';
        
        // Group by week and calculate weekly totals
        const weeklyTotals = this.groupExpensesByWeek(expenses);
        const amounts = Array.from(weeklyTotals.values());
        
        if (amounts.length < 2) return 'stable';
        
        // Calculate trend using linear regression
        const regression = this.calculateLinearRegression(amounts);
        const slope = regression.slope;
        
        if (slope > 0.1) return 'increasing';
        if (slope < -0.1) return 'decreasing';
        return 'stable';
    }

    /**
     * Analyze budget status
     * @param {Array} budgets - All budgets
     * @param {Array} transactions - Period transactions
     * @param {string} period - Period type
     * @returns {Object} Budget analysis
     */
    analyzeBudgetStatus(budgets, transactions, period) {
        if (budgets.length === 0) {
            return { status: 'No Budgets Set', progress: 0 };
        }
        
        const periodBudgets = budgets.filter(b => b.period === period);
        if (periodBudgets.length === 0) {
            return { status: 'No Period Budgets', progress: 0 };
        }
        
        let totalBudget = 0;
        let totalSpent = 0;
        let overBudgetCount = 0;
        
        periodBudgets.forEach(budget => {
            const categorySpending = this.calculateCategorySpending(budget.category, transactions);
            totalBudget += budget.amount;
            totalSpent += categorySpending;
            
            if (categorySpending > budget.amount) {
                overBudgetCount++;
            }
        });
        
        const overallProgress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
        
        let status = 'On Track';
        if (overallProgress > 100) {
            status = 'Over Budget';
        } else if (overallProgress > 90) {
            status = 'Near Limit';
        } else if (overBudgetCount > periodBudgets.length / 2) {
            status = 'Multiple Over Budget';
        }
        
        return { status, progress: overallProgress };
    }

    /**
     * Calculate category spending
     * @param {string} category - Category name
     * @param {Array} transactions - Transactions to analyze
     * @returns {number} Total spending for category
     */
    calculateCategorySpending(category, transactions) {
        return transactions
            .filter(t => t.category === category && t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
    }

    /**
     * Group expenses by month
     * @param {Array} expenses - Expense transactions
     * @returns {Map} Monthly spending totals
     */
    groupExpensesByMonth(expenses) {
        const monthlyTotals = new Map();
        
        expenses.forEach(expense => {
            const monthKey = expense.date.toISOString().substring(0, 7); // YYYY-MM
            monthlyTotals.set(monthKey, (monthlyTotals.get(monthKey) || 0) + expense.amount);
        });
        
        return monthlyTotals;
    }

    /**
     * Group expenses by week
     * @param {Array} expenses - Expense transactions
     * @returns {Map} Weekly spending totals
     */
    groupExpensesByWeek(expenses) {
        const weeklyTotals = new Map();
        
        expenses.forEach(expense => {
            const weekStart = new Date(expense.date);
            weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // Start of week
            const weekKey = weekStart.toISOString().substring(0, 10);
            weeklyTotals.set(weekKey, (weeklyTotals.get(weekKey) || 0) + expense.amount);
        });
        
        return weeklyTotals;
    }

    /**
     * Calculate linear regression
     * @param {Array} values - Array of values
     * @returns {Object} Regression coefficients
     */
    calculateLinearRegression(values) {
        const n = values.length;
        const x = Array.from({ length: n }, (_, i) => i);
        
        const sumX = x.reduce((sum, val) => sum + val, 0);
        const sumY = values.reduce((sum, val) => sum + val, 0);
        const sumXY = x.reduce((sum, val, i) => sum + val * values[i], 0);
        const sumXX = x.reduce((sum, val) => sum + val * val, 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;
        
        return { slope, intercept };
    }

    /**
     * Statistical calculation methods
     */
    calculateMean(values) {
        return values.reduce((sum, val) => sum + val, 0) / values.length;
    }

    calculateMedian(values) {
        const sorted = [...values].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    }

    calculateMode(values) {
        const frequency = new Map();
        values.forEach(val => {
            frequency.set(val, (frequency.get(val) || 0) + 1);
        });
        
        let maxFreq = 0;
        let mode = values[0];
        
        frequency.forEach((freq, val) => {
            if (freq > maxFreq) {
                maxFreq = freq;
                mode = val;
            }
        });
        
        return mode;
    }

    calculateVariance(values) {
        const mean = this.calculateMean(values);
        const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
        return this.calculateMean(squaredDiffs);
    }

    calculateStandardDeviation(values) {
        return Math.sqrt(this.calculateVariance(values));
    }

    calculateCorrelation(x, y) {
        if (x.length !== y.length) return 0;
        
        const n = x.length;
        const sumX = x.reduce((sum, val) => sum + val, 0);
        const sumY = y.reduce((sum, val) => sum + val, 0);
        const sumXY = x.reduce((sum, val, i) => sum + val * y[i], 0);
        const sumXX = x.reduce((sum, val) => sum + val * val, 0);
        const sumYY = y.reduce((sum, val) => sum + val * val, 0);
        
        const numerator = n * sumXY - sumX * sumY;
        const denominator = Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));
        
        return denominator === 0 ? 0 : numerator / denominator;
    }

    /**
     * Cache management methods
     */
    getCachedResult(key) {
        const cached = this.calculationCache.get(key);
        if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
            return cached.data;
        }
        return null;
    }

    setCachedResult(key, data) {
        this.calculationCache.set(key, {
            data,
            timestamp: Date.now()
        });
    }

    clearCache() {
        this.calculationCache.clear();
    }

    /**
     * Utility methods
     */
    getDaysInPeriod(dateRange) {
        return Math.ceil((dateRange.end - dateRange.start) / (1000 * 60 * 60 * 24));
    }

    calculateAverageMonthlyExpenses(transactions) {
        const monthlySpending = this.groupExpensesByMonth(transactions.filter(t => t.type === 'expense'));
        const amounts = Array.from(monthlySpending.values());
        return amounts.length > 0 ? this.calculateMean(amounts) : 0;
    }

    calculateCurrentSavings(transactions) {
        const income = this.calculateTotalByType(transactions, 'income');
        const expenses = this.calculateTotalByType(transactions, 'expense');
        return income - expenses;
    }

    getCategoryStatus(spending, budget) {
        if (!budget) return 'no-budget';
        const percentage = (spending / budget.amount) * 100;
        
        if (percentage > 100) return 'over-budget';
        if (percentage > 90) return 'near-limit';
        if (percentage > 75) return 'approaching-limit';
        return 'on-track';
    }

    calculateCategoryTrend(category, transactions, dateRange) {
        const categoryTransactions = transactions.filter(t => t.category === category && t.type === 'expense');
        if (categoryTransactions.length < 2) return 'insufficient-data';
        
        const monthlySpending = this.groupExpensesByMonth(categoryTransactions);
        const amounts = Array.from(monthlySpending.values());
        
        if (amounts.length < 2) return 'stable';
        
        const regression = this.calculateLinearRegression(amounts);
        const slope = regression.slope;
        
        if (slope > 0.1) return 'increasing';
        if (slope < -0.1) return 'decreasing';
        return 'stable';
    }

    generateCategoryRecommendations(category, spending, budget) {
        const recommendations = [];
        
        if (!budget) {
            recommendations.push(`Consider setting a budget for ${category}`);
        } else {
            const percentage = (spending / budget.amount) * 100;
            
            if (percentage > 100) {
                recommendations.push(`You've exceeded your ${category} budget by ${(percentage - 100).toFixed(1)}%`);
                recommendations.push('Consider reducing spending in this category');
            } else if (percentage > 90) {
                recommendations.push(`You're approaching your ${category} budget limit`);
            } else if (percentage < 50) {
                recommendations.push(`You have room to increase your ${category} budget`);
            }
        }
        
        return recommendations;
    }

    generateOverallRecommendations(analysis) {
        const recommendations = [];
        
        if (analysis.budgetCompliance < 70) {
            recommendations.push('Consider reviewing and adjusting your budgets');
        }
        
        const topCategory = analysis.categories[0];
        if (topCategory && topCategory.percentage > 30) {
            recommendations.push(`${topCategory.name} represents ${topCategory.percentage.toFixed(1)}% of your spending`);
        }
        
        return recommendations;
    }

    generateHealthRecommendations(health) {
        const recommendations = [];
        
        if (health.components.savingsRate.score < 15) {
            recommendations.push('Focus on increasing your savings rate');
        }
        
        if (health.components.budgetAdherence.score < 15) {
            recommendations.push('Improve budget adherence by tracking expenses more closely');
        }
        
        if (health.components.emergencyFund.score < 15) {
            recommendations.push('Build an emergency fund to cover 3-6 months of expenses');
        }
        
        return recommendations;
    }

    identifyRiskFactors(health, transactions) {
        const riskFactors = [];
        
        if (health.components.savingsRate.value < 10) {
            riskFactors.push('Low savings rate');
        }
        
        if (health.components.spendingConsistency.value < 30) {
            riskFactors.push('Inconsistent spending patterns');
        }
        
        return riskFactors;
    }

    identifyStrengths(health) {
        const strengths = [];
        
        if (health.components.savingsRate.score > 20) {
            strengths.push('Strong savings rate');
        }
        
        if (health.components.budgetAdherence.score > 15) {
            strengths.push('Good budget adherence');
        }
        
        return strengths;
    }

    async calculateCategoryPredictions(expenseTransactions, months) {
        const categorySpending = new Map();
        
        expenseTransactions.forEach(transaction => {
            const category = transaction.category;
            if (!categorySpending.has(category)) {
                categorySpending.set(category, []);
            }
            categorySpending.get(category).push(transaction.amount);
        });
        
        const predictions = {};
        
        for (const [category, amounts] of categorySpending.entries()) {
            if (amounts.length < 3) continue;
            
            const regression = this.calculateLinearRegression(amounts);
            const predictedAmount = regression.slope * (amounts.length + months) + regression.intercept;
            
            predictions[category] = Math.max(0, predictedAmount);
        }
        
        return predictions;
    }

    calculatePredictionConfidence(regression, xValue) {
        // Simplified confidence calculation based on R-squared
        const rSquared = Math.pow(regression.correlation || 0.5, 2);
        return Math.max(0, Math.min(100, rSquared * 100));
    }

    calculateOverallConfidence(regression, values) {
        // Calculate R-squared for overall confidence
        const predicted = values.map((_, i) => regression.slope * i + regression.intercept);
        const actual = values;
        
        const correlation = this.calculateCorrelation(actual, predicted);
        const rSquared = Math.pow(correlation, 2);
        
        return Math.max(0, Math.min(100, rSquared * 100));
    }
}

export { BudgetCalculator };
