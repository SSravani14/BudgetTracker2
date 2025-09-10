/**
 * UI Controller Module
 * 
 * Handles all UI rendering, user interactions, and DOM manipulation.
 * Demonstrates advanced JavaScript concepts including:
 * - DOM manipulation with modern APIs
 * - Event delegation and efficient event handling
 * - Template literals and dynamic content generation
 * - Async rendering with proper error handling
 * - Component-based UI architecture
 */

class UIController {
    constructor(dataManager, budgetCalculator) {
        this.dataManager = dataManager;
        this.budgetCalculator = budgetCalculator;
        
        // UI state
        this.currentFilters = {
            search: '',
            type: '',
            category: '',
            dateFrom: '',
            dateTo: ''
        };
        
        // Cache for frequently accessed DOM elements
        this.domCache = new Map();
        
        // Debounced functions
        this.debouncedSearch = this.debounce(this.handleSearch.bind(this), 300);
        this.debouncedFilter = this.debounce(this.applyFilters.bind(this), 200);
    }

    /**
     * Debounce function to limit function calls
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @returns {Function} Debounced function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Get DOM element with caching
     * @param {string} selector - CSS selector
     * @returns {HTMLElement|null} DOM element
     */
    getElement(selector) {
        if (this.domCache.has(selector)) {
            return this.domCache.get(selector);
        }
        
        const element = document.querySelector(selector);
        if (element) {
            this.domCache.set(selector, element);
        }
        
        return element;
    }

    /**
     * Render dashboard view
     * @returns {Promise<void>}
     */
    async renderDashboard() {
        try {
            await this.renderSummaryCards();
            await this.renderRecentTransactions();
            await this.updateDashboardPeriod();
        } catch (error) {
            console.error('Error rendering dashboard:', error);
            throw error;
        }
    }

    /**
     * Render summary cards with financial data
     * @returns {Promise<void>}
     */
    async renderSummaryCards() {
        const period = this.getDashboardPeriod();
        const stats = await this.budgetCalculator.calculatePeriodStats(period);
        
        // Update income card
        this.updateSummaryCard('income', {
            amount: stats.totalIncome,
            change: stats.incomeChange,
            isPositive: stats.incomeChange >= 0
        });
        
        // Update expense card
        this.updateSummaryCard('expense', {
            amount: stats.totalExpenses,
            change: stats.expenseChange,
            isPositive: stats.expenseChange <= 0
        });
        
        // Update savings card
        this.updateSummaryCard('savings', {
            amount: stats.netSavings,
            change: stats.savingsRate,
            isPositive: stats.netSavings >= 0
        });
        
        // Update budget status card
        this.updateSummaryCard('budget', {
            amount: stats.budgetStatus,
            change: stats.budgetProgress,
            isPositive: stats.budgetProgress <= 100
        });
    }

    /**
     * Update individual summary card
     * @param {string} type - Card type (income, expense, savings, budget)
     * @param {Object} data - Card data
     */
    updateSummaryCard(type, data) {
        const amountElement = this.getElement(`#total-${type}`);
        const changeElement = this.getElement(`#${type}-change`);
        
        if (amountElement) {
            amountElement.textContent = this.formatCurrency(data.amount);
        }
        
        if (changeElement) {
            const changeText = type === 'savings' ? 
                `${data.change.toFixed(1)}%` : 
                `${data.isPositive ? '+' : ''}${data.change.toFixed(1)}%`;
            
            changeElement.textContent = changeText;
            changeElement.className = `change ${data.isPositive ? 'positive' : 'negative'}`;
        }
    }

    /**
     * Render recent transactions
     * @returns {Promise<void>}
     */
    async renderRecentTransactions() {
        const transactions = await this.dataManager.getTransactions({
            limit: 5,
            sortBy: 'date',
            sortOrder: 'desc'
        });
        
        const container = this.getElement('#recent-transactions-list');
        if (!container) return;
        
        if (transactions.length === 0) {
            container.innerHTML = '<p class="text-muted">No recent transactions</p>';
            return;
        }
        
        container.innerHTML = transactions.map(transaction => 
            this.createTransactionItemHTML(transaction)
        ).join('');
    }

    /**
     * Create HTML for transaction item
     * @param {Object} transaction - Transaction data
     * @returns {string} HTML string
     */
    createTransactionItemHTML(transaction) {
        const date = this.formatDate(transaction.date);
        const amount = this.formatCurrency(transaction.amount);
        const amountClass = transaction.type === 'income' ? 'income' : 'expense';
        
        return `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-description">${this.escapeHtml(transaction.description)}</div>
                    <div class="transaction-meta">
                        ${this.escapeHtml(transaction.category)} • ${date}
                    </div>
                </div>
                <div class="transaction-amount ${amountClass}">
                    ${transaction.type === 'income' ? '+' : '-'}${amount}
                </div>
            </div>
        `;
    }

    /**
     * Render transactions view
     * @returns {Promise<void>}
     */
    async renderTransactions() {
        try {
            await this.renderTransactionsTable();
            await this.updateCategoryFilter();
            this.setupTransactionTableEvents();
        } catch (error) {
            console.error('Error rendering transactions:', error);
            throw error;
        }
    }

    /**
     * Render transactions table
     * @returns {Promise<void>}
     */
    async renderTransactionsTable() {
        const transactions = await this.dataManager.getTransactions({
            sortBy: 'date',
            sortOrder: 'desc'
        });
        
        const tbody = this.getElement('#transactions-tbody');
        if (!tbody) return;
        
        if (transactions.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted">
                        No transactions found. <a href="#" onclick="window.budgetTracker.openTransactionModal()">Add your first transaction</a>
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = transactions.map(transaction => 
            this.createTransactionRowHTML(transaction)
        ).join('');
    }

    /**
     * Create HTML for transaction table row
     * @param {Object} transaction - Transaction data
     * @returns {string} HTML string
     */
    createTransactionRowHTML(transaction) {
        const date = this.formatDate(transaction.date);
        const amount = this.formatCurrency(transaction.amount);
        const amountClass = transaction.type === 'income' ? 'income' : 'expense';
        const typeIcon = transaction.type === 'income' ? 'fa-arrow-up' : 'fa-arrow-down';
        
        return `
            <tr data-transaction-id="${transaction.id}">
                <td>${date}</td>
                <td>${this.escapeHtml(transaction.description)}</td>
                <td>
                    <span class="category-badge">${this.escapeHtml(transaction.category)}</span>
                </td>
                <td>
                    <span class="type-badge ${transaction.type}">
                        <i class="fas ${typeIcon}"></i>
                        ${transaction.type}
                    </span>
                </td>
                <td class="transaction-amount ${amountClass}">
                    ${transaction.type === 'income' ? '+' : '-'}${amount}
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-secondary edit-transaction" 
                                data-id="${transaction.id}" 
                                title="Edit transaction">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger delete-transaction" 
                                data-id="${transaction.id}" 
                                title="Delete transaction">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    /**
     * Set up transaction table event listeners
     */
    setupTransactionTableEvents() {
        const tbody = this.getElement('#transactions-tbody');
        if (!tbody) return;
        
        // Use event delegation for better performance
        tbody.addEventListener('click', (event) => {
            const target = event.target.closest('button');
            if (!target) return;
            
            const transactionId = target.dataset.id;
            if (!transactionId) return;
            
            if (target.classList.contains('edit-transaction')) {
                this.editTransaction(transactionId);
            } else if (target.classList.contains('delete-transaction')) {
                this.deleteTransaction(transactionId);
            }
        });
    }

    /**
     * Edit transaction
     * @param {string} transactionId - Transaction ID
     */
    async editTransaction(transactionId) {
        try {
            const transactions = await this.dataManager.getTransactions();
            const transaction = transactions.find(t => t.id === transactionId);
            
            if (!transaction) {
                throw new Error('Transaction not found');
            }
            
            this.openTransactionModal(transaction);
        } catch (error) {
            console.error('Error editing transaction:', error);
            this.showError('Failed to load transaction for editing');
        }
    }

    /**
     * Delete transaction with confirmation
     * @param {string} transactionId - Transaction ID
     */
    async deleteTransaction(transactionId) {
        try {
            const confirmed = await this.showConfirmDialog(
                'Delete Transaction',
                'Are you sure you want to delete this transaction? This action cannot be undone.'
            );
            
            if (!confirmed) return;
            
            const success = await this.dataManager.deleteTransaction(transactionId);
            
            if (success) {
                this.showSuccess('Transaction deleted successfully');
                await this.renderTransactionsTable();
            } else {
                this.showError('Failed to delete transaction');
            }
        } catch (error) {
            console.error('Error deleting transaction:', error);
            this.showError('Failed to delete transaction');
        }
    }

    /**
     * Open transaction modal for editing
     * @param {Object} transaction - Transaction data (optional for new transaction)
     */
    openTransactionModal(transaction = null) {
        const modal = this.getElement('#transaction-modal');
        const overlay = this.getElement('#modal-overlay');
        const form = this.getElement('#transaction-form');
        
        if (!modal || !overlay || !form) return;
        
        // Reset form
        form.reset();
        
        if (transaction) {
            // Populate form for editing
            this.getElement('#transaction-description').value = transaction.description;
            this.getElement('#transaction-amount').value = transaction.amount;
            this.getElement('#transaction-type').value = transaction.type;
            this.getElement('#transaction-category').value = transaction.category;
            this.getElement('#transaction-date').value = transaction.date.toISOString().split('T')[0];
            this.getElement('#transaction-notes').value = transaction.notes || '';
            
            // Update modal title
            this.getElement('#transaction-modal-title').textContent = 'Edit Transaction';
            
            // Store transaction ID for update
            form.dataset.transactionId = transaction.id;
        } else {
            // Set defaults for new transaction
            this.getElement('#transaction-date').value = new Date().toISOString().split('T')[0];
            this.getElement('#transaction-modal-title').textContent = 'Add Transaction';
            delete form.dataset.transactionId;
        }
        
        // Update category options based on type
        const type = this.getElement('#transaction-type').value;
        this.updateCategoryOptions(this.getElement('#transaction-category'), type);
        
        // Show modal
        overlay.classList.add('active');
        modal.classList.add('active');
        
        // Focus first input
        const firstInput = modal.querySelector('input');
        if (firstInput) firstInput.focus();
    }

    /**
     * Update category options based on transaction type
     * @param {HTMLSelectElement} selectElement - Category select element
     * @param {string} type - Transaction type
     */
    async updateCategoryOptions(selectElement, type) {
        if (!selectElement) return;
        
        const categories = await this.dataManager.loadCategories();
        const typeCategories = categories.filter(cat => cat.type === type);
        
        selectElement.innerHTML = typeCategories.map(category => 
            `<option value="${this.escapeHtml(category.name)}">${this.escapeHtml(category.name)}</option>`
        ).join('');
    }

    /**
     * Update category filter options
     * @returns {Promise<void>}
     */
    async updateCategoryFilter() {
        const filter = this.getElement('#category-filter');
        if (!filter) return;
        
        const categories = await this.dataManager.loadCategories();
        const allCategories = [...new Set(categories.map(cat => cat.name))];
        
        filter.innerHTML = `
            <option value="">All Categories</option>
            ${allCategories.map(category => 
                `<option value="${this.escapeHtml(category)}">${this.escapeHtml(category)}</option>`
            ).join('')}
        `;
    }

    /**
     * Render budgets view
     * @returns {Promise<void>}
     */
    async renderBudgets() {
        try {
            const budgets = await this.dataManager.getBudgets();
            const transactions = await this.dataManager.getTransactions();
            
            const container = this.getElement('#budgets-grid');
            if (!container) return;
            
            if (budgets.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-target"></i>
                        <h3>No Budgets Set</h3>
                        <p>Create your first budget to start tracking your spending goals.</p>
                        <button class="btn btn-primary" onclick="window.budgetTracker.openBudgetModal()">
                            <i class="fas fa-plus"></i>
                            Add Budget
                        </button>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = budgets.map(budget => 
                this.createBudgetCardHTML(budget, transactions)
            ).join('');
            
            this.setupBudgetCardEvents();
        } catch (error) {
            console.error('Error rendering budgets:', error);
            throw error;
        }
    }

    /**
     * Create HTML for budget card
     * @param {Object} budget - Budget data
     * @param {Array} transactions - All transactions
     * @returns {string} HTML string
     */
    createBudgetCardHTML(budget, transactions) {
        const spent = this.calculateCategorySpending(budget.category, transactions);
        const percentage = (spent / budget.amount) * 100;
        const remaining = budget.amount - spent;
        
        const progressClass = percentage > 100 ? 'danger' : 
                             percentage > 80 ? 'warning' : '';
        
        return `
            <div class="budget-card" data-budget-id="${budget.id}">
                <div class="budget-header">
                    <div class="budget-category">${this.escapeHtml(budget.category)}</div>
                    <div class="budget-amount">${this.formatCurrency(budget.amount)}</div>
                </div>
                <div class="budget-progress">
                    <div class="progress-bar">
                        <div class="progress-fill ${progressClass}" 
                             style="width: ${Math.min(percentage, 100)}%"></div>
                    </div>
                </div>
                <div class="budget-stats">
                    <span>Spent: ${this.formatCurrency(spent)}</span>
                    <span>Remaining: ${this.formatCurrency(remaining)}</span>
                </div>
                <div class="budget-actions">
                    <button class="btn btn-sm btn-secondary edit-budget" 
                            data-id="${budget.id}" 
                            title="Edit budget">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger delete-budget" 
                            data-id="${budget.id}" 
                            title="Delete budget">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Calculate spending for a category
     * @param {string} category - Category name
     * @param {Array} transactions - All transactions
     * @returns {number} Total spending
     */
    calculateCategorySpending(category, transactions) {
        return transactions
            .filter(t => t.category === category && t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
    }

    /**
     * Set up budget card event listeners
     */
    setupBudgetCardEvents() {
        const container = this.getElement('#budgets-grid');
        if (!container) return;
        
        container.addEventListener('click', (event) => {
            const target = event.target.closest('button');
            if (!target) return;
            
            const budgetId = target.dataset.id;
            if (!budgetId) return;
            
            if (target.classList.contains('edit-budget')) {
                this.editBudget(budgetId);
            } else if (target.classList.contains('delete-budget')) {
                this.deleteBudget(budgetId);
            }
        });
    }

    /**
     * Render goals view
     * @returns {Promise<void>}
     */
    async renderGoals() {
        try {
            const goals = await this.dataManager.getGoals();
            const container = this.getElement('#goals-grid');
            
            if (!container) return;
            
            if (goals.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-flag"></i>
                        <h3>No Financial Goals</h3>
                        <p>Set your first financial goal to start tracking your progress.</p>
                        <button class="btn btn-primary" onclick="window.budgetTracker.openGoalModal()">
                            <i class="fas fa-plus"></i>
                            Add Goal
                        </button>
                    </div>
                `;
                return;
            }
            
            container.innerHTML = goals.map(goal => 
                this.createGoalCardHTML(goal)
            ).join('');
            
            this.setupGoalCardEvents();
        } catch (error) {
            console.error('Error rendering goals:', error);
            throw error;
        }
    }

    /**
     * Create HTML for goal card
     * @param {Object} goal - Goal data
     * @returns {string} HTML string
     */
    createGoalCardHTML(goal) {
        const progress = (goal.currentAmount / goal.targetAmount) * 100;
        const daysRemaining = Math.ceil((goal.deadline - new Date()) / (1000 * 60 * 60 * 24));
        const isOverdue = daysRemaining < 0;
        
        return `
            <div class="goal-card" data-goal-id="${goal.id}">
                <div class="goal-header">
                    <div>
                        <div class="goal-title">${this.escapeHtml(goal.title)}</div>
                        <div class="goal-deadline ${isOverdue ? 'overdue' : ''}">
                            ${isOverdue ? 'Overdue' : `${daysRemaining} days remaining`}
                        </div>
                    </div>
                    <div class="goal-priority ${goal.priority}">${goal.priority}</div>
                </div>
                <div class="goal-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min(progress, 100)}%"></div>
                    </div>
                </div>
                <div class="goal-amounts">
                    <span>${this.formatCurrency(goal.currentAmount)}</span>
                    <span>${this.formatCurrency(goal.targetAmount)}</span>
                </div>
                ${goal.description ? `<div class="goal-description">${this.escapeHtml(goal.description)}</div>` : ''}
                <div class="goal-actions">
                    <button class="btn btn-sm btn-secondary edit-goal" 
                            data-id="${goal.id}" 
                            title="Edit goal">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger delete-goal" 
                            data-id="${goal.id}" 
                            title="Delete goal">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Set up goal card event listeners
     */
    setupGoalCardEvents() {
        const container = this.getElement('#goals-grid');
        if (!container) return;
        
        container.addEventListener('click', (event) => {
            const target = event.target.closest('button');
            if (!target) return;
            
            const goalId = target.dataset.id;
            if (!goalId) return;
            
            if (target.classList.contains('edit-goal')) {
                this.editGoal(goalId);
            } else if (target.classList.contains('delete-goal')) {
                this.deleteGoal(goalId);
            }
        });
    }

    /**
     * Render analytics view
     * @returns {Promise<void>}
     */
    async renderAnalytics() {
        try {
            // Analytics view is mainly handled by ChartManager
            // This method can be used for any additional analytics UI
            console.log('Analytics view rendered');
        } catch (error) {
            console.error('Error rendering analytics:', error);
            throw error;
        }
    }

    /**
     * Render settings view
     * @returns {Promise<void>}
     */
    async renderSettings() {
        try {
            await this.renderCategoriesManagement();
            this.setupSettingsEvents();
        } catch (error) {
            console.error('Error rendering settings:', error);
            throw error;
        }
    }

    /**
     * Render categories management section
     * @returns {Promise<void>}
     */
    async renderCategoriesManagement() {
        const categories = await this.dataManager.loadCategories();
        const container = this.getElement('#categories-management');
        
        if (!container) return;
        
        const incomeCategories = categories.filter(cat => cat.type === 'income');
        const expenseCategories = categories.filter(cat => cat.type === 'expense');
        
        container.innerHTML = `
            <div class="categories-section">
                <h4>Income Categories</h4>
                <div class="categories-list">
                    ${incomeCategories.map(cat => 
                        `<div class="category-item">
                            <span>${this.escapeHtml(cat.name)}</span>
                            <button class="btn btn-sm btn-danger delete-category" data-id="${cat.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>`
                    ).join('')}
                </div>
            </div>
            <div class="categories-section">
                <h4>Expense Categories</h4>
                <div class="categories-list">
                    ${expenseCategories.map(cat => 
                        `<div class="category-item">
                            <span>${this.escapeHtml(cat.name)}</span>
                            <button class="btn btn-sm btn-danger delete-category" data-id="${cat.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>`
                    ).join('')}
                </div>
            </div>
        `;
    }

    /**
     * Set up settings event listeners
     */
    setupSettingsEvents() {
        // Export data button
        const exportBtn = this.getElement('#export-data-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportData());
        }
        
        // Import data button
        const importBtn = this.getElement('#import-data-btn');
        if (importBtn) {
            importBtn.addEventListener('click', () => this.importData());
        }
        
        // Import file input
        const importFile = this.getElement('#import-file');
        if (importFile) {
            importFile.addEventListener('change', (event) => this.handleFileImport(event));
        }
    }

    /**
     * Export data to JSON file
     */
    async exportData() {
        try {
            const data = await this.dataManager.exportData();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `budget-tracker-export-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showSuccess('Data exported successfully');
        } catch (error) {
            console.error('Error exporting data:', error);
            this.showError('Failed to export data');
        }
    }

    /**
     * Import data from file
     */
    importData() {
        const importFile = this.getElement('#import-file');
        if (importFile) {
            importFile.click();
        }
    }

    /**
     * Handle file import
     * @param {Event} event - File input change event
     */
    async handleFileImport(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        try {
            const text = await file.text();
            const data = JSON.parse(text);
            
            await this.dataManager.importData(data);
            this.showSuccess('Data imported successfully');
            
            // Refresh current view
            if (window.budgetTracker) {
                await window.budgetTracker.renderCurrentView();
            }
        } catch (error) {
            console.error('Error importing data:', error);
            this.showError('Failed to import data. Please check the file format.');
        }
        
        // Reset file input
        event.target.value = '';
    }

    /**
     * Handle search input
     * @param {string} query - Search query
     */
    handleSearch(query) {
        this.currentFilters.search = query;
        this.debouncedFilter();
    }

    /**
     * Apply current filters
     */
    async applyFilters() {
        try {
            await this.renderTransactionsTable();
        } catch (error) {
            console.error('Error applying filters:', error);
        }
    }

    /**
     * Filter transactions based on current filters
     * @param {Array} transactions - Transactions to filter
     * @returns {Array} Filtered transactions
     */
    filterTransactions(transactions) {
        return transactions.filter(transaction => {
            // Search filter
            if (this.currentFilters.search) {
                const searchTerm = this.currentFilters.search.toLowerCase();
                const matchesSearch = 
                    transaction.description.toLowerCase().includes(searchTerm) ||
                    transaction.category.toLowerCase().includes(searchTerm) ||
                    (transaction.notes && transaction.notes.toLowerCase().includes(searchTerm));
                
                if (!matchesSearch) return false;
            }
            
            // Type filter
            if (this.currentFilters.type && transaction.type !== this.currentFilters.type) {
                return false;
            }
            
            // Category filter
            if (this.currentFilters.category && transaction.category !== this.currentFilters.category) {
                return false;
            }
            
            // Date filters
            if (this.currentFilters.dateFrom && transaction.date < new Date(this.currentFilters.dateFrom)) {
                return false;
            }
            
            if (this.currentFilters.dateTo && transaction.date > new Date(this.currentFilters.dateTo)) {
                return false;
            }
            
            return true;
        });
    }

    /**
     * Get dashboard period from selector
     * @returns {string} Period (month, quarter, year)
     */
    getDashboardPeriod() {
        const selector = this.getElement('#dashboard-period');
        return selector ? selector.value : 'month';
    }

    /**
     * Update dashboard period selector
     * @returns {Promise<void>}
     */
    async updateDashboardPeriod() {
        const selector = this.getElement('#dashboard-period');
        if (!selector) return;
        
        selector.addEventListener('change', async () => {
            await this.renderSummaryCards();
            if (window.budgetTracker && window.budgetTracker.chartManager) {
                await window.budgetTracker.chartManager.updateCharts();
            }
        });
    }

    /**
     * Format currency value
     * @param {number} amount - Amount to format
     * @returns {string} Formatted currency string
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    /**
     * Format date value
     * @param {Date} date - Date to format
     * @returns {string} Formatted date string
     */
    formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(date);
    }

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Show confirmation dialog
     * @param {string} title - Dialog title
     * @param {string} message - Dialog message
     * @returns {Promise<boolean>} True if confirmed
     */
    showConfirmDialog(title, message) {
        return new Promise((resolve) => {
            const confirmed = confirm(`${title}\n\n${message}`);
            resolve(confirmed);
        });
    }

    /**
     * Show success message
     * @param {string} message - Success message
     */
    showSuccess(message) {
        if (window.budgetTracker) {
            window.budgetTracker.showSuccess(message);
        }
    }

    /**
     * Show error message
     * @param {string} message - Error message
     */
    showError(message) {
        if (window.budgetTracker) {
            window.budgetTracker.showError(message);
        }
    }
}

export { UIController };
