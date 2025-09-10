/**
 * Personal Budget Tracker - Main Application Entry Point
 * 
 * This is a sophisticated single-page application demonstrating advanced JavaScript skills
 * including ES6+ features, class-based architecture, module system, and modern web practices.
 * 
 * @author Advanced JavaScript Developer
 * @version 1.0.0
 */

import { DataManager } from './modules/dataManager.js';
import { UIController } from './modules/uiController.js';
import { ChartManager } from './modules/chartManager.js';
import { BudgetCalculator } from './modules/budgetCalculator.js';
import { Utils } from './modules/utils.js';
import { Transaction } from './components/transaction.js';
import { Category } from './components/category.js';
import { Dashboard } from './components/dashboard.js';
import { sampleData } from '../data/sample-data.js';

/**
 * Main Application Class
 * 
 * Orchestrates the entire application using the Observer pattern
 * and manages the lifecycle of all components.
 */
class BudgetTrackerApp {
    constructor() {
        this.dataManager = null;
        this.uiController = null;
        this.chartManager = null;
        this.budgetCalculator = null;
        this.utils = null;
        
        // Application state
        this.currentView = 'dashboard';
        this.isInitialized = false;
        
        // Event handlers bound to this context
        this.handleViewChange = this.handleViewChange.bind(this);
        this.handleDataChange = this.handleDataChange.bind(this);
        this.handleThemeToggle = this.handleThemeToggle.bind(this);
        
        // Initialize the application
        this.init();
    }

    /**
     * Initialize the application with proper error handling
     * and graceful degradation for older browsers.
     */
    async init() {
        try {
            // Check for required browser features
            if (!this.checkBrowserSupport()) {
                this.showBrowserSupportError();
                return;
            }

            // Initialize core modules
            await this.initializeModules();
            
            // Set up event listeners
            this.setupEventListeners();
            
            // Load initial data
            await this.loadInitialData();
            
            // Render initial view
            await this.renderCurrentView();
            
            // Mark as initialized
            this.isInitialized = true;
            
            // Show welcome message
            this.showWelcomeMessage();
            
            console.log('Budget Tracker initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.showInitializationError(error);
        }
    }

    /**
     * Check if the browser supports required features
     * @returns {boolean} True if browser supports required features
     */
    checkBrowserSupport() {
        const requiredFeatures = [
            'localStorage' in window,
            'Promise' in window,
            'Map' in window,
            'Set' in window,
            'Symbol' in window,
            'fetch' in window,
            'classList' in document.createElement('div'),
            'addEventListener' in window
        ];

        return requiredFeatures.every(feature => feature);
    }

    /**
     * Show browser support error message
     */
    showBrowserSupportError() {
        const errorMessage = `
            <div style="text-align: center; padding: 2rem; font-family: Arial, sans-serif;">
                <h2>Browser Not Supported</h2>
                <p>This application requires a modern browser with support for:</p>
                <ul style="text-align: left; display: inline-block;">
                    <li>ES6+ JavaScript features</li>
                    <li>Local Storage</li>
                    <li>CSS Grid and Flexbox</li>
                </ul>
                <p>Please update your browser or use a modern alternative.</p>
            </div>
        `;
        
        document.body.innerHTML = errorMessage;
    }

    /**
     * Initialize all core modules with dependency injection
     */
    async initializeModules() {
        // Initialize utility functions first
        this.utils = new Utils();
        
        // Initialize data manager
        this.dataManager = new DataManager();
        await this.dataManager.initialize();
        
        // Initialize budget calculator
        this.budgetCalculator = new BudgetCalculator(this.dataManager);
        
        // Initialize UI controller
        this.uiController = new UIController(this.dataManager, this.budgetCalculator);
        
        // Initialize chart manager
        this.chartManager = new ChartManager(this.dataManager, this.budgetCalculator);
        
        // Set up data change observers
        this.dataManager.addObserver(this.handleDataChange);
    }

    /**
     * Set up all event listeners using event delegation
     * for better performance and memory management
     */
    setupEventListeners() {
        const app = document.querySelector('.app-container');
        
        // Navigation events
        app.addEventListener('click', (event) => {
            const navItem = event.target.closest('.nav-item');
            if (navItem) {
                const view = navItem.dataset.view;
                if (view && view !== this.currentView) {
                    this.handleViewChange(view);
                }
            }
        });

        // Theme toggle
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', this.handleThemeToggle);
        }

        // Add transaction button
        const addTransactionBtn = document.getElementById('add-transaction-btn');
        if (addTransactionBtn) {
            // Remove any existing listeners to prevent duplicates
            addTransactionBtn.removeEventListener('click', this.openTransactionModal);
            addTransactionBtn.addEventListener('click', (event) => {
                event.preventDefault();
                event.stopPropagation();
                console.log('Add transaction button clicked');
                this.openTransactionModal();
            });
        }

        // Add budget button
        const addBudgetBtn = document.getElementById('add-budget-btn');
        if (addBudgetBtn) {
            addBudgetBtn.addEventListener('click', (event) => {
                event.preventDefault();
                console.log('Add budget button clicked');
                this.openBudgetModal();
            });
        }

        // Add goal button
        const addGoalBtn = document.getElementById('add-goal-btn');
        if (addGoalBtn) {
            addGoalBtn.addEventListener('click', (event) => {
                event.preventDefault();
                console.log('Add goal button clicked');
                this.openGoalModal();
            });
        }

        // Modal events
        this.setupModalEventListeners();
        
        // Form events
        this.setupFormEventListeners();
        
        // Search and filter events
        this.setupSearchAndFilterEvents();
        
        // Keyboard shortcuts
        this.setupKeyboardShortcuts();
    }

    /**
     * Set up modal-related event listeners
     */
    setupModalEventListeners() {
        const modalOverlay = document.getElementById('modal-overlay');
        
        // Close modal on overlay click
        modalOverlay.addEventListener('click', (event) => {
            if (event.target === modalOverlay) {
                this.closeAllModals();
            }
        });

        // Close modal on escape key
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                this.closeAllModals();
            }
        });

        // Modal close buttons
        const closeButtons = document.querySelectorAll('.modal-close');
        closeButtons.forEach(button => {
            button.addEventListener('click', () => {
                this.closeAllModals();
            });
        });
    }

    /**
     * Set up form-related event listeners
     */
    setupFormEventListeners() {
        // Transaction form
        const transactionForm = document.getElementById('transaction-form');
        if (transactionForm) {
            transactionForm.addEventListener('submit', (event) => {
                event.preventDefault();
                this.handleTransactionSubmit(event);
            });
        }

        // Budget form
        const budgetForm = document.getElementById('budget-form');
        if (budgetForm) {
            budgetForm.addEventListener('submit', (event) => {
                event.preventDefault();
                this.handleBudgetSubmit(event);
            });
        }

        // Goal form
        const goalForm = document.getElementById('goal-form');
        if (goalForm) {
            goalForm.addEventListener('submit', (event) => {
                event.preventDefault();
                this.handleGoalSubmit(event);
            });
        }

        // Transaction type change
        const transactionType = document.getElementById('transaction-type');
        if (transactionType) {
            transactionType.addEventListener('change', (event) => {
                this.handleTransactionTypeChange(event.target.value);
            });
        }
    }

    /**
     * Set up search and filter event listeners
     */
    setupSearchAndFilterEvents() {
        // Search input with debouncing
        const searchInput = document.getElementById('transaction-search');
        if (searchInput) {
            let searchTimeout;
            searchInput.addEventListener('input', (event) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.handleSearch(event.target.value);
                }, 300);
            });
        }

        // Filter controls
        const filterControls = [
            'category-filter',
            'type-filter',
            'date-from',
            'date-to'
        ];

        filterControls.forEach(controlId => {
            const control = document.getElementById(controlId);
            if (control) {
                control.addEventListener('change', () => {
                    this.handleFilterChange();
                });
            }
        });
    }

    /**
     * Set up keyboard shortcuts for power users
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (event) => {
            // Only trigger shortcuts when not in input fields
            if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
                return;
            }

            const { key, ctrlKey, metaKey } = event;
            const isModifierPressed = ctrlKey || metaKey;

            switch (key) {
                case 'n':
                    if (isModifierPressed) {
                        event.preventDefault();
                        this.openTransactionModal();
                    }
                    break;
                case '1':
                    if (isModifierPressed) {
                        event.preventDefault();
                        this.handleViewChange('dashboard');
                    }
                    break;
                case '2':
                    if (isModifierPressed) {
                        event.preventDefault();
                        this.handleViewChange('transactions');
                    }
                    break;
                case '3':
                    if (isModifierPressed) {
                        event.preventDefault();
                        this.handleViewChange('budgets');
                    }
                    break;
                case '4':
                    if (isModifierPressed) {
                        event.preventDefault();
                        this.handleViewChange('analytics');
                    }
                    break;
            }
        });
    }

    /**
     * Load initial data with sample data if needed
     */
    async loadInitialData() {
        const hasData = await this.dataManager.hasData();
        
        if (!hasData) {
            console.log('No existing data found, loading sample data...');
            await this.dataManager.loadSampleData(sampleData);
        }
        
        // Load categories
        await this.dataManager.loadCategories();
    }

    /**
     * Handle view changes with smooth transitions
     * @param {string} viewName - The name of the view to switch to
     */
    async handleViewChange(viewName) {
        if (viewName === this.currentView) return;

        try {
            // Update navigation
            this.updateNavigation(viewName);
            
            // Hide current view
            this.hideCurrentView();
            
            // Update current view
            this.currentView = viewName;
            
            // Show new view
            await this.renderCurrentView();
            
        } catch (error) {
            console.error('Error changing view:', error);
            this.showError('Failed to change view. Please try again.');
        }
    }

    /**
     * Update navigation active state
     * @param {string} viewName - The active view name
     */
    updateNavigation(viewName) {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.toggle('active', item.dataset.view === viewName);
        });
    }

    /**
     * Hide the current view
     */
    hideCurrentView() {
        const currentViewElement = document.getElementById(`${this.currentView}-view`);
        if (currentViewElement) {
            currentViewElement.classList.add('hidden');
        }
    }

    /**
     * Render the current view based on the current view state
     */
    async renderCurrentView() {
        const viewElement = document.getElementById(`${this.currentView}-view`);
        if (!viewElement) {
            console.error(`View element not found: ${this.currentView}-view`);
            return;
        }

        // Show the view
        viewElement.classList.remove('hidden');

        // Render view-specific content
        switch (this.currentView) {
            case 'dashboard':
                await this.renderDashboard();
                break;
            case 'transactions':
                await this.renderTransactions();
                break;
            case 'budgets':
                await this.renderBudgets();
                break;
            case 'analytics':
                await this.renderAnalytics();
                break;
            case 'goals':
                await this.renderGoals();
                break;
            case 'settings':
                await this.renderSettings();
                break;
        }
    }

    /**
     * Render dashboard view
     */
    async renderDashboard() {
        try {
            await this.uiController.renderDashboard();
            await this.chartManager.renderDashboardCharts();
        } catch (error) {
            console.error('Error rendering dashboard:', error);
        }
    }

    /**
     * Render transactions view
     */
    async renderTransactions() {
        try {
            await this.uiController.renderTransactions();
        } catch (error) {
            console.error('Error rendering transactions:', error);
        }
    }

    /**
     * Render budgets view
     */
    async renderBudgets() {
        try {
            await this.uiController.renderBudgets();
        } catch (error) {
            console.error('Error rendering budgets:', error);
        }
    }

    /**
     * Render analytics view
     */
    async renderAnalytics() {
        try {
            await this.uiController.renderAnalytics();
            await this.chartManager.renderAnalyticsCharts();
        } catch (error) {
            console.error('Error rendering analytics:', error);
        }
    }

    /**
     * Render goals view
     */
    async renderGoals() {
        try {
            await this.uiController.renderGoals();
        } catch (error) {
            console.error('Error rendering goals:', error);
        }
    }

    /**
     * Render settings view
     */
    async renderSettings() {
        try {
            await this.uiController.renderSettings();
        } catch (error) {
            console.error('Error rendering settings:', error);
        }
    }

    /**
     * Handle data changes from the data manager
     * @param {Object} changeData - Information about the data change
     */
    async handleDataChange(changeData) {
        if (!this.isInitialized) return;

        try {
            // Re-render current view if it's affected by the change
            if (this.shouldRerenderView(changeData)) {
                await this.renderCurrentView();
            }

            // Update charts if they're visible
            if (this.currentView === 'dashboard' || this.currentView === 'analytics') {
                await this.chartManager.updateCharts();
            }

        } catch (error) {
            console.error('Error handling data change:', error);
        }
    }

    /**
     * Determine if the current view should be re-rendered based on data changes
     * @param {Object} changeData - Information about the data change
     * @returns {boolean} True if view should be re-rendered
     */
    shouldRerenderView(changeData) {
        const { type, entity } = changeData;
        
        // Always re-render for major changes
        if (type === 'transaction' || type === 'budget' || type === 'goal') {
            return true;
        }
        
        // Re-render specific views based on entity type
        switch (entity) {
            case 'transaction':
                return ['dashboard', 'transactions', 'analytics'].includes(this.currentView);
            case 'budget':
                return ['dashboard', 'budgets', 'analytics'].includes(this.currentView);
            case 'goal':
                return ['dashboard', 'goals'].includes(this.currentView);
            default:
                return false;
        }
    }

    /**
     * Handle theme toggle
     */
    handleThemeToggle() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('budget-tracker-theme', newTheme);
        
        // Update theme toggle button icon
        const themeIcon = document.querySelector('#theme-toggle i');
        if (themeIcon) {
            themeIcon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }

    /**
     * Handle transaction form submission
     * @param {Event} event - The form submission event
     */
    async handleTransactionSubmit(event) {
        try {
            const formData = new FormData(event.target);
            const transactionData = Object.fromEntries(formData.entries());
            
            // Validate and process transaction data
            const processedData = await this.processTransactionData(transactionData);
            
            // Save transaction
            await this.dataManager.addTransaction(processedData);
            
            // Close modal and show success message
            this.closeAllModals();
            this.showSuccess('Transaction added successfully!');
            
        } catch (error) {
            console.error('Error submitting transaction:', error);
            this.showError('Failed to add transaction. Please try again.');
        }
    }

    /**
     * Process transaction data before saving
     * @param {Object} data - Raw transaction data
     * @returns {Object} Processed transaction data
     */
    async processTransactionData(data) {
        return {
            id: this.utils.generateId(),
            description: data['transaction-description'],
            amount: parseFloat(data['transaction-amount']),
            type: data['transaction-type'],
            category: data['transaction-category'],
            date: new Date(data['transaction-date']),
            notes: data['transaction-notes'] || '',
            createdAt: new Date(),
            updatedAt: new Date()
        };
    }

    /**
     * Handle budget form submission
     * @param {Event} event - The form submission event
     */
    async handleBudgetSubmit(event) {
        try {
            const formData = new FormData(event.target);
            const budgetData = Object.fromEntries(formData.entries());
            
            const processedData = {
                id: this.utils.generateId(),
                category: budgetData['budget-category'],
                amount: parseFloat(budgetData['budget-amount']),
                period: budgetData['budget-period'],
                createdAt: new Date(),
                updatedAt: new Date()
            };
            
            await this.dataManager.addBudget(processedData);
            
            this.closeAllModals();
            this.showSuccess('Budget added successfully!');
            
        } catch (error) {
            console.error('Error submitting budget:', error);
            this.showError('Failed to add budget. Please try again.');
        }
    }

    /**
     * Handle goal form submission
     * @param {Event} event - The form submission event
     */
    async handleGoalSubmit(event) {
        try {
            const formData = new FormData(event.target);
            const goalData = Object.fromEntries(formData.entries());
            
            const processedData = {
                id: this.utils.generateId(),
                title: goalData['goal-title'],
                targetAmount: parseFloat(goalData['goal-target']),
                currentAmount: parseFloat(goalData['goal-current']),
                deadline: new Date(goalData['goal-deadline']),
                priority: goalData['goal-priority'],
                description: goalData['goal-description'] || '',
                createdAt: new Date(),
                updatedAt: new Date()
            };
            
            await this.dataManager.addGoal(processedData);
            
            this.closeAllModals();
            this.showSuccess('Goal added successfully!');
            
        } catch (error) {
            console.error('Error submitting goal:', error);
            this.showError('Failed to add goal. Please try again.');
        }
    }

    /**
     * Handle transaction type change
     * @param {string} type - The transaction type
     */
    handleTransactionTypeChange(type) {
        const categorySelect = document.getElementById('transaction-category');
        if (categorySelect) {
            this.uiController.updateCategoryOptions(categorySelect, type);
        }
    }

    /**
     * Handle search input
     * @param {string} query - The search query
     */
    handleSearch(query) {
        this.uiController.filterTransactions(query);
    }

    /**
     * Handle filter changes
     */
    handleFilterChange() {
        this.uiController.applyFilters();
    }

    /**
     * Open transaction modal
     */
    openTransactionModal() {
        const modal = document.getElementById('transaction-modal');
        const overlay = document.getElementById('modal-overlay');
        
        if (modal && overlay) {
            // Reset form
            const form = document.getElementById('transaction-form');
            if (form) form.reset();
            
            // Set default date to today
            const dateInput = document.getElementById('transaction-date');
            if (dateInput) {
                dateInput.value = new Date().toISOString().split('T')[0];
            }
            
            // Show modal
            overlay.classList.add('active');
            modal.classList.add('active');
            
            // Focus first input
            const firstInput = modal.querySelector('input');
            if (firstInput) firstInput.focus();
        }
    }

    /**
     * Open budget modal
     */
    openBudgetModal() {
        const modal = document.getElementById('budget-modal');
        const overlay = document.getElementById('modal-overlay');
        
        if (modal && overlay) {
            // Reset form
            const form = document.getElementById('budget-form');
            if (form) form.reset();
            
            // Show modal
            overlay.classList.add('active');
            modal.classList.add('active');
            
            // Focus first input
            const firstInput = modal.querySelector('input');
            if (firstInput) firstInput.focus();
        }
    }

    /**
     * Open goal modal
     */
    openGoalModal() {
        const modal = document.getElementById('goal-modal');
        const overlay = document.getElementById('modal-overlay');
        
        if (modal && overlay) {
            // Reset form
            const form = document.getElementById('goal-form');
            if (form) form.reset();
            
            // Set default deadline to 1 year from now
            const deadlineInput = document.getElementById('goal-deadline');
            if (deadlineInput) {
                const nextYear = new Date();
                nextYear.setFullYear(nextYear.getFullYear() + 1);
                deadlineInput.value = nextYear.toISOString().split('T')[0];
            }
            
            // Show modal
            overlay.classList.add('active');
            modal.classList.add('active');
            
            // Focus first input
            const firstInput = modal.querySelector('input');
            if (firstInput) firstInput.focus();
        }
    }

    /**
     * Close all modals
     */
    closeAllModals() {
        const overlay = document.getElementById('modal-overlay');
        if (overlay) {
            overlay.classList.remove('active');
        }
    }

    /**
     * Show success message
     * @param {string} message - The success message
     */
    showSuccess(message) {
        this.showToast('success', 'Success', message);
    }

    /**
     * Show error message
     * @param {string} message - The error message
     */
    showError(message) {
        this.showToast('error', 'Error', message);
    }

    /**
     * Show warning message
     * @param {string} message - The warning message
     */
    showWarning(message) {
        this.showToast('warning', 'Warning', message);
    }

    /**
     * Show info message
     * @param {string} message - The info message
     */
    showInfo(message) {
        this.showToast('info', 'Info', message);
    }

    /**
     * Show toast notification
     * @param {string} type - The toast type (success, error, warning, info)
     * @param {string} title - The toast title
     * @param {string} message - The toast message
     */
    showToast(type, title, message) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const iconMap = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };

        toast.innerHTML = `
            <i class="toast-icon ${iconMap[type]}"></i>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Add close functionality
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            this.removeToast(toast);
        });

        container.appendChild(toast);

        // Show toast with animation
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        // Auto-remove after 5 seconds
        setTimeout(() => {
            this.removeToast(toast);
        }, 5000);
    }

    /**
     * Remove toast notification
     * @param {HTMLElement} toast - The toast element to remove
     */
    removeToast(toast) {
        if (toast && toast.parentNode) {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }
    }

    /**
     * Show welcome message for new users
     */
    showWelcomeMessage() {
        const hasSeenWelcome = localStorage.getItem('budget-tracker-welcome');
        if (!hasSeenWelcome) {
            this.showInfo('Welcome to Budget Tracker! Use Ctrl+N to quickly add transactions.');
            localStorage.setItem('budget-tracker-welcome', 'true');
        }
    }

    /**
     * Show initialization error
     * @param {Error} error - The initialization error
     */
    showInitializationError(error) {
        const errorMessage = `
            <div style="text-align: center; padding: 2rem; font-family: Arial, sans-serif;">
                <h2>Initialization Error</h2>
                <p>Failed to initialize the application:</p>
                <p style="color: red;">${error.message}</p>
                <p>Please refresh the page and try again.</p>
                <button onclick="location.reload()" style="padding: 0.5rem 1rem; margin-top: 1rem;">
                    Refresh Page
                </button>
            </div>
        `;
        
        document.body.innerHTML = errorMessage;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    try {
        console.log('DOM loaded, initializing Budget Tracker...');
        
        // Check if Chart.js is loaded
        if (typeof Chart === 'undefined') {
            console.error('Chart.js is not loaded. Please check your internet connection.');
            document.body.innerHTML = `
                <div style="text-align: center; padding: 2rem; font-family: Arial, sans-serif;">
                    <h2>Chart.js Not Loaded</h2>
                    <p>Please check your internet connection and refresh the page.</p>
                    <button onclick="location.reload()" style="padding: 0.5rem 1rem; margin-top: 1rem;">
                        Refresh Page
                    </button>
                </div>
            `;
            return;
        }
        
        // Load saved theme
        const savedTheme = localStorage.getItem('budget-tracker-theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        // Update theme toggle button icon
        const themeIcon = document.querySelector('#theme-toggle i');
        if (themeIcon) {
            themeIcon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
        
        // Initialize the application
        console.log('Creating BudgetTrackerApp instance...');
        window.budgetTracker = new BudgetTrackerApp();
        console.log('Budget Tracker initialized successfully!');
        
    } catch (error) {
        console.error('Error initializing application:', error);
        document.body.innerHTML = `
            <div style="text-align: center; padding: 2rem; font-family: Arial, sans-serif;">
                <h2>Initialization Error</h2>
                <p>Failed to initialize the application:</p>
                <p style="color: red;">${error.message}</p>
                <p>Please check the browser console for more details.</p>
                <button onclick="location.reload()" style="padding: 0.5rem 1rem; margin-top: 1rem;">
                    Refresh Page
                </button>
            </div>
        `;
    }
});

// Export for potential external use
export { BudgetTrackerApp };
