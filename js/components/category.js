/**
 * Category Component
 * 
 * Represents a transaction category with validation and business logic.
 * Demonstrates advanced JavaScript concepts including:
 * - ES6 Classes with private fields
 * - Data validation and sanitization
 * - Category hierarchy and relationships
 * - Business logic encapsulation
 */

class Category {
    // Private fields using # syntax
    #id;
    #name;
    #type;
    #description;
    #color;
    #icon;
    #parentId;
    #isActive;
    #createdAt;
    #updatedAt;
    #isValid;

    // Static validation rules
    static VALIDATION_RULES = {
        name: {
            required: true,
            minLength: 1,
            maxLength: 50,
            pattern: /^[a-zA-Z0-9\s\-_&]+$/
        },
        type: {
            required: true,
            enum: ['income', 'expense']
        },
        description: {
            required: false,
            maxLength: 255
        },
        color: {
            required: false,
            pattern: /^#[0-9A-Fa-f]{6}$/
        },
        icon: {
            required: false,
            pattern: /^[a-zA-Z0-9\-_]+$/
        },
        parentId: {
            required: false,
            type: 'string'
        }
    };

    // Static category types
    static TYPES = {
        INCOME: 'income',
        EXPENSE: 'expense'
    };

    // Default colors for categories
    static DEFAULT_COLORS = {
        income: [
            '#10b981', '#059669', '#047857', '#065f46', '#064e3b'
        ],
        expense: [
            '#ef4444', '#dc2626', '#b91c1c', '#991b1b', '#7f1d1d',
            '#f59e0b', '#d97706', '#b45309', '#92400e', '#78350f',
            '#8b5cf6', '#7c3aed', '#6d28d9', '#5b21b6', '#4c1d95',
            '#06b6d4', '#0891b2', '#0e7490', '#155e75', '#164e63'
        ]
    };

    // Default icons for categories
    static DEFAULT_ICONS = {
        income: [
            'fas fa-money-bill-wave', 'fas fa-coins', 'fas fa-piggy-bank',
            'fas fa-chart-line', 'fas fa-hand-holding-usd', 'fas fa-briefcase',
            'fas fa-gift', 'fas fa-trophy', 'fas fa-star'
        ],
        expense: [
            'fas fa-shopping-cart', 'fas fa-utensils', 'fas fa-car',
            'fas fa-home', 'fas fa-bolt', 'fas fa-wifi', 'fas fa-phone',
            'fas fa-medkit', 'fas fa-gamepad', 'fas fa-plane',
            'fas fa-train', 'fas fa-bus', 'fas fa-gas-pump',
            'fas fa-tools', 'fas fa-book', 'fas fa-graduation-cap'
        ]
    };

    constructor(data = {}) {
        this.#id = data.id || this.generateId();
        this.#name = data.name || '';
        this.#type = data.type || Category.TYPES.EXPENSE;
        this.#description = data.description || '';
        this.#color = data.color || this.getDefaultColor();
        this.#icon = data.icon || this.getDefaultIcon();
        this.#parentId = data.parentId || null;
        this.#isActive = data.isActive !== undefined ? data.isActive : true;
        this.#createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
        this.#updatedAt = data.updatedAt ? new Date(data.updatedAt) : new Date();
        this.#isValid = false;

        // Validate the category
        this.validate();
    }

    /**
     * Generate unique ID for category
     * @returns {string} Unique ID
     */
    generateId() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 8);
        return `cat_${timestamp}_${random}`;
    }

    /**
     * Get default color for category type
     * @returns {string} Default color
     */
    getDefaultColor() {
        const colors = Category.DEFAULT_COLORS[this.#type] || Category.DEFAULT_COLORS.expense;
        return colors[Math.floor(Math.random() * colors.length)];
    }

    /**
     * Get default icon for category type
     * @returns {string} Default icon
     */
    getDefaultIcon() {
        const icons = Category.DEFAULT_ICONS[this.#type] || Category.DEFAULT_ICONS.expense;
        return icons[Math.floor(Math.random() * icons.length)];
    }

    /**
     * Validate category data
     * @returns {Object} Validation result
     */
    validate() {
        const errors = [];
        const rules = Category.VALIDATION_RULES;

        // Validate name
        if (rules.name.required && !this.#name.trim()) {
            errors.push('Category name is required');
        } else if (this.#name.length < rules.name.minLength) {
            errors.push(`Category name must be at least ${rules.name.minLength} characters`);
        } else if (this.#name.length > rules.name.maxLength) {
            errors.push(`Category name must be at most ${rules.name.maxLength} characters`);
        } else if (!rules.name.pattern.test(this.#name)) {
            errors.push('Category name contains invalid characters');
        }

        // Validate type
        if (rules.type.required && !rules.type.enum.includes(this.#type)) {
            errors.push(`Type must be one of: ${rules.type.enum.join(', ')}`);
        }

        // Validate description
        if (this.#description && this.#description.length > rules.description.maxLength) {
            errors.push(`Description must be at most ${rules.description.maxLength} characters`);
        }

        // Validate color
        if (this.#color && !rules.color.pattern.test(this.#color)) {
            errors.push('Color must be a valid hex color (e.g., #FF0000)');
        }

        // Validate icon
        if (this.#icon && !rules.icon.pattern.test(this.#icon)) {
            errors.push('Icon must be a valid icon class name');
        }

        // Validate parent ID
        if (this.#parentId && typeof this.#parentId !== 'string') {
            errors.push('Parent ID must be a string');
        }

        this.#isValid = errors.length === 0;
        
        return {
            isValid: this.#isValid,
            errors
        };
    }

    /**
     * Get category as plain object
     * @returns {Object} Category data
     */
    toObject() {
        return {
            id: this.#id,
            name: this.#name,
            type: this.#type,
            description: this.#description,
            color: this.#color,
            icon: this.#icon,
            parentId: this.#parentId,
            isActive: this.#isActive,
            createdAt: new Date(this.#createdAt),
            updatedAt: new Date(this.#updatedAt)
        };
    }

    /**
     * Get category as JSON string
     * @returns {string} JSON string
     */
    toJSON() {
        return JSON.stringify(this.toObject());
    }

    /**
     * Create category from JSON
     * @param {string} json - JSON string
     * @returns {Category} Category instance
     */
    static fromJSON(json) {
        try {
            const data = JSON.parse(json);
            return new Category(data);
        } catch (error) {
            throw new Error(`Invalid JSON format: ${error.message}`);
        }
    }

    /**
     * Create category from object
     * @param {Object} data - Category data
     * @returns {Category} Category instance
     */
    static fromObject(data) {
        return new Category(data);
    }

    /**
     * Update category with new data
     * @param {Object} updates - Update data
     * @returns {Category} Updated category instance
     */
    update(updates) {
        const currentData = this.toObject();
        const updatedData = { ...currentData, ...updates, updatedAt: new Date() };
        
        return new Category(updatedData);
    }

    /**
     * Clone category
     * @returns {Category} Cloned category
     */
    clone() {
        return new Category(this.toObject());
    }

    /**
     * Check if category is income type
     * @returns {boolean} True if income
     */
    isIncome() {
        return this.#type === Category.TYPES.INCOME;
    }

    /**
     * Check if category is expense type
     * @returns {boolean} True if expense
     */
    isExpense() {
        return this.#type === Category.TYPES.EXPENSE;
    }

    /**
     * Check if category is active
     * @returns {boolean} True if active
     */
    isActive() {
        return this.#isActive;
    }

    /**
     * Check if category has parent
     * @returns {boolean} True if has parent
     */
    hasParent() {
        return this.#parentId !== null;
    }

    /**
     * Get category display name
     * @returns {string} Display name
     */
    getDisplayName() {
        return this.#name;
    }

    /**
     * Get category display color
     * @returns {string} Display color
     */
    getDisplayColor() {
        return this.#color;
    }

    /**
     * Get category display icon
     * @returns {string} Display icon
     */
    getDisplayIcon() {
        return this.#icon;
    }

    /**
     * Get category summary
     * @returns {Object} Category summary
     */
    getSummary() {
        return {
            id: this.#id,
            name: this.#name,
            type: this.#type,
            description: this.#description,
            color: this.#color,
            icon: this.#icon,
            parentId: this.#parentId,
            isActive: this.#isActive,
            displayName: this.getDisplayName(),
            displayColor: this.getDisplayColor(),
            displayIcon: this.getDisplayIcon(),
            isValid: this.#isValid
        };
    }

    /**
     * Get category HTML representation
     * @returns {string} HTML string
     */
    toHTML() {
        return `
            <div class="category-item" data-category-id="${this.#id}">
                <div class="category-icon" style="color: ${this.#color}">
                    <i class="${this.#icon}"></i>
                </div>
                <div class="category-info">
                    <div class="category-name">${this.escapeHtml(this.#name)}</div>
                    ${this.#description ? `<div class="category-description">${this.escapeHtml(this.#description)}</div>` : ''}
                </div>
                <div class="category-actions">
                    <button class="btn btn-sm btn-secondary edit-category" data-id="${this.#id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger delete-category" data-id="${this.#id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Get category badge HTML
     * @returns {string} Badge HTML
     */
    toBadgeHTML() {
        return `
            <span class="category-badge" style="background-color: ${this.#color}20; color: ${this.#color}; border-color: ${this.#color}40;">
                <i class="${this.#icon}"></i>
                ${this.escapeHtml(this.#name)}
            </span>
        `;
    }

    /**
     * Get category option HTML for select
     * @returns {string} Option HTML
     */
    toOptionHTML() {
        return `
            <option value="${this.escapeHtml(this.#name)}" data-category-id="${this.#id}">
                ${this.escapeHtml(this.#name)}
            </option>
        `;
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
     * Compare with another category
     * @param {Category} other - Other category
     * @param {string} field - Field to compare
     * @returns {number} Comparison result (-1, 0, 1)
     */
    compareTo(other, field = 'name') {
        if (!(other instanceof Category)) {
            throw new Error('Can only compare with other Category instances');
        }

        let thisValue, otherValue;

        switch (field) {
            case 'name':
                thisValue = this.#name.toLowerCase();
                otherValue = other.#name.toLowerCase();
                break;
            case 'type':
                thisValue = this.#type;
                otherValue = other.#type;
                break;
            case 'createdAt':
                thisValue = this.#createdAt.getTime();
                otherValue = other.#createdAt.getTime();
                break;
            default:
                throw new Error(`Invalid comparison field: ${field}`);
        }

        if (thisValue < otherValue) return -1;
        if (thisValue > otherValue) return 1;
        return 0;
    }

    // Getters for private fields
    get id() { return this.#id; }
    get name() { return this.#name; }
    get type() { return this.#type; }
    get description() { return this.#description; }
    get color() { return this.#color; }
    get icon() { return this.#icon; }
    get parentId() { return this.#parentId; }
    get isActive() { return this.#isActive; }
    get createdAt() { return new Date(this.#createdAt); }
    get updatedAt() { return new Date(this.#updatedAt); }
    get isValid() { return this.#isValid; }

    // Setters with validation
    set name(value) {
        this.#name = value;
        this.validate();
    }

    set type(value) {
        if (Category.VALIDATION_RULES.type.enum.includes(value)) {
            this.#type = value;
            this.validate();
        } else {
            throw new Error(`Invalid category type: ${value}`);
        }
    }

    set description(value) {
        this.#description = value;
        this.validate();
    }

    set color(value) {
        this.#color = value;
        this.validate();
    }

    set icon(value) {
        this.#icon = value;
        this.validate();
    }

    set parentId(value) {
        this.#parentId = value;
        this.validate();
    }

    set isActive(value) {
        this.#isActive = Boolean(value);
    }

    /**
     * Static utility methods
     */
    
    /**
     * Create income category
     * @param {Object} data - Category data
     * @returns {Category} Income category
     */
    static createIncome(data) {
        return new Category({ ...data, type: Category.TYPES.INCOME });
    }

    /**
     * Create expense category
     * @param {Object} data - Category data
     * @returns {Category} Expense category
     */
    static createExpense(data) {
        return new Category({ ...data, type: Category.TYPES.EXPENSE });
    }

    /**
     * Sort categories by field
     * @param {Array} categories - Array of categories
     * @param {string} field - Field to sort by
     * @param {string} direction - Sort direction (asc, desc)
     * @returns {Array} Sorted categories
     */
    static sort(categories, field = 'name', direction = 'asc') {
        return [...categories].sort((a, b) => {
            const result = a.compareTo(b, field);
            return direction === 'desc' ? -result : result;
        });
    }

    /**
     * Filter categories by type
     * @param {Array} categories - Array of categories
     * @param {string} type - Category type
     * @returns {Array} Filtered categories
     */
    static filterByType(categories, type) {
        return categories.filter(category => category.type === type);
    }

    /**
     * Filter active categories
     * @param {Array} categories - Array of categories
     * @returns {Array} Active categories
     */
    static filterActive(categories) {
        return categories.filter(category => category.isActive);
    }

    /**
     * Group categories by type
     * @param {Array} categories - Array of categories
     * @returns {Object} Grouped categories
     */
    static groupByType(categories) {
        return categories.reduce((groups, category) => {
            const type = category.type;
            if (!groups[type]) {
                groups[type] = [];
            }
            groups[type].push(category);
            return groups;
        }, {});
    }

    /**
     * Find category by name
     * @param {Array} categories - Array of categories
     * @param {string} name - Category name
     * @returns {Category|null} Found category or null
     */
    static findByName(categories, name) {
        return categories.find(category => 
            category.name.toLowerCase() === name.toLowerCase()
        ) || null;
    }

    /**
     * Find category by ID
     * @param {Array} categories - Array of categories
     * @param {string} id - Category ID
     * @returns {Category|null} Found category or null
     */
    static findById(categories, id) {
        return categories.find(category => category.id === id) || null;
    }

    /**
     * Get default categories for income
     * @returns {Array} Default income categories
     */
    static getDefaultIncomeCategories() {
        return [
            { name: 'Salary', description: 'Regular salary income', icon: 'fas fa-briefcase' },
            { name: 'Freelance', description: 'Freelance work income', icon: 'fas fa-laptop' },
            { name: 'Investment', description: 'Investment returns', icon: 'fas fa-chart-line' },
            { name: 'Business', description: 'Business income', icon: 'fas fa-store' },
            { name: 'Gift', description: 'Gifts and bonuses', icon: 'fas fa-gift' },
            { name: 'Other Income', description: 'Other income sources', icon: 'fas fa-plus-circle' }
        ].map(data => Category.createIncome(data));
    }

    /**
     * Get default categories for expenses
     * @returns {Array} Default expense categories
     */
    static getDefaultExpenseCategories() {
        return [
            { name: 'Food & Dining', description: 'Restaurants, groceries, food delivery', icon: 'fas fa-utensils' },
            { name: 'Transportation', description: 'Gas, public transport, rideshare', icon: 'fas fa-car' },
            { name: 'Housing', description: 'Rent, mortgage, utilities', icon: 'fas fa-home' },
            { name: 'Entertainment', description: 'Movies, games, subscriptions', icon: 'fas fa-gamepad' },
            { name: 'Shopping', description: 'Clothing, electronics, general shopping', icon: 'fas fa-shopping-cart' },
            { name: 'Healthcare', description: 'Medical expenses, insurance', icon: 'fas fa-medkit' },
            { name: 'Education', description: 'Books, courses, tuition', icon: 'fas fa-graduation-cap' },
            { name: 'Travel', description: 'Vacation, business travel', icon: 'fas fa-plane' },
            { name: 'Utilities', description: 'Electricity, water, internet', icon: 'fas fa-bolt' },
            { name: 'Other Expenses', description: 'Miscellaneous expenses', icon: 'fas fa-minus-circle' }
        ].map(data => Category.createExpense(data));
    }

    /**
     * Get all default categories
     * @returns {Array} All default categories
     */
    static getDefaultCategories() {
        return [
            ...Category.getDefaultIncomeCategories(),
            ...Category.getDefaultExpenseCategories()
        ];
    }

    /**
     * Validate category name uniqueness
     * @param {Array} categories - Array of existing categories
     * @param {string} name - Category name to validate
     * @param {string} excludeId - ID to exclude from validation
     * @returns {boolean} True if name is unique
     */
    static isNameUnique(categories, name, excludeId = null) {
        return !categories.some(category => 
            category.name.toLowerCase() === name.toLowerCase() && 
            category.id !== excludeId
        );
    }

    /**
     * Get category statistics
     * @param {Array} categories - Array of categories
     * @returns {Object} Category statistics
     */
    static getStatistics(categories) {
        const stats = {
            total: categories.length,
            income: categories.filter(c => c.type === Category.TYPES.INCOME).length,
            expense: categories.filter(c => c.type === Category.TYPES.EXPENSE).length,
            active: categories.filter(c => c.isActive).length,
            inactive: categories.filter(c => !c.isActive).length
        };

        return stats;
    }
}

export { Category };
