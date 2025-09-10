/**
 * Dashboard Component
 * 
 * Manages dashboard state and provides dashboard-specific functionality.
 * Demonstrates advanced JavaScript concepts including:
 * - Component state management
 * - Data aggregation and analysis
 * - Real-time updates and notifications
 * - Performance optimization techniques
 */

class Dashboard {
    constructor(dataManager, budgetCalculator) {
        this.dataManager = dataManager;
        this.budgetCalculator = budgetCalculator;
        
        // Dashboard state
        this.state = {
            currentPeriod: 'month',
            lastUpdate: null,
            isLoading: false,
            error: null,
            data: {
                summary: null,
                recentTransactions: [],
                topCategories: [],
                budgetStatus: null,
                alerts: []
            }
        };
        
        // Cache for expensive calculations
        this.cache = new Map();
        this.cacheTimeout = 2 * 60 * 1000; // 2 minutes
        
        // Event listeners
        this.listeners = new Map();
        
        // Performance monitoring
        this.performanceMetrics = {
            renderTime: 0,
            dataLoadTime: 0,
            cacheHitRate: 0
        };
    }

    /**
     * Initialize dashboard
     * @returns {Promise<void>}
     */
    async initialize() {
        try {
            this.setState({ isLoading: true, error: null });
            
            // Load initial data
            await this.loadDashboardData();
            
            // Set up periodic updates
            this.setupPeriodicUpdates();
            
            // Set up event listeners
            this.setupEventListeners();
            
            this.setState({ isLoading: false });
            
        } catch (error) {
            console.error('Error initializing dashboard:', error);
            this.setState({ isLoading: false, error: error.message });
        }
    }

    /**
     * Load dashboard data
     * @returns {Promise<void>}
     */
    async loadDashboardData() {
        const startTime = performance.now();
        
        try {
            // Check cache first
            const cacheKey = `dashboard-${this.state.currentPeriod}`;
            const cached = this.getCachedData(cacheKey);
            
            if (cached) {
                this.setState({ data: cached });
                this.updatePerformanceMetrics('cache', true);
                return;
            }
            
            // Load data in parallel
            const [summary, recentTransactions, topCategories, budgetStatus, alerts] = await Promise.all([
                this.loadSummaryData(),
                this.loadRecentTransactions(),
                this.loadTopCategories(),
                this.loadBudgetStatus(),
                this.loadAlerts()
            ]);
            
            const data = {
                summary,
                recentTransactions,
                topCategories,
                budgetStatus,
                alerts
            };
            
            // Cache the data
            this.setCachedData(cacheKey, data);
            
            // Update state
            this.setState({ 
                data,
                lastUpdate: new Date()
            });
            
            this.updatePerformanceMetrics('cache', false);
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            throw error;
        } finally {
            const endTime = performance.now();
            this.performanceMetrics.dataLoadTime = endTime - startTime;
        }
    }

    /**
     * Load summary data
     * @returns {Promise<Object>} Summary data
     */
    async loadSummaryData() {
        try {
            const stats = await this.budgetCalculator.calculatePeriodStats(this.state.currentPeriod);
            
            return {
                totalIncome: stats.totalIncome,
                totalExpenses: stats.totalExpenses,
                netSavings: stats.netSavings,
                savingsRate: stats.savingsRate,
                incomeChange: stats.incomeChange,
                expenseChange: stats.expenseChange,
                averageDailySpending: stats.averageDailySpending,
                largestExpense: stats.largestExpense,
                spendingTrend: stats.spendingTrend
            };
        } catch (error) {
            console.error('Error loading summary data:', error);
            return this.getDefaultSummaryData();
        }
    }

    /**
     * Load recent transactions
     * @returns {Promise<Array>} Recent transactions
     */
    async loadRecentTransactions() {
        try {
            const transactions = await this.dataManager.getTransactions({
                limit: 10,
                sortBy: 'date',
                sortOrder: 'desc'
            });
            
            return transactions.map(transaction => ({
                id: transaction.id,
                description: transaction.description,
                amount: transaction.amount,
                type: transaction.type,
                category: transaction.category,
                date: transaction.date,
                formattedAmount: this.formatCurrency(transaction.amount),
                formattedDate: this.formatDate(transaction.date),
                relativeTime: this.getRelativeTime(transaction.date)
            }));
        } catch (error) {
            console.error('Error loading recent transactions:', error);
            return [];
        }
    }

    /**
     * Load top spending categories
     * @returns {Promise<Array>} Top categories
     */
    async loadTopCategories() {
        try {
            const categoryAnalysis = await this.budgetCalculator.calculateCategoryAnalysis(this.state.currentPeriod);
            
            return categoryAnalysis.categories.slice(0, 5).map(category => ({
                name: category.name,
                spending: category.spending,
                percentage: category.percentage,
                budget: category.budget,
                budgetUsed: category.budgetUsed,
                status: category.status,
                trend: category.trend,
                formattedSpending: this.formatCurrency(category.spending),
                formattedPercentage: `${category.percentage.toFixed(1)}%`
            }));
        } catch (error) {
            console.error('Error loading top categories:', error);
            return [];
        }
    }

    /**
     * Load budget status
     * @returns {Promise<Object>} Budget status
     */
    async loadBudgetStatus() {
        try {
            const budgets = await this.dataManager.getBudgets();
            const transactions = await this.dataManager.getTransactions();
            
            if (budgets.length === 0) {
                return {
                    hasBudgets: false,
                    totalBudgets: 0,
                    overBudgetCount: 0,
                    nearLimitCount: 0,
                    overallStatus: 'No Budgets Set',
                    overallProgress: 0
                };
            }
            
            const periodBudgets = budgets.filter(b => b.period === this.state.currentPeriod);
            let overBudgetCount = 0;
            let nearLimitCount = 0;
            let totalBudget = 0;
            let totalSpent = 0;
            
            periodBudgets.forEach(budget => {
                const categorySpending = this.calculateCategorySpending(budget.category, transactions);
                totalBudget += budget.amount;
                totalSpent += categorySpending;
                
                if (categorySpending > budget.amount) {
                    overBudgetCount++;
                } else if (categorySpending > budget.amount * 0.9) {
                    nearLimitCount++;
                }
            });
            
            const overallProgress = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
            
            let overallStatus = 'On Track';
            if (overallProgress > 100) {
                overallStatus = 'Over Budget';
            } else if (overallProgress > 90) {
                overallStatus = 'Near Limit';
            } else if (overBudgetCount > periodBudgets.length / 2) {
                overallStatus = 'Multiple Over Budget';
            }
            
            return {
                hasBudgets: true,
                totalBudgets: periodBudgets.length,
                overBudgetCount,
                nearLimitCount,
                overallStatus,
                overallProgress,
                formattedTotalBudget: this.formatCurrency(totalBudget),
                formattedTotalSpent: this.formatCurrency(totalSpent)
            };
        } catch (error) {
            console.error('Error loading budget status:', error);
            return this.getDefaultBudgetStatus();
        }
    }

    /**
     * Load alerts and notifications
     * @returns {Promise<Array>} Alerts
     */
    async loadAlerts() {
        try {
            const alerts = [];
            const transactions = await this.dataManager.getTransactions();
            const budgets = await this.dataManager.getBudgets();
            
            // Check for budget alerts
            const periodBudgets = budgets.filter(b => b.period === this.state.currentPeriod);
            periodBudgets.forEach(budget => {
                const categorySpending = this.calculateCategorySpending(budget.category, transactions);
                const percentage = (categorySpending / budget.amount) * 100;
                
                if (percentage > 100) {
                    alerts.push({
                        type: 'warning',
                        title: 'Budget Exceeded',
                        message: `${budget.category} budget exceeded by ${this.formatCurrency(categorySpending - budget.amount)}`,
                        category: budget.category,
                        severity: 'high'
                    });
                } else if (percentage > 90) {
                    alerts.push({
                        type: 'info',
                        title: 'Budget Near Limit',
                        message: `${budget.category} budget is ${percentage.toFixed(1)}% used`,
                        category: budget.category,
                        severity: 'medium'
                    });
                }
            });
            
            // Check for spending trend alerts
            const stats = await this.budgetCalculator.calculatePeriodStats(this.state.currentPeriod);
            if (stats.spendingTrend === 'increasing') {
                alerts.push({
                    type: 'warning',
                    title: 'Spending Trend',
                    message: 'Your spending has been increasing recently',
                    severity: 'medium'
                });
            }
            
            // Check for low savings rate
            if (stats.savingsRate < 10) {
                alerts.push({
                    type: 'error',
                    title: 'Low Savings Rate',
                    message: `Your savings rate is only ${stats.savingsRate.toFixed(1)}%`,
                    severity: 'high'
                });
            }
            
            return alerts;
        } catch (error) {
            console.error('Error loading alerts:', error);
            return [];
        }
    }

    /**
     * Calculate category spending
     * @param {string} category - Category name
     * @param {Array} transactions - All transactions
     * @returns {number} Total spending for category
     */
    calculateCategorySpending(category, transactions) {
        return transactions
            .filter(t => t.category === category && t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
    }

    /**
     * Set dashboard state
     * @param {Object} newState - New state to merge
     */
    setState(newState) {
        const oldState = { ...this.state };
        this.state = { ...this.state, ...newState };
        
        // Notify listeners of state change
        this.notifyListeners('stateChange', {
            oldState,
            newState: this.state
        });
    }

    /**
     * Get current dashboard state
     * @returns {Object} Current state
     */
    getState() {
        return { ...this.state };
    }

    /**
     * Change dashboard period
     * @param {string} period - New period
     * @returns {Promise<void>}
     */
    async changePeriod(period) {
        if (period === this.state.currentPeriod) return;
        
        try {
            this.setState({ currentPeriod: period, isLoading: true });
            await this.loadDashboardData();
            this.setState({ isLoading: false });
        } catch (error) {
            console.error('Error changing period:', error);
            this.setState({ isLoading: false, error: error.message });
        }
    }

    /**
     * Refresh dashboard data
     * @returns {Promise<void>}
     */
    async refresh() {
        try {
            // Clear cache
            this.clearCache();
            
            // Reload data
            await this.loadDashboardData();
            
            // Notify listeners
            this.notifyListeners('refresh', this.state);
            
        } catch (error) {
            console.error('Error refreshing dashboard:', error);
            this.setState({ error: error.message });
        }
    }

    /**
     * Set up periodic updates
     */
    setupPeriodicUpdates() {
        // Update every 5 minutes
        setInterval(() => {
            this.refresh();
        }, 5 * 60 * 1000);
        
        // Update when page becomes visible
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.refresh();
            }
        });
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        // Listen for data changes
        this.dataManager.addObserver((changeData) => {
            this.handleDataChange(changeData);
        });
        
        // Listen for window focus
        window.addEventListener('focus', () => {
            this.refresh();
        });
    }

    /**
     * Handle data changes
     * @param {Object} changeData - Data change information
     */
    handleDataChange(changeData) {
        // Clear relevant cache entries
        this.clearCache();
        
        // Refresh dashboard if needed
        if (this.shouldRefreshOnDataChange(changeData)) {
            this.refresh();
        }
        
        // Notify listeners
        this.notifyListeners('dataChange', changeData);
    }

    /**
     * Check if dashboard should refresh on data change
     * @param {Object} changeData - Data change information
     * @returns {boolean} True if should refresh
     */
    shouldRefreshOnDataChange(changeData) {
        const { type, entity } = changeData;
        
        // Always refresh for transaction changes
        if (type === 'transaction') return true;
        
        // Refresh for budget changes
        if (type === 'budget') return true;
        
        // Refresh for goal changes
        if (type === 'goal') return true;
        
        return false;
    }

    /**
     * Add event listener
     * @param {string} event - Event name
     * @param {Function} callback - Callback function
     */
    addEventListener(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event).add(callback);
    }

    /**
     * Remove event listener
     * @param {string} event - Event name
     * @param {Function} callback - Callback function
     */
    removeEventListener(event, callback) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).delete(callback);
        }
    }

    /**
     * Notify event listeners
     * @param {string} event - Event name
     * @param {*} data - Event data
     */
    notifyListeners(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error('Error in event listener:', error);
                }
            });
        }
    }

    /**
     * Cache management methods
     */
    getCachedData(key) {
        const cached = this.cache.get(key);
        if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
            return cached.data;
        }
        this.cache.delete(key);
        return null;
    }

    setCachedData(key, data) {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
    }

    clearCache() {
        this.cache.clear();
    }

    /**
     * Update performance metrics
     * @param {string} metric - Metric name
     * @param {*} value - Metric value
     */
    updatePerformanceMetrics(metric, value) {
        switch (metric) {
            case 'cache':
                this.performanceMetrics.cacheHitRate = value ? 
                    (this.performanceMetrics.cacheHitRate + 1) / 2 : 
                    this.performanceMetrics.cacheHitRate * 0.9;
                break;
            case 'render':
                this.performanceMetrics.renderTime = value;
                break;
        }
    }

    /**
     * Get performance metrics
     * @returns {Object} Performance metrics
     */
    getPerformanceMetrics() {
        return { ...this.performanceMetrics };
    }

    /**
     * Utility methods
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(date);
    }

    getRelativeTime(date) {
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        const rtf = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

        if (diffInSeconds < 60) return rtf.format(-diffInSeconds, 'second');
        if (diffInSeconds < 3600) return rtf.format(-Math.floor(diffInSeconds / 60), 'minute');
        if (diffInSeconds < 86400) return rtf.format(-Math.floor(diffInSeconds / 3600), 'hour');
        if (diffInSeconds < 2592000) return rtf.format(-Math.floor(diffInSeconds / 86400), 'day');
        if (diffInSeconds < 31536000) return rtf.format(-Math.floor(diffInSeconds / 2592000), 'month');
        return rtf.format(-Math.floor(diffInSeconds / 31536000), 'year');
    }

    /**
     * Default data methods
     */
    getDefaultSummaryData() {
        return {
            totalIncome: 0,
            totalExpenses: 0,
            netSavings: 0,
            savingsRate: 0,
            incomeChange: 0,
            expenseChange: 0,
            averageDailySpending: 0,
            largestExpense: null,
            spendingTrend: 'stable'
        };
    }

    getDefaultBudgetStatus() {
        return {
            hasBudgets: false,
            totalBudgets: 0,
            overBudgetCount: 0,
            nearLimitCount: 0,
            overallStatus: 'No Data',
            overallProgress: 0
        };
    }

    /**
     * Export dashboard data
     * @returns {Object} Dashboard data for export
     */
    exportData() {
        return {
            state: this.getState(),
            performanceMetrics: this.getPerformanceMetrics(),
            exportDate: new Date().toISOString()
        };
    }

    /**
     * Destroy dashboard and clean up
     */
    destroy() {
        // Clear cache
        this.clearCache();
        
        // Clear listeners
        this.listeners.clear();
        
        // Clear state
        this.state = null;
    }
}

export { Dashboard };
