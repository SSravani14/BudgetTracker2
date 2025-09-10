/**
 * Chart Manager Module
 * 
 * Handles all chart rendering and data visualization using Chart.js.
 * Demonstrates advanced JavaScript concepts including:
 * - Chart.js integration with custom configurations
 * - Dynamic data processing and transformation
 * - Responsive chart design
 * - Chart animation and interaction handling
 * - Memory management for chart instances
 */

class ChartManager {
    constructor(dataManager, budgetCalculator) {
        this.dataManager = dataManager;
        this.budgetCalculator = budgetCalculator;
        
        // Chart instances storage
        this.charts = new Map();
        
        // Chart configurations
        this.chartConfigs = this.createChartConfigurations();
        
        // Color palettes
        this.colorPalettes = {
            primary: [
                '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
                '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
            ],
            pastel: [
                '#bfdbfe', '#fecaca', '#a7f3d0', '#fed7aa', '#ddd6fe',
                '#a5f3fc', '#d9f99d', '#fed7aa', '#fce7f3', '#c7d2fe'
            ],
            dark: [
                '#1e40af', '#dc2626', '#059669', '#d97706', '#7c3aed',
                '#0891b2', '#65a30d', '#ea580c', '#db2777', '#4f46e5'
            ]
        };
        
        // Chart update throttling
        this.updateThrottle = new Map();
    }

    /**
     * Create chart configurations with responsive design
     * @returns {Object} Chart configurations
     */
    createChartConfigurations() {
        return {
            expenseBreakdown: {
                type: 'doughnut',
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                usePointStyle: true,
                                padding: 20,
                                font: {
                                    size: 12
                                }
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: (context) => {
                                    const label = context.label || '';
                                    const value = this.formatCurrency(context.parsed);
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = ((context.parsed / total) * 100).toFixed(1);
                                    return `${label}: ${value} (${percentage}%)`;
                                }
                            }
                        }
                    },
                    animation: {
                        animateRotate: true,
                        animateScale: true,
                        duration: 1000
                    },
                    interaction: {
                        intersect: false,
                        mode: 'index'
                    }
                }
            },
            spendingTrends: {
                type: 'line',
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            type: 'time',
                            time: {
                                unit: 'day',
                                displayFormats: {
                                    day: 'MMM dd'
                                }
                            },
                            grid: {
                                display: false
                            },
                            ticks: {
                                maxTicksLimit: 7
                            }
                        },
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: (value) => this.formatCurrency(value)
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)'
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: {
                                usePointStyle: true,
                                padding: 20
                            }
                        },
                        tooltip: {
                            mode: 'index',
                            intersect: false,
                            callbacks: {
                                label: (context) => {
                                    const label = context.dataset.label || '';
                                    const value = this.formatCurrency(context.parsed.y);
                                    return `${label}: ${value}`;
                                }
                            }
                        }
                    },
                    animation: {
                        duration: 1000,
                        easing: 'easeInOutQuart'
                    },
                    interaction: {
                        intersect: false,
                        mode: 'index'
                    }
                }
            },
            incomeExpenseComparison: {
                type: 'bar',
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            grid: {
                                display: false
                            }
                        },
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: (value) => this.formatCurrency(value)
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)'
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: {
                                usePointStyle: true,
                                padding: 20
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: (context) => {
                                    const label = context.dataset.label || '';
                                    const value = this.formatCurrency(context.parsed.y);
                                    return `${label}: ${value}`;
                                }
                            }
                        }
                    },
                    animation: {
                        duration: 1000,
                        easing: 'easeInOutQuart'
                    }
                }
            },
            categoryComparison: {
                type: 'horizontalBar',
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    indexAxis: 'y',
                    scales: {
                        x: {
                            beginAtZero: true,
                            ticks: {
                                callback: (value) => this.formatCurrency(value)
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)'
                            }
                        },
                        y: {
                            grid: {
                                display: false
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: (context) => {
                                    const value = this.formatCurrency(context.parsed.x);
                                    return `${context.label}: ${value}`;
                                }
                            }
                        }
                    },
                    animation: {
                        duration: 1000,
                        easing: 'easeInOutQuart'
                    }
                }
            },
            savingsRateTrend: {
                type: 'line',
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            type: 'time',
                            time: {
                                unit: 'month',
                                displayFormats: {
                                    month: 'MMM yyyy'
                                }
                            },
                            grid: {
                                display: false
                            }
                        },
                        y: {
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                                callback: (value) => `${value}%`
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)'
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: (context) => {
                                    return `Savings Rate: ${context.parsed.y.toFixed(1)}%`;
                                }
                            }
                        }
                    },
                    animation: {
                        duration: 1000,
                        easing: 'easeInOutQuart'
                    }
                }
            }
        };
    }

    /**
     * Render all dashboard charts
     * @returns {Promise<void>}
     */
    async renderDashboardCharts() {
        try {
            await Promise.all([
                this.renderExpenseBreakdownChart(),
                this.renderSpendingTrendsChart()
            ]);
        } catch (error) {
            console.error('Error rendering dashboard charts:', error);
            throw error;
        }
    }

    /**
     * Render all analytics charts
     * @returns {Promise<void>}
     */
    async renderAnalyticsCharts() {
        try {
            await Promise.all([
                this.renderIncomeExpenseComparisonChart(),
                this.renderCategoryComparisonChart(),
                this.renderSavingsRateTrendChart()
            ]);
        } catch (error) {
            console.error('Error rendering analytics charts:', error);
            throw error;
        }
    }

    /**
     * Render expense breakdown chart (pie/doughnut)
     * @returns {Promise<void>}
     */
    async renderExpenseBreakdownChart() {
        const canvas = document.getElementById('expense-chart');
        if (!canvas) return;

        try {
            // Destroy existing chart
            this.destroyChart('expense-chart');

            // Get expense data
            const transactions = await this.dataManager.getTransactions();
            const expenseData = this.processExpenseBreakdownData(transactions);

            if (expenseData.labels.length === 0) {
                this.renderEmptyChart(canvas, 'No expense data available');
                return;
            }

            // Create chart
            const config = {
                ...this.chartConfigs.expenseBreakdown,
                data: {
                    labels: expenseData.labels,
                    datasets: [{
                        data: expenseData.values,
                        backgroundColor: this.colorPalettes.primary.slice(0, expenseData.labels.length),
                        borderColor: this.colorPalettes.dark.slice(0, expenseData.labels.length),
                        borderWidth: 2,
                        hoverOffset: 4
                    }]
                }
            };

            const chart = new Chart(canvas, config);
            this.charts.set('expense-chart', chart);

        } catch (error) {
            console.error('Error rendering expense breakdown chart:', error);
            this.renderErrorChart(canvas, 'Failed to load expense data');
        }
    }

    /**
     * Render spending trends chart (line chart)
     * @returns {Promise<void>}
     */
    async renderSpendingTrendsChart() {
        const canvas = document.getElementById('trends-chart');
        if (!canvas) return;

        try {
            this.destroyChart('trends-chart');

            const transactions = await this.dataManager.getTransactions();
            const trendData = this.processSpendingTrendsData(transactions);

            if (trendData.datasets.length === 0) {
                this.renderEmptyChart(canvas, 'No spending data available');
                return;
            }

            const config = {
                ...this.chartConfigs.spendingTrends,
                data: {
                    labels: trendData.labels,
                    datasets: trendData.datasets
                }
            };

            const chart = new Chart(canvas, config);
            this.charts.set('trends-chart', chart);

        } catch (error) {
            console.error('Error rendering spending trends chart:', error);
            this.renderErrorChart(canvas, 'Failed to load spending trends');
        }
    }

    /**
     * Render income vs expense comparison chart
     * @returns {Promise<void>}
     */
    async renderIncomeExpenseComparisonChart() {
        const canvas = document.getElementById('income-expense-chart');
        if (!canvas) return;

        try {
            this.destroyChart('income-expense-chart');

            const transactions = await this.dataManager.getTransactions();
            const comparisonData = this.processIncomeExpenseComparisonData(transactions);

            if (comparisonData.labels.length === 0) {
                this.renderEmptyChart(canvas, 'No comparison data available');
                return;
            }

            const config = {
                ...this.chartConfigs.incomeExpenseComparison,
                data: {
                    labels: comparisonData.labels,
                    datasets: [{
                        label: 'Income',
                        data: comparisonData.income,
                        backgroundColor: this.colorPalettes.primary[1],
                        borderColor: this.colorPalettes.dark[1],
                        borderWidth: 1
                    }, {
                        label: 'Expenses',
                        data: comparisonData.expenses,
                        backgroundColor: this.colorPalettes.primary[0],
                        borderColor: this.colorPalettes.dark[0],
                        borderWidth: 1
                    }]
                }
            };

            const chart = new Chart(canvas, config);
            this.charts.set('income-expense-chart', chart);

        } catch (error) {
            console.error('Error rendering income expense comparison chart:', error);
            this.renderErrorChart(canvas, 'Failed to load comparison data');
        }
    }

    /**
     * Render category comparison chart
     * @returns {Promise<void>}
     */
    async renderCategoryComparisonChart() {
        const canvas = document.getElementById('category-comparison-chart');
        if (!canvas) return;

        try {
            this.destroyChart('category-comparison-chart');

            const transactions = await this.dataManager.getTransactions();
            const categoryData = this.processCategoryComparisonData(transactions);

            if (categoryData.labels.length === 0) {
                this.renderEmptyChart(canvas, 'No category data available');
                return;
            }

            const config = {
                ...this.chartConfigs.categoryComparison,
                data: {
                    labels: categoryData.labels,
                    datasets: [{
                        data: categoryData.values,
                        backgroundColor: this.colorPalettes.primary.slice(0, categoryData.labels.length),
                        borderColor: this.colorPalettes.dark.slice(0, categoryData.labels.length),
                        borderWidth: 1
                    }]
                }
            };

            const chart = new Chart(canvas, config);
            this.charts.set('category-comparison-chart', chart);

        } catch (error) {
            console.error('Error rendering category comparison chart:', error);
            this.renderErrorChart(canvas, 'Failed to load category data');
        }
    }

    /**
     * Render savings rate trend chart
     * @returns {Promise<void>}
     */
    async renderSavingsRateTrendChart() {
        const canvas = document.getElementById('savings-rate-chart');
        if (!canvas) return;

        try {
            this.destroyChart('savings-rate-chart');

            const transactions = await this.dataManager.getTransactions();
            const savingsData = this.processSavingsRateTrendData(transactions);

            if (savingsData.labels.length === 0) {
                this.renderEmptyChart(canvas, 'No savings data available');
                return;
            }

            const config = {
                ...this.chartConfigs.savingsRateTrend,
                data: {
                    labels: savingsData.labels,
                    datasets: [{
                        label: 'Savings Rate',
                        data: savingsData.values,
                        borderColor: this.colorPalettes.primary[2],
                        backgroundColor: this.colorPalettes.pastel[2],
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: this.colorPalettes.primary[2],
                        pointBorderColor: '#ffffff',
                        pointBorderWidth: 2,
                        pointRadius: 6,
                        pointHoverRadius: 8
                    }]
                }
            };

            const chart = new Chart(canvas, config);
            this.charts.set('savings-rate-chart', chart);

        } catch (error) {
            console.error('Error rendering savings rate trend chart:', error);
            this.renderErrorChart(canvas, 'Failed to load savings data');
        }
    }

    /**
     * Process expense breakdown data for pie chart
     * @param {Array} transactions - All transactions
     * @returns {Object} Processed data
     */
    processExpenseBreakdownData(transactions) {
        const expenseTransactions = transactions.filter(t => t.type === 'expense');
        const categoryTotals = new Map();

        expenseTransactions.forEach(transaction => {
            const category = transaction.category;
            const amount = transaction.amount;
            
            if (categoryTotals.has(category)) {
                categoryTotals.set(category, categoryTotals.get(category) + amount);
            } else {
                categoryTotals.set(category, amount);
            }
        });

        // Sort by amount (descending) and take top 8 categories
        const sortedCategories = Array.from(categoryTotals.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8);

        return {
            labels: sortedCategories.map(([category]) => category),
            values: sortedCategories.map(([, amount]) => amount)
        };
    }

    /**
     * Process spending trends data for line chart
     * @param {Array} transactions - All transactions
     * @returns {Object} Processed data
     */
    processSpendingTrendsData(transactions) {
        const last30Days = new Date();
        last30Days.setDate(last30Days.getDate() - 30);

        const recentTransactions = transactions.filter(t => t.date >= last30Days);
        
        // Group by date
        const dailyData = new Map();
        const dailyIncome = new Map();
        const dailyExpenses = new Map();

        // Initialize all days in the range
        for (let i = 0; i < 30; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateKey = date.toISOString().split('T')[0];
            dailyData.set(dateKey, 0);
            dailyIncome.set(dateKey, 0);
            dailyExpenses.set(dateKey, 0);
        }

        // Aggregate transactions by date
        recentTransactions.forEach(transaction => {
            const dateKey = transaction.date.toISOString().split('T')[0];
            
            if (transaction.type === 'income') {
                dailyIncome.set(dateKey, dailyIncome.get(dateKey) + transaction.amount);
            } else {
                dailyExpenses.set(dateKey, dailyExpenses.get(dateKey) + transaction.amount);
            }
        });

        // Create datasets
        const labels = Array.from(dailyData.keys()).reverse();
        const incomeData = labels.map(date => dailyIncome.get(date));
        const expenseData = labels.map(date => dailyExpenses.get(date));

        return {
            labels: labels.map(date => new Date(date)),
            datasets: [{
                label: 'Income',
                data: incomeData,
                borderColor: this.colorPalettes.primary[1],
                backgroundColor: this.colorPalettes.pastel[1],
                borderWidth: 2,
                fill: false,
                tension: 0.4
            }, {
                label: 'Expenses',
                data: expenseData,
                borderColor: this.colorPalettes.primary[0],
                backgroundColor: this.colorPalettes.pastel[0],
                borderWidth: 2,
                fill: false,
                tension: 0.4
            }]
        };
    }

    /**
     * Process income vs expense comparison data
     * @param {Array} transactions - All transactions
     * @returns {Object} Processed data
     */
    processIncomeExpenseComparisonData(transactions) {
        const last6Months = new Date();
        last6Months.setMonth(last6Months.getMonth() - 6);

        const recentTransactions = transactions.filter(t => t.date >= last6Months);
        
        // Group by month
        const monthlyData = new Map();

        recentTransactions.forEach(transaction => {
            const monthKey = transaction.date.toISOString().substring(0, 7); // YYYY-MM
            
            if (!monthlyData.has(monthKey)) {
                monthlyData.set(monthKey, { income: 0, expenses: 0 });
            }
            
            if (transaction.type === 'income') {
                monthlyData.get(monthKey).income += transaction.amount;
            } else {
                monthlyData.get(monthKey).expenses += transaction.amount;
            }
        });

        // Sort by month and create arrays
        const sortedMonths = Array.from(monthlyData.keys()).sort();
        
        return {
            labels: sortedMonths.map(month => {
                const date = new Date(month + '-01');
                return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            }),
            income: sortedMonths.map(month => monthlyData.get(month).income),
            expenses: sortedMonths.map(month => monthlyData.get(month).expenses)
        };
    }

    /**
     * Process category comparison data
     * @param {Array} transactions - All transactions
     * @returns {Object} Processed data
     */
    processCategoryComparisonData(transactions) {
        const expenseTransactions = transactions.filter(t => t.type === 'expense');
        const categoryTotals = new Map();

        expenseTransactions.forEach(transaction => {
            const category = transaction.category;
            const amount = transaction.amount;
            
            if (categoryTotals.has(category)) {
                categoryTotals.set(category, categoryTotals.get(category) + amount);
            } else {
                categoryTotals.set(category, amount);
            }
        });

        // Sort by amount (descending) and take top 10
        const sortedCategories = Array.from(categoryTotals.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        return {
            labels: sortedCategories.map(([category]) => category),
            values: sortedCategories.map(([, amount]) => amount)
        };
    }

    /**
     * Process savings rate trend data
     * @param {Array} transactions - All transactions
     * @returns {Object} Processed data
     */
    processSavingsRateTrendData(transactions) {
        const last12Months = new Date();
        last12Months.setMonth(last12Months.getMonth() - 12);

        const recentTransactions = transactions.filter(t => t.date >= last12Months);
        
        // Group by month
        const monthlyData = new Map();

        recentTransactions.forEach(transaction => {
            const monthKey = transaction.date.toISOString().substring(0, 7);
            
            if (!monthlyData.has(monthKey)) {
                monthlyData.set(monthKey, { income: 0, expenses: 0 });
            }
            
            if (transaction.type === 'income') {
                monthlyData.get(monthKey).income += transaction.amount;
            } else {
                monthlyData.get(monthKey).expenses += transaction.amount;
            }
        });

        // Calculate savings rate for each month
        const sortedMonths = Array.from(monthlyData.keys()).sort();
        
        return {
            labels: sortedMonths.map(month => new Date(month + '-01')),
            values: sortedMonths.map(month => {
                const data = monthlyData.get(month);
                const savings = data.income - data.expenses;
                return data.income > 0 ? (savings / data.income) * 100 : 0;
            })
        };
    }

    /**
     * Update all visible charts
     * @returns {Promise<void>}
     */
    async updateCharts() {
        const updatePromises = [];

        // Update dashboard charts if visible
        if (document.getElementById('dashboard-view') && !document.getElementById('dashboard-view').classList.contains('hidden')) {
            updatePromises.push(this.renderDashboardCharts());
        }

        // Update analytics charts if visible
        if (document.getElementById('analytics-view') && !document.getElementById('analytics-view').classList.contains('hidden')) {
            updatePromises.push(this.renderAnalyticsCharts());
        }

        if (updatePromises.length > 0) {
            await Promise.all(updatePromises);
        }
    }

    /**
     * Destroy a specific chart
     * @param {string} chartId - Chart identifier
     */
    destroyChart(chartId) {
        const chart = this.charts.get(chartId);
        if (chart) {
            chart.destroy();
            this.charts.delete(chartId);
        }
    }

    /**
     * Destroy all charts
     */
    destroyAllCharts() {
        this.charts.forEach((chart, chartId) => {
            chart.destroy();
        });
        this.charts.clear();
    }

    /**
     * Render empty chart with message
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @param {string} message - Message to display
     */
    renderEmptyChart(canvas, message) {
        const ctx = canvas.getContext('2d');
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#6b7280';
        ctx.font = '16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(message, centerX, centerY);
    }

    /**
     * Render error chart with message
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @param {string} message - Error message to display
     */
    renderErrorChart(canvas, message) {
        const ctx = canvas.getContext('2d');
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ef4444';
        ctx.font = '16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(message, centerX, centerY);
    }

    /**
     * Format currency value for chart tooltips
     * @param {number} amount - Amount to format
     * @returns {string} Formatted currency string
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    /**
     * Get chart instance by ID
     * @param {string} chartId - Chart identifier
     * @returns {Chart|null} Chart instance
     */
    getChart(chartId) {
        return this.charts.get(chartId) || null;
    }

    /**
     * Export chart as image
     * @param {string} chartId - Chart identifier
     * @param {string} format - Image format (png, jpeg)
     * @returns {string} Data URL of the image
     */
    exportChart(chartId, format = 'png') {
        const chart = this.charts.get(chartId);
        if (!chart) {
            throw new Error(`Chart with ID ${chartId} not found`);
        }
        
        return chart.toBase64Image(format);
    }

    /**
     * Resize all charts (useful for responsive design)
     */
    resizeAllCharts() {
        this.charts.forEach(chart => {
            chart.resize();
        });
    }

    /**
     * Handle window resize for responsive charts
     */
    handleResize() {
        // Debounce resize events
        if (this.resizeTimeout) {
            clearTimeout(this.resizeTimeout);
        }
        
        this.resizeTimeout = setTimeout(() => {
            this.resizeAllCharts();
        }, 250);
    }

    /**
     * Set up chart event listeners
     */
    setupEventListeners() {
        // Handle window resize
        window.addEventListener('resize', () => this.handleResize());
        
        // Handle theme changes
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'data-theme') {
                    this.updateChartColors();
                }
            });
        });
        
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme']
        });
    }

    /**
     * Update chart colors based on current theme
     */
    updateChartColors() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        
        // Update chart configurations based on theme
        this.charts.forEach((chart, chartId) => {
            if (chart.options.plugins && chart.options.plugins.legend) {
                chart.options.plugins.legend.labels.color = isDark ? '#f8fafc' : '#1e293b';
            }
            
            if (chart.options.scales) {
                Object.values(chart.options.scales).forEach(scale => {
                    if (scale.ticks) {
                        scale.ticks.color = isDark ? '#cbd5e1' : '#64748b';
                    }
                    if (scale.grid) {
                        scale.grid.color = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
                    }
                });
            }
            
            chart.update('none'); // Update without animation
        });
    }
}

export { ChartManager };
