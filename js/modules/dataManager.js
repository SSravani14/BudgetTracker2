/**
 * Data Manager Module
 * 
 * Handles all data operations including local storage management,
 * data validation, and CRUD operations for transactions, budgets, and goals.
 * 
 * Demonstrates advanced JavaScript concepts:
 * - ES6 Classes with private fields and methods
 * - Observer pattern implementation
 * - Async/await with proper error handling
 * - Data validation and sanitization
 * - Memory-efficient data structures
 * - WeakMap for private data storage
 */

class DataManager {
    // Private fields using # syntax (ES2022)
    #observers = new Set();
    #dataCache = new Map();
    #isInitialized = false;
    
    // Private WeakMap for storing sensitive data
    #privateData = new WeakMap();
    
    // Storage keys
    static STORAGE_KEYS = {
        TRANSACTIONS: 'budget-tracker-transactions',
        BUDGETS: 'budget-tracker-budgets',
        GOALS: 'budget-tracker-goals',
        CATEGORIES: 'budget-tracker-categories',
        SETTINGS: 'budget-tracker-settings',
        VERSION: 'budget-tracker-version'
    };
    
    // Current data version for migration support
    static DATA_VERSION = '1.0.0';
    
    constructor() {
        this.#initializePrivateData();
        this.#setupStorageListeners();
    }

    /**
     * Initialize private data storage
     * @private
     */
    #initializePrivateData() {
        const privateData = {
            lastSyncTime: null,
            pendingChanges: new Set(),
            validationRules: this.#createValidationRules(),
            dataTransformers: this.#createDataTransformers()
        };
        
        this.#privateData.set(this, privateData);
    }

    /**
     * Create validation rules for different data types
     * @private
     * @returns {Object} Validation rules object
     */
    #createValidationRules() {
        return {
            transaction: {
                id: { required: true, type: 'string', minLength: 1 },
                description: { required: true, type: 'string', minLength: 1, maxLength: 255 },
                amount: { required: true, type: 'number', min: 0.01 },
                type: { required: true, type: 'string', enum: ['income', 'expense'] },
                category: { required: true, type: 'string', minLength: 1 },
                date: { required: true, type: 'date' },
                notes: { required: false, type: 'string', maxLength: 1000 },
                createdAt: { required: true, type: 'date' },
                updatedAt: { required: true, type: 'date' }
            },
            budget: {
                id: { required: true, type: 'string', minLength: 1 },
                category: { required: true, type: 'string', minLength: 1 },
                amount: { required: true, type: 'number', min: 0.01 },
                period: { required: true, type: 'string', enum: ['weekly', 'monthly', 'yearly'] },
                createdAt: { required: true, type: 'date' },
                updatedAt: { required: true, type: 'date' }
            },
            goal: {
                id: { required: true, type: 'string', minLength: 1 },
                title: { required: true, type: 'string', minLength: 1, maxLength: 255 },
                targetAmount: { required: true, type: 'number', min: 0.01 },
                currentAmount: { required: true, type: 'number', min: 0 },
                deadline: { required: true, type: 'date' },
                priority: { required: true, type: 'string', enum: ['low', 'medium', 'high'] },
                description: { required: false, type: 'string', maxLength: 1000 },
                createdAt: { required: true, type: 'date' },
                updatedAt: { required: true, type: 'date' }
            }
        };
    }

    /**
     * Create data transformers for different operations
     * @private
     * @returns {Object} Data transformers object
     */
    #createDataTransformers() {
        return {
            transaction: {
                serialize: (transaction) => ({
                    ...transaction,
                    date: transaction.date.toISOString(),
                    createdAt: transaction.createdAt.toISOString(),
                    updatedAt: transaction.updatedAt.toISOString()
                }),
                deserialize: (data) => ({
                    ...data,
                    date: new Date(data.date),
                    createdAt: new Date(data.createdAt),
                    updatedAt: new Date(data.updatedAt)
                })
            },
            budget: {
                serialize: (budget) => ({
                    ...budget,
                    createdAt: budget.createdAt.toISOString(),
                    updatedAt: budget.updatedAt.toISOString()
                }),
                deserialize: (data) => ({
                    ...data,
                    createdAt: new Date(data.createdAt),
                    updatedAt: new Date(data.updatedAt)
                })
            },
            goal: {
                serialize: (goal) => ({
                    ...goal,
                    deadline: goal.deadline.toISOString(),
                    createdAt: goal.createdAt.toISOString(),
                    updatedAt: goal.updatedAt.toISOString()
                }),
                deserialize: (data) => ({
                    ...data,
                    deadline: new Date(data.deadline),
                    createdAt: new Date(data.createdAt),
                    updatedAt: new Date(data.updatedAt)
                })
            }
        };
    }

    /**
     * Set up storage event listeners for cross-tab synchronization
     * @private
     */
    #setupStorageListeners() {
        window.addEventListener('storage', (event) => {
            if (event.key && event.key.startsWith('budget-tracker-')) {
                this.#handleStorageChange(event);
            }
        });
    }

    /**
     * Handle storage changes from other tabs
     * @private
     * @param {StorageEvent} event - Storage event
     */
    #handleStorageChange(event) {
        const { key, newValue } = event;
        
        if (!newValue) return;
        
        try {
            const data = JSON.parse(newValue);
            this.#dataCache.set(key, data);
            this.#notifyObservers({ type: 'storage-sync', key, data });
        } catch (error) {
            console.error('Error parsing storage data:', error);
        }
    }

    /**
     * Initialize the data manager
     * @returns {Promise<void>}
     */
    async initialize() {
        if (this.#isInitialized) return;
        
        try {
            // Check data version and migrate if necessary
            await this.#checkDataVersion();
            
            // Load all data into cache
            await this.#loadAllData();
            
            // Set up periodic sync
            this.#setupPeriodicSync();
            
            this.#isInitialized = true;
            console.log('DataManager initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize DataManager:', error);
            throw new Error(`DataManager initialization failed: ${error.message}`);
        }
    }

    /**
     * Check data version and migrate if necessary
     * @private
     * @returns {Promise<void>}
     */
    async #checkDataVersion() {
        const storedVersion = localStorage.getItem(DataManager.STORAGE_KEYS.VERSION);
        
        if (!storedVersion) {
            // First time setup
            localStorage.setItem(DataManager.STORAGE_KEYS.VERSION, DataManager.DATA_VERSION);
        } else if (storedVersion !== DataManager.DATA_VERSION) {
            // Version mismatch - perform migration
            await this.#migrateData(storedVersion, DataManager.DATA_VERSION);
            localStorage.setItem(DataManager.STORAGE_KEYS.VERSION, DataManager.DATA_VERSION);
        }
    }

    /**
     * Migrate data between versions
     * @private
     * @param {string} fromVersion - Source version
     * @param {string} toVersion - Target version
     * @returns {Promise<void>}
     */
    async #migrateData(fromVersion, toVersion) {
        console.log(`Migrating data from ${fromVersion} to ${toVersion}`);
        
        // Add migration logic here as the app evolves
        // For now, just log the migration
        const migrationKey = `migration-${fromVersion}-to-${toVersion}`;
        localStorage.setItem(migrationKey, new Date().toISOString());
    }

    /**
     * Load all data into cache
     * @private
     * @returns {Promise<void>}
     */
    async #loadAllData() {
        const keys = Object.values(DataManager.STORAGE_KEYS);
        
        for (const key of keys) {
            if (key === DataManager.STORAGE_KEYS.VERSION) continue;
            
            try {
                const data = await this.#loadFromStorage(key);
                this.#dataCache.set(key, data);
            } catch (error) {
                console.warn(`Failed to load data for key ${key}:`, error);
                this.#dataCache.set(key, []);
            }
        }
    }

    /**
     * Set up periodic data synchronization
     * @private
     */
    #setupPeriodicSync() {
        const privateData = this.#privateData.get(this);
        
        // Sync every 30 seconds
        setInterval(() => {
            this.#syncPendingChanges();
        }, 30000);
        
        // Save pending changes before page unload
        window.addEventListener('beforeunload', () => {
            this.#syncPendingChanges();
        });
    }

    /**
     * Sync pending changes to storage
     * @private
     */
    #syncPendingChanges() {
        const privateData = this.#privateData.get(this);
        
        if (privateData.pendingChanges.size === 0) return;
        
        for (const key of privateData.pendingChanges) {
            const data = this.#dataCache.get(key);
            if (data) {
                this.#saveToStorage(key, data);
            }
        }
        
        privateData.pendingChanges.clear();
        privateData.lastSyncTime = new Date();
    }

    /**
     * Load data from storage with error handling
     * @private
     * @param {string} key - Storage key
     * @returns {Promise<Array>} Loaded data
     */
    async #loadFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error(`Error loading data for key ${key}:`, error);
            return [];
        }
    }

    /**
     * Save data to storage with error handling
     * @private
     * @param {string} key - Storage key
     * @param {Array} data - Data to save
     * @returns {Promise<void>}
     */
    async #saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error(`Error saving data for key ${key}:`, error);
            throw new Error(`Failed to save data: ${error.message}`);
        }
    }

    /**
     * Validate data against schema
     * @private
     * @param {Object} data - Data to validate
     * @param {string} type - Data type (transaction, budget, goal)
     * @returns {Object} Validation result
     */
    #validateData(data, type) {
        const privateData = this.#privateData.get(this);
        const rules = privateData.validationRules[type];
        
        if (!rules) {
            return { isValid: false, errors: [`Unknown data type: ${type}`] };
        }
        
        const errors = [];
        
        for (const [field, rule] of Object.entries(rules)) {
            const value = data[field];
            
            // Check required fields
            if (rule.required && (value === undefined || value === null || value === '')) {
                errors.push(`${field} is required`);
                continue;
            }
            
            // Skip validation for optional fields that are empty
            if (!rule.required && (value === undefined || value === null || value === '')) {
                continue;
            }
            
            // Type validation
            if (rule.type === 'string' && typeof value !== 'string') {
                errors.push(`${field} must be a string`);
            } else if (rule.type === 'number' && typeof value !== 'number') {
                errors.push(`${field} must be a number`);
            } else if (rule.type === 'date' && !(value instanceof Date)) {
                errors.push(`${field} must be a date`);
            }
            
            // String length validation
            if (rule.type === 'string' && typeof value === 'string') {
                if (rule.minLength && value.length < rule.minLength) {
                    errors.push(`${field} must be at least ${rule.minLength} characters`);
                }
                if (rule.maxLength && value.length > rule.maxLength) {
                    errors.push(`${field} must be at most ${rule.maxLength} characters`);
                }
            }
            
            // Number range validation
            if (rule.type === 'number' && typeof value === 'number') {
                if (rule.min !== undefined && value < rule.min) {
                    errors.push(`${field} must be at least ${rule.min}`);
                }
                if (rule.max !== undefined && value > rule.max) {
                    errors.push(`${field} must be at most ${rule.max}`);
                }
            }
            
            // Enum validation
            if (rule.enum && !rule.enum.includes(value)) {
                errors.push(`${field} must be one of: ${rule.enum.join(', ')}`);
            }
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Transform data for storage
     * @private
     * @param {Object} data - Data to transform
     * @param {string} type - Data type
     * @param {string} operation - Operation type (serialize/deserialize)
     * @returns {Object} Transformed data
     */
    #transformData(data, type, operation) {
        const privateData = this.#privateData.get(this);
        const transformer = privateData.dataTransformers[type];
        
        if (!transformer || !transformer[operation]) {
            return data;
        }
        
        return transformer[operation](data);
    }

    /**
     * Mark data as pending sync
     * @private
     * @param {string} key - Storage key
     */
    #markPendingSync(key) {
        const privateData = this.#privateData.get(this);
        privateData.pendingChanges.add(key);
    }

    /**
     * Notify observers of data changes
     * @private
     * @param {Object} changeData - Change information
     */
    #notifyObservers(changeData) {
        this.#observers.forEach(observer => {
            try {
                observer(changeData);
            } catch (error) {
                console.error('Error notifying observer:', error);
            }
        });
    }

    /**
     * Add observer for data changes
     * @param {Function} observer - Observer function
     */
    addObserver(observer) {
        if (typeof observer !== 'function') {
            throw new Error('Observer must be a function');
        }
        this.#observers.add(observer);
    }

    /**
     * Remove observer
     * @param {Function} observer - Observer function to remove
     */
    removeObserver(observer) {
        this.#observers.delete(observer);
    }

    /**
     * Check if data exists in storage
     * @returns {Promise<boolean>} True if data exists
     */
    async hasData() {
        const transactions = this.#dataCache.get(DataManager.STORAGE_KEYS.TRANSACTIONS) || [];
        return transactions.length > 0;
    }

    /**
     * Load sample data
     * @param {Object} sampleData - Sample data object
     * @returns {Promise<void>}
     */
    async loadSampleData(sampleData) {
        try {
            // Load sample transactions
            if (sampleData.transactions) {
                const serializedTransactions = sampleData.transactions.map(t => 
                    this.#transformData(t, 'transaction', 'serialize')
                );
                this.#dataCache.set(DataManager.STORAGE_KEYS.TRANSACTIONS, serializedTransactions);
                this.#markPendingSync(DataManager.STORAGE_KEYS.TRANSACTIONS);
            }
            
            // Load sample budgets
            if (sampleData.budgets) {
                const serializedBudgets = sampleData.budgets.map(b => 
                    this.#transformData(b, 'budget', 'serialize')
                );
                this.#dataCache.set(DataManager.STORAGE_KEYS.BUDGETS, serializedBudgets);
                this.#markPendingSync(DataManager.STORAGE_KEYS.BUDGETS);
            }
            
            // Load sample goals
            if (sampleData.goals) {
                const serializedGoals = sampleData.goals.map(g => 
                    this.#transformData(g, 'goal', 'serialize')
                );
                this.#dataCache.set(DataManager.STORAGE_KEYS.GOALS, serializedGoals);
                this.#markPendingSync(DataManager.STORAGE_KEYS.GOALS);
            }
            
            // Load categories
            if (sampleData.categories) {
                this.#dataCache.set(DataManager.STORAGE_KEYS.CATEGORIES, sampleData.categories);
                this.#markPendingSync(DataManager.STORAGE_KEYS.CATEGORIES);
            }
            
            // Sync all changes
            this.#syncPendingChanges();
            
            // Notify observers
            this.#notifyObservers({ type: 'sample-data-loaded', entity: 'all' });
            
        } catch (error) {
            console.error('Error loading sample data:', error);
            throw new Error(`Failed to load sample data: ${error.message}`);
        }
    }

    /**
     * Load categories
     * @returns {Promise<Array>} Categories array
     */
    async loadCategories() {
        const categories = this.#dataCache.get(DataManager.STORAGE_KEYS.CATEGORIES) || [];
        return categories;
    }

    /**
     * Get all transactions
     * @param {Object} options - Query options
     * @returns {Promise<Array>} Transactions array
     */
    async getTransactions(options = {}) {
        const transactions = this.#dataCache.get(DataManager.STORAGE_KEYS.TRANSACTIONS) || [];
        const deserializedTransactions = transactions.map(t => 
            this.#transformData(t, 'transaction', 'deserialize')
        );
        
        return this.#filterAndSort(deserializedTransactions, options);
    }

    /**
     * Get all budgets
     * @returns {Promise<Array>} Budgets array
     */
    async getBudgets() {
        const budgets = this.#dataCache.get(DataManager.STORAGE_KEYS.BUDGETS) || [];
        return budgets.map(b => this.#transformData(b, 'budget', 'deserialize'));
    }

    /**
     * Get all goals
     * @returns {Promise<Array>} Goals array
     */
    async getGoals() {
        const goals = this.#dataCache.get(DataManager.STORAGE_KEYS.GOALS) || [];
        return goals.map(g => this.#transformData(g, 'goal', 'deserialize'));
    }

    /**
     * Add a new transaction
     * @param {Object} transactionData - Transaction data
     * @returns {Promise<Object>} Added transaction
     */
    async addTransaction(transactionData) {
        // Validate data
        const validation = this.#validateData(transactionData, 'transaction');
        if (!validation.isValid) {
            throw new Error(`Invalid transaction data: ${validation.errors.join(', ')}`);
        }
        
        // Transform for storage
        const serializedTransaction = this.#transformData(transactionData, 'transaction', 'serialize');
        
        // Add to cache
        const transactions = this.#dataCache.get(DataManager.STORAGE_KEYS.TRANSACTIONS) || [];
        transactions.push(serializedTransaction);
        this.#dataCache.set(DataManager.STORAGE_KEYS.TRANSACTIONS, transactions);
        
        // Mark for sync
        this.#markPendingSync(DataManager.STORAGE_KEYS.TRANSACTIONS);
        
        // Notify observers
        this.#notifyObservers({ 
            type: 'transaction-added', 
            entity: 'transaction',
            data: transactionData 
        });
        
        return transactionData;
    }

    /**
     * Add a new budget
     * @param {Object} budgetData - Budget data
     * @returns {Promise<Object>} Added budget
     */
    async addBudget(budgetData) {
        const validation = this.#validateData(budgetData, 'budget');
        if (!validation.isValid) {
            throw new Error(`Invalid budget data: ${validation.errors.join(', ')}`);
        }
        
        const serializedBudget = this.#transformData(budgetData, 'budget', 'serialize');
        
        const budgets = this.#dataCache.get(DataManager.STORAGE_KEYS.BUDGETS) || [];
        budgets.push(serializedBudget);
        this.#dataCache.set(DataManager.STORAGE_KEYS.BUDGETS, budgets);
        
        this.#markPendingSync(DataManager.STORAGE_KEYS.BUDGETS);
        
        this.#notifyObservers({ 
            type: 'budget-added', 
            entity: 'budget',
            data: budgetData 
        });
        
        return budgetData;
    }

    /**
     * Add a new goal
     * @param {Object} goalData - Goal data
     * @returns {Promise<Object>} Added goal
     */
    async addGoal(goalData) {
        const validation = this.#validateData(goalData, 'goal');
        if (!validation.isValid) {
            throw new Error(`Invalid goal data: ${validation.errors.join(', ')}`);
        }
        
        const serializedGoal = this.#transformData(goalData, 'goal', 'serialize');
        
        const goals = this.#dataCache.get(DataManager.STORAGE_KEYS.GOALS) || [];
        goals.push(serializedGoal);
        this.#dataCache.set(DataManager.STORAGE_KEYS.GOALS, goals);
        
        this.#markPendingSync(DataManager.STORAGE_KEYS.GOALS);
        
        this.#notifyObservers({ 
            type: 'goal-added', 
            entity: 'goal',
            data: goalData 
        });
        
        return goalData;
    }

    /**
     * Update a transaction
     * @param {string} id - Transaction ID
     * @param {Object} updateData - Update data
     * @returns {Promise<Object>} Updated transaction
     */
    async updateTransaction(id, updateData) {
        const transactions = this.#dataCache.get(DataManager.STORAGE_KEYS.TRANSACTIONS) || [];
        const index = transactions.findIndex(t => t.id === id);
        
        if (index === -1) {
            throw new Error(`Transaction with ID ${id} not found`);
        }
        
        // Merge with existing data
        const existingTransaction = this.#transformData(transactions[index], 'transaction', 'deserialize');
        const updatedTransaction = {
            ...existingTransaction,
            ...updateData,
            updatedAt: new Date()
        };
        
        // Validate updated data
        const validation = this.#validateData(updatedTransaction, 'transaction');
        if (!validation.isValid) {
            throw new Error(`Invalid transaction data: ${validation.errors.join(', ')}`);
        }
        
        // Update in cache
        const serializedTransaction = this.#transformData(updatedTransaction, 'transaction', 'serialize');
        transactions[index] = serializedTransaction;
        this.#dataCache.set(DataManager.STORAGE_KEYS.TRANSACTIONS, transactions);
        
        this.#markPendingSync(DataManager.STORAGE_KEYS.TRANSACTIONS);
        
        this.#notifyObservers({ 
            type: 'transaction-updated', 
            entity: 'transaction',
            data: updatedTransaction 
        });
        
        return updatedTransaction;
    }

    /**
     * Delete a transaction
     * @param {string} id - Transaction ID
     * @returns {Promise<boolean>} True if deleted
     */
    async deleteTransaction(id) {
        const transactions = this.#dataCache.get(DataManager.STORAGE_KEYS.TRANSACTIONS) || [];
        const index = transactions.findIndex(t => t.id === id);
        
        if (index === -1) {
            return false;
        }
        
        transactions.splice(index, 1);
        this.#dataCache.set(DataManager.STORAGE_KEYS.TRANSACTIONS, transactions);
        
        this.#markPendingSync(DataManager.STORAGE_KEYS.TRANSACTIONS);
        
        this.#notifyObservers({ 
            type: 'transaction-deleted', 
            entity: 'transaction',
            data: { id } 
        });
        
        return true;
    }

    /**
     * Filter and sort data based on options
     * @private
     * @param {Array} data - Data array
     * @param {Object} options - Filter and sort options
     * @returns {Array} Filtered and sorted data
     */
    #filterAndSort(data, options) {
        let filteredData = [...data];
        
        // Apply filters
        if (options.search) {
            const searchTerm = options.search.toLowerCase();
            filteredData = filteredData.filter(item => 
                item.description.toLowerCase().includes(searchTerm) ||
                item.category.toLowerCase().includes(searchTerm) ||
                (item.notes && item.notes.toLowerCase().includes(searchTerm))
            );
        }
        
        if (options.type) {
            filteredData = filteredData.filter(item => item.type === options.type);
        }
        
        if (options.category) {
            filteredData = filteredData.filter(item => item.category === options.category);
        }
        
        if (options.dateFrom) {
            const fromDate = new Date(options.dateFrom);
            filteredData = filteredData.filter(item => item.date >= fromDate);
        }
        
        if (options.dateTo) {
            const toDate = new Date(options.dateTo);
            filteredData = filteredData.filter(item => item.date <= toDate);
        }
        
        // Apply sorting
        if (options.sortBy) {
            filteredData.sort((a, b) => {
                const aValue = a[options.sortBy];
                const bValue = b[options.sortBy];
                
                if (options.sortOrder === 'desc') {
                    return bValue > aValue ? 1 : -1;
                } else {
                    return aValue > bValue ? 1 : -1;
                }
            });
        }
        
        // Apply pagination
        if (options.limit) {
            const start = options.offset || 0;
            filteredData = filteredData.slice(start, start + options.limit);
        }
        
        return filteredData;
    }

    /**
     * Export all data
     * @returns {Promise<Object>} Exported data
     */
    async exportData() {
        const data = {
            version: DataManager.DATA_VERSION,
            exportDate: new Date().toISOString(),
            transactions: await this.getTransactions(),
            budgets: await this.getBudgets(),
            goals: await this.getGoals(),
            categories: await this.loadCategories()
        };
        
        return data;
    }

    /**
     * Import data
     * @param {Object} data - Data to import
     * @returns {Promise<void>}
     */
    async importData(data) {
        try {
            // Validate import data structure
            if (!data.version || !data.exportDate) {
                throw new Error('Invalid import data format');
            }
            
            // Import transactions
            if (data.transactions && Array.isArray(data.transactions)) {
                for (const transaction of data.transactions) {
                    await this.addTransaction(transaction);
                }
            }
            
            // Import budgets
            if (data.budgets && Array.isArray(data.budgets)) {
                for (const budget of data.budgets) {
                    await this.addBudget(budget);
                }
            }
            
            // Import goals
            if (data.goals && Array.isArray(data.goals)) {
                for (const goal of data.goals) {
                    await this.addGoal(goal);
                }
            }
            
            // Import categories
            if (data.categories && Array.isArray(data.categories)) {
                this.#dataCache.set(DataManager.STORAGE_KEYS.CATEGORIES, data.categories);
                this.#markPendingSync(DataManager.STORAGE_KEYS.CATEGORIES);
            }
            
            // Sync all changes
            this.#syncPendingChanges();
            
            this.#notifyObservers({ 
                type: 'data-imported', 
                entity: 'all',
                data: { importDate: new Date() }
            });
            
        } catch (error) {
            console.error('Error importing data:', error);
            throw new Error(`Failed to import data: ${error.message}`);
        }
    }

    /**
     * Clear all data
     * @returns {Promise<void>}
     */
    async clearAllData() {
        const keys = Object.values(DataManager.STORAGE_KEYS);
        
        for (const key of keys) {
            if (key === DataManager.STORAGE_KEYS.VERSION) continue;
            
            this.#dataCache.set(key, []);
            this.#markPendingSync(key);
        }
        
        this.#syncPendingChanges();
        
        this.#notifyObservers({ 
            type: 'data-cleared', 
            entity: 'all'
        });
    }

    /**
     * Get data statistics
     * @returns {Promise<Object>} Data statistics
     */
    async getDataStatistics() {
        const transactions = await this.getTransactions();
        const budgets = await this.getBudgets();
        const goals = await this.getGoals();
        
        const totalTransactions = transactions.length;
        const totalIncome = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
        const totalExpenses = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
        
        return {
            totalTransactions,
            totalIncome,
            totalExpenses,
            netSavings: totalIncome - totalExpenses,
            totalBudgets: budgets.length,
            totalGoals: goals.length,
            averageTransactionAmount: totalTransactions > 0 ? 
                (totalIncome + totalExpenses) / totalTransactions : 0
        };
    }
}

export { DataManager };
