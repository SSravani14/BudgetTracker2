/**
 * Transaction Component
 * 
 * Represents a financial transaction with validation and business logic.
 * Demonstrates advanced JavaScript concepts including:
 * - ES6 Classes with private fields
 * - Data validation and sanitization
 * - Immutable data patterns
 * - Business logic encapsulation
 */

class Transaction {
    // Private fields using # syntax
    #id;
    #description;
    #amount;
    #type;
    #category;
    #date;
    #notes;
    #createdAt;
    #updatedAt;
    #isValid;

    // Static validation rules
    static VALIDATION_RULES = {
        description: {
            required: true,
            minLength: 1,
            maxLength: 255,
            pattern: /^[a-zA-Z0-9\s\-_.,!?()]+$/
        },
        amount: {
            required: true,
            min: 0.01,
            max: 999999.99,
            precision: 2
        },
        type: {
            required: true,
            enum: ['income', 'expense']
        },
        category: {
            required: true,
            minLength: 1,
            maxLength: 100
        },
        date: {
            required: true,
            type: 'date'
        },
        notes: {
            required: false,
            maxLength: 1000
        }
    };

    // Static transaction types
    static TYPES = {
        INCOME: 'income',
        EXPENSE: 'expense'
    };

    constructor(data = {}) {
        this.#id = data.id || this.generateId();
        this.#description = data.description || '';
        this.#amount = data.amount || 0;
        this.#type = data.type || Transaction.TYPES.EXPENSE;
        this.#category = data.category || '';
        this.#date = data.date ? new Date(data.date) : new Date();
        this.#notes = data.notes || '';
        this.#createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
        this.#updatedAt = data.updatedAt ? new Date(data.updatedAt) : new Date();
        this.#isValid = false;

        // Validate the transaction
        this.validate();
    }

    /**
     * Generate unique ID for transaction
     * @returns {string} Unique ID
     */
    generateId() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 8);
        return `txn_${timestamp}_${random}`;
    }

    /**
     * Validate transaction data
     * @returns {Object} Validation result
     */
    validate() {
        const errors = [];
        const rules = Transaction.VALIDATION_RULES;

        // Validate description
        if (rules.description.required && !this.#description.trim()) {
            errors.push('Description is required');
        } else if (this.#description.length < rules.description.minLength) {
            errors.push(`Description must be at least ${rules.description.minLength} characters`);
        } else if (this.#description.length > rules.description.maxLength) {
            errors.push(`Description must be at most ${rules.description.maxLength} characters`);
        } else if (!rules.description.pattern.test(this.#description)) {
            errors.push('Description contains invalid characters');
        }

        // Validate amount
        if (rules.amount.required && this.#amount <= 0) {
            errors.push('Amount must be greater than 0');
        } else if (this.#amount < rules.amount.min) {
            errors.push(`Amount must be at least ${rules.amount.min}`);
        } else if (this.#amount > rules.amount.max) {
            errors.push(`Amount must be at most ${rules.amount.max}`);
        } else if (!Number.isFinite(this.#amount)) {
            errors.push('Amount must be a valid number');
        }

        // Validate type
        if (rules.type.required && !rules.type.enum.includes(this.#type)) {
            errors.push(`Type must be one of: ${rules.type.enum.join(', ')}`);
        }

        // Validate category
        if (rules.category.required && !this.#category.trim()) {
            errors.push('Category is required');
        } else if (this.#category.length < rules.category.minLength) {
            errors.push(`Category must be at least ${rules.category.minLength} characters`);
        } else if (this.#category.length > rules.category.maxLength) {
            errors.push(`Category must be at most ${rules.category.maxLength} characters`);
        }

        // Validate date
        if (rules.date.required && !(this.#date instanceof Date)) {
            errors.push('Date must be a valid date');
        } else if (this.#date instanceof Date && isNaN(this.#date.getTime())) {
            errors.push('Date must be a valid date');
        }

        // Validate notes
        if (this.#notes && this.#notes.length > rules.notes.maxLength) {
            errors.push(`Notes must be at most ${rules.notes.maxLength} characters`);
        }

        this.#isValid = errors.length === 0;
        
        return {
            isValid: this.#isValid,
            errors
        };
    }

    /**
     * Get transaction as plain object
     * @returns {Object} Transaction data
     */
    toObject() {
        return {
            id: this.#id,
            description: this.#description,
            amount: this.#amount,
            type: this.#type,
            category: this.#category,
            date: new Date(this.#date),
            notes: this.#notes,
            createdAt: new Date(this.#createdAt),
            updatedAt: new Date(this.#updatedAt)
        };
    }

    /**
     * Get transaction as JSON string
     * @returns {string} JSON string
     */
    toJSON() {
        return JSON.stringify(this.toObject());
    }

    /**
     * Create transaction from JSON
     * @param {string} json - JSON string
     * @returns {Transaction} Transaction instance
     */
    static fromJSON(json) {
        try {
            const data = JSON.parse(json);
            return new Transaction(data);
        } catch (error) {
            throw new Error(`Invalid JSON format: ${error.message}`);
        }
    }

    /**
     * Create transaction from object
     * @param {Object} data - Transaction data
     * @returns {Transaction} Transaction instance
     */
    static fromObject(data) {
        return new Transaction(data);
    }

    /**
     * Update transaction with new data
     * @param {Object} updates - Update data
     * @returns {Transaction} Updated transaction instance
     */
    update(updates) {
        const currentData = this.toObject();
        const updatedData = { ...currentData, ...updates, updatedAt: new Date() };
        
        return new Transaction(updatedData);
    }

    /**
     * Clone transaction
     * @returns {Transaction} Cloned transaction
     */
    clone() {
        return new Transaction(this.toObject());
    }

    /**
     * Check if transaction is income
     * @returns {boolean} True if income
     */
    isIncome() {
        return this.#type === Transaction.TYPES.INCOME;
    }

    /**
     * Check if transaction is expense
     * @returns {boolean} True if expense
     */
    isExpense() {
        return this.#type === Transaction.TYPES.EXPENSE;
    }

    /**
     * Get formatted amount with currency symbol
     * @param {string} currency - Currency code
     * @returns {string} Formatted amount
     */
    getFormattedAmount(currency = 'USD') {
        const formatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        });
        
        return formatter.format(this.#amount);
    }

    /**
     * Get formatted date
     * @param {string} format - Date format
     * @returns {string} Formatted date
     */
    getFormattedDate(format = 'short') {
        const options = {
            short: { year: 'numeric', month: 'short', day: 'numeric' },
            long: { year: 'numeric', month: 'long', day: 'numeric' },
            time: { hour: '2-digit', minute: '2-digit' },
            datetime: { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
        };

        return new Intl.DateTimeFormat('en-US', options[format] || options.short).format(this.#date);
    }

    /**
     * Get relative time (e.g., "2 hours ago")
     * @returns {string} Relative time string
     */
    getRelativeTime() {
        const now = new Date();
        const diffInSeconds = Math.floor((now - this.#date) / 1000);

        const rtf = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

        if (diffInSeconds < 60) return rtf.format(-diffInSeconds, 'second');
        if (diffInSeconds < 3600) return rtf.format(-Math.floor(diffInSeconds / 60), 'minute');
        if (diffInSeconds < 86400) return rtf.format(-Math.floor(diffInSeconds / 3600), 'hour');
        if (diffInSeconds < 2592000) return rtf.format(-Math.floor(diffInSeconds / 86400), 'day');
        if (diffInSeconds < 31536000) return rtf.format(-Math.floor(diffInSeconds / 2592000), 'month');
        return rtf.format(-Math.floor(diffInSeconds / 31536000), 'year');
    }

    /**
     * Check if transaction is from today
     * @returns {boolean} True if from today
     */
    isToday() {
        const today = new Date();
        return this.#date.toDateString() === today.toDateString();
    }

    /**
     * Check if transaction is from this week
     * @returns {boolean} True if from this week
     */
    isThisWeek() {
        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
        const endOfWeek = new Date(now.setDate(now.getDate() - now.getDay() + 6));
        
        return this.#date >= startOfWeek && this.#date <= endOfWeek;
    }

    /**
     * Check if transaction is from this month
     * @returns {boolean} True if from this month
     */
    isThisMonth() {
        const now = new Date();
        return this.#date.getMonth() === now.getMonth() && 
               this.#date.getFullYear() === now.getFullYear();
    }

    /**
     * Check if transaction is from this year
     * @returns {boolean} True if from this year
     */
    isThisYear() {
        const now = new Date();
        return this.#date.getFullYear() === now.getFullYear();
    }

    /**
     * Get age of transaction in days
     * @returns {number} Age in days
     */
    getAgeInDays() {
        const now = new Date();
        const diffInMs = now - this.#date;
        return Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    }

    /**
     * Check if transaction matches search criteria
     * @param {string} searchTerm - Search term
     * @returns {boolean} True if matches
     */
    matchesSearch(searchTerm) {
        if (!searchTerm) return true;
        
        const term = searchTerm.toLowerCase();
        const searchableText = [
            this.#description,
            this.#category,
            this.#notes,
            this.#type
        ].join(' ').toLowerCase();
        
        return searchableText.includes(term);
    }

    /**
     * Check if transaction matches filter criteria
     * @param {Object} filters - Filter criteria
     * @returns {boolean} True if matches
     */
    matchesFilters(filters) {
        // Type filter
        if (filters.type && this.#type !== filters.type) {
            return false;
        }

        // Category filter
        if (filters.category && this.#category !== filters.category) {
            return false;
        }

        // Date range filter
        if (filters.dateFrom && this.#date < new Date(filters.dateFrom)) {
            return false;
        }

        if (filters.dateTo && this.#date > new Date(filters.dateTo)) {
            return false;
        }

        // Amount range filter
        if (filters.amountMin && this.#amount < filters.amountMin) {
            return false;
        }

        if (filters.amountMax && this.#amount > filters.amountMax) {
            return false;
        }

        return true;
    }

    /**
     * Compare with another transaction
     * @param {Transaction} other - Other transaction
     * @param {string} field - Field to compare
     * @returns {number} Comparison result (-1, 0, 1)
     */
    compareTo(other, field = 'date') {
        if (!(other instanceof Transaction)) {
            throw new Error('Can only compare with other Transaction instances');
        }

        let thisValue, otherValue;

        switch (field) {
            case 'date':
                thisValue = this.#date.getTime();
                otherValue = other.#date.getTime();
                break;
            case 'amount':
                thisValue = this.#amount;
                otherValue = other.#amount;
                break;
            case 'description':
                thisValue = this.#description.toLowerCase();
                otherValue = other.#description.toLowerCase();
                break;
            case 'category':
                thisValue = this.#category.toLowerCase();
                otherValue = other.#category.toLowerCase();
                break;
            default:
                throw new Error(`Invalid comparison field: ${field}`);
        }

        if (thisValue < otherValue) return -1;
        if (thisValue > otherValue) return 1;
        return 0;
    }

    /**
     * Get transaction summary
     * @returns {Object} Transaction summary
     */
    getSummary() {
        return {
            id: this.#id,
            description: this.#description,
            amount: this.#amount,
            type: this.#type,
            category: this.#category,
            date: this.getFormattedDate(),
            relativeTime: this.getRelativeTime(),
            formattedAmount: this.getFormattedAmount(),
            isValid: this.#isValid,
            age: this.getAgeInDays()
        };
    }

    // Getters for private fields
    get id() { return this.#id; }
    get description() { return this.#description; }
    get amount() { return this.#amount; }
    get type() { return this.#type; }
    get category() { return this.#category; }
    get date() { return new Date(this.#date); }
    get notes() { return this.#notes; }
    get createdAt() { return new Date(this.#createdAt); }
    get updatedAt() { return new Date(this.#updatedAt); }
    get isValid() { return this.#isValid; }

    // Setters with validation
    set description(value) {
        this.#description = value;
        this.validate();
    }

    set amount(value) {
        this.#amount = Number(value);
        this.validate();
    }

    set type(value) {
        if (Transaction.VALIDATION_RULES.type.enum.includes(value)) {
            this.#type = value;
            this.validate();
        } else {
            throw new Error(`Invalid transaction type: ${value}`);
        }
    }

    set category(value) {
        this.#category = value;
        this.validate();
    }

    set date(value) {
        this.#date = new Date(value);
        this.validate();
    }

    set notes(value) {
        this.#notes = value;
        this.validate();
    }

    /**
     * Static utility methods
     */
    
    /**
     * Create income transaction
     * @param {Object} data - Transaction data
     * @returns {Transaction} Income transaction
     */
    static createIncome(data) {
        return new Transaction({ ...data, type: Transaction.TYPES.INCOME });
    }

    /**
     * Create expense transaction
     * @param {Object} data - Transaction data
     * @returns {Transaction} Expense transaction
     */
    static createExpense(data) {
        return new Transaction({ ...data, type: Transaction.TYPES.EXPENSE });
    }

    /**
     * Sort transactions by field
     * @param {Array} transactions - Array of transactions
     * @param {string} field - Field to sort by
     * @param {string} direction - Sort direction (asc, desc)
     * @returns {Array} Sorted transactions
     */
    static sort(transactions, field = 'date', direction = 'desc') {
        return [...transactions].sort((a, b) => {
            const result = a.compareTo(b, field);
            return direction === 'desc' ? -result : result;
        });
    }

    /**
     * Filter transactions by criteria
     * @param {Array} transactions - Array of transactions
     * @param {Object} criteria - Filter criteria
     * @returns {Array} Filtered transactions
     */
    static filter(transactions, criteria) {
        return transactions.filter(transaction => 
            transaction.matchesFilters(criteria)
        );
    }

    /**
     * Search transactions
     * @param {Array} transactions - Array of transactions
     * @param {string} searchTerm - Search term
     * @returns {Array} Matching transactions
     */
    static search(transactions, searchTerm) {
        return transactions.filter(transaction => 
            transaction.matchesSearch(searchTerm)
        );
    }

    /**
     * Calculate total amount for transactions
     * @param {Array} transactions - Array of transactions
     * @param {string} type - Transaction type (optional)
     * @returns {number} Total amount
     */
    static calculateTotal(transactions, type = null) {
        return transactions
            .filter(t => !type || t.type === type)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    /**
     * Group transactions by category
     * @param {Array} transactions - Array of transactions
     * @returns {Object} Grouped transactions
     */
    static groupByCategory(transactions) {
        return transactions.reduce((groups, transaction) => {
            const category = transaction.category;
            if (!groups[category]) {
                groups[category] = [];
            }
            groups[category].push(transaction);
            return groups;
        }, {});
    }

    /**
     * Group transactions by date
     * @param {Array} transactions - Array of transactions
     * @param {string} period - Period (day, week, month, year)
     * @returns {Object} Grouped transactions
     */
    static groupByDate(transactions, period = 'month') {
        return transactions.reduce((groups, transaction) => {
            let key;
            const date = transaction.date;
            
            switch (period) {
                case 'day':
                    key = date.toISOString().split('T')[0];
                    break;
                case 'week':
                    const weekStart = new Date(date);
                    weekStart.setDate(date.getDate() - date.getDay());
                    key = weekStart.toISOString().split('T')[0];
                    break;
                case 'month':
                    key = date.toISOString().substring(0, 7);
                    break;
                case 'year':
                    key = date.getFullYear().toString();
                    break;
                default:
                    key = date.toISOString().substring(0, 7);
            }
            
            if (!groups[key]) {
                groups[key] = [];
            }
            groups[key].push(transaction);
            return groups;
        }, {});
    }
}

export { Transaction };
