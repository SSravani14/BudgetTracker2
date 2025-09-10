/**
 * Utils Module
 * 
 * Provides utility functions and helper methods for the application.
 * Demonstrates advanced JavaScript concepts including:
 * - Functional programming patterns
 * - Advanced array and object manipulation
 * - Date and time utilities
 * - String manipulation and formatting
 * - Validation and sanitization
 * - Performance optimization techniques
 */

class Utils {
    constructor() {
        // Cache for expensive operations
        this.cache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
        
        // Regular expressions for validation
        this.regexPatterns = {
            email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            phone: /^\+?[\d\s\-\(\)]+$/,
            currency: /^\$?[\d,]+\.?\d{0,2}$/,
            date: /^\d{4}-\d{2}-\d{2}$/,
            time: /^\d{2}:\d{2}$/,
            url: /^https?:\/\/.+/,
            alphanumeric: /^[a-zA-Z0-9]+$/,
            decimal: /^\d+\.?\d*$/
        };
        
        // Currency formatting options
        this.currencyOptions = {
            USD: { symbol: '$', precision: 2 },
            EUR: { symbol: '€', precision: 2 },
            GBP: { symbol: '£', precision: 2 },
            JPY: { symbol: '¥', precision: 0 }
        };
        
        // Date formatting options
        this.dateFormats = {
            short: { year: 'numeric', month: 'short', day: 'numeric' },
            long: { year: 'numeric', month: 'long', day: 'numeric' },
            time: { hour: '2-digit', minute: '2-digit' },
            datetime: { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
        };
    }

    /**
     * Generate a unique ID using multiple strategies
     * @param {string} prefix - Optional prefix for the ID
     * @param {number} length - Length of the random part
     * @returns {string} Unique ID
     */
    generateId(prefix = '', length = 8) {
        const timestamp = Date.now().toString(36);
        const randomPart = Math.random().toString(36).substring(2, 2 + length);
        return prefix ? `${prefix}_${timestamp}_${randomPart}` : `${timestamp}_${randomPart}`;
    }

    /**
     * Generate a UUID v4
     * @returns {string} UUID v4 string
     */
    generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    /**
     * Deep clone an object
     * @param {*} obj - Object to clone
     * @returns {*} Deep cloned object
     */
    deepClone(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj.getTime());
        if (obj instanceof Array) return obj.map(item => this.deepClone(item));
        if (typeof obj === 'object') {
            const clonedObj = {};
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    clonedObj[key] = this.deepClone(obj[key]);
                }
            }
            return clonedObj;
        }
    }

    /**
     * Deep merge objects
     * @param {Object} target - Target object
     * @param {...Object} sources - Source objects
     * @returns {Object} Merged object
     */
    deepMerge(target, ...sources) {
        if (!sources.length) return target;
        const source = sources.shift();

        if (this.isObject(target) && this.isObject(source)) {
            for (const key in source) {
                if (this.isObject(source[key])) {
                    if (!target[key]) Object.assign(target, { [key]: {} });
                    this.deepMerge(target[key], source[key]);
                } else {
                    Object.assign(target, { [key]: source[key] });
                }
            }
        }

        return this.deepMerge(target, ...sources);
    }

    /**
     * Check if value is an object
     * @param {*} item - Value to check
     * @returns {boolean} True if object
     */
    isObject(item) {
        return item && typeof item === 'object' && !Array.isArray(item);
    }

    /**
     * Debounce function execution
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @param {boolean} immediate - Execute immediately on first call
     * @returns {Function} Debounced function
     */
    debounce(func, wait, immediate = false) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func.apply(this, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(this, args);
        };
    }

    /**
     * Throttle function execution
     * @param {Function} func - Function to throttle
     * @param {number} limit - Time limit in milliseconds
     * @returns {Function} Throttled function
     */
    throttle(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Memoize function results
     * @param {Function} func - Function to memoize
     * @param {Function} keyGenerator - Optional key generator function
     * @returns {Function} Memoized function
     */
    memoize(func, keyGenerator = null) {
        const cache = new Map();
        return function memoizedFunction(...args) {
            const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);
            
            if (cache.has(key)) {
                return cache.get(key);
            }
            
            const result = func.apply(this, args);
            cache.set(key, result);
            return result;
        };
    }

    /**
     * Format currency with locale support
     * @param {number} amount - Amount to format
     * @param {string} currency - Currency code (USD, EUR, etc.)
     * @param {string} locale - Locale string
     * @returns {string} Formatted currency string
     */
    formatCurrency(amount, currency = 'USD', locale = 'en-US') {
        const cacheKey = `currency_${amount}_${currency}_${locale}`;
        const cached = this.getCachedResult(cacheKey);
        if (cached) return cached;

        const result = new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);

        this.setCachedResult(cacheKey, result);
        return result;
    }

    /**
     * Format number with locale support
     * @param {number} number - Number to format
     * @param {Object} options - Formatting options
     * @param {string} locale - Locale string
     * @returns {string} Formatted number string
     */
    formatNumber(number, options = {}, locale = 'en-US') {
        const defaultOptions = {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        };
        
        return new Intl.NumberFormat(locale, { ...defaultOptions, ...options }).format(number);
    }

    /**
     * Format date with locale support
     * @param {Date} date - Date to format
     * @param {string} format - Format type (short, long, time, datetime)
     * @param {string} locale - Locale string
     * @returns {string} Formatted date string
     */
    formatDate(date, format = 'short', locale = 'en-US') {
        if (!(date instanceof Date)) {
            date = new Date(date);
        }

        const cacheKey = `date_${date.getTime()}_${format}_${locale}`;
        const cached = this.getCachedResult(cacheKey);
        if (cached) return cached;

        const options = this.dateFormats[format] || this.dateFormats.short;
        const result = new Intl.DateTimeFormat(locale, options).format(date);

        this.setCachedResult(cacheKey, result);
        return result;
    }

    /**
     * Format relative time (e.g., "2 hours ago")
     * @param {Date} date - Date to format
     * @param {string} locale - Locale string
     * @returns {string} Relative time string
     */
    formatRelativeTime(date, locale = 'en-US') {
        if (!(date instanceof Date)) {
            date = new Date(date);
        }

        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

        if (diffInSeconds < 60) return rtf.format(-diffInSeconds, 'second');
        if (diffInSeconds < 3600) return rtf.format(-Math.floor(diffInSeconds / 60), 'minute');
        if (diffInSeconds < 86400) return rtf.format(-Math.floor(diffInSeconds / 3600), 'hour');
        if (diffInSeconds < 2592000) return rtf.format(-Math.floor(diffInSeconds / 86400), 'day');
        if (diffInSeconds < 31536000) return rtf.format(-Math.floor(diffInSeconds / 2592000), 'month');
        return rtf.format(-Math.floor(diffInSeconds / 31536000), 'year');
    }

    /**
     * Parse date string with multiple format support
     * @param {string} dateString - Date string to parse
     * @returns {Date|null} Parsed date or null
     */
    parseDate(dateString) {
        if (!dateString) return null;

        // Try different date formats
        const formats = [
            /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
            /^\d{2}\/\d{2}\/\d{4}$/, // MM/DD/YYYY
            /^\d{2}-\d{2}-\d{4}$/, // MM-DD-YYYY
            /^\d{4}\/\d{2}\/\d{2}$/ // YYYY/MM/DD
        ];

        for (const format of formats) {
            if (format.test(dateString)) {
                const date = new Date(dateString);
                if (!isNaN(date.getTime())) {
                    return date;
                }
            }
        }

        return null;
    }

    /**
     * Validate email address
     * @param {string} email - Email to validate
     * @returns {boolean} True if valid email
     */
    validateEmail(email) {
        return this.regexPatterns.email.test(email);
    }

    /**
     * Validate phone number
     * @param {string} phone - Phone number to validate
     * @returns {boolean} True if valid phone
     */
    validatePhone(phone) {
        return this.regexPatterns.phone.test(phone);
    }

    /**
     * Validate currency amount
     * @param {string} amount - Amount to validate
     * @returns {boolean} True if valid currency
     */
    validateCurrency(amount) {
        return this.regexPatterns.currency.test(amount);
    }

    /**
     * Validate date string
     * @param {string} date - Date string to validate
     * @returns {boolean} True if valid date
     */
    validateDate(date) {
        return this.regexPatterns.date.test(date) && !isNaN(new Date(date).getTime());
    }

    /**
     * Sanitize HTML string to prevent XSS
     * @param {string} html - HTML string to sanitize
     * @returns {string} Sanitized HTML string
     */
    sanitizeHtml(html) {
        const div = document.createElement('div');
        div.textContent = html;
        return div.innerHTML;
    }

    /**
     * Escape HTML special characters
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    }

    /**
     * Unescape HTML entities
     * @param {string} text - Text to unescape
     * @returns {string} Unescaped text
     */
    unescapeHtml(text) {
        const div = document.createElement('div');
        div.innerHTML = text;
        return div.textContent || div.innerText || '';
    }

    /**
     * Capitalize first letter of string
     * @param {string} str - String to capitalize
     * @returns {string} Capitalized string
     */
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    }

    /**
     * Convert string to title case
     * @param {string} str - String to convert
     * @returns {string} Title case string
     */
    toTitleCase(str) {
        return str.replace(/\w\S*/g, (txt) => 
            txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
        );
    }

    /**
     * Convert string to camel case
     * @param {string} str - String to convert
     * @returns {string} Camel case string
     */
    toCamelCase(str) {
        return str.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
            return index === 0 ? word.toLowerCase() : word.toUpperCase();
        }).replace(/\s+/g, '');
    }

    /**
     * Convert string to kebab case
     * @param {string} str - String to convert
     * @returns {string} Kebab case string
     */
    toKebabCase(str) {
        return str.replace(/([a-z])([A-Z])/g, '$1-$2')
                  .replace(/[\s_]+/g, '-')
                  .toLowerCase();
    }

    /**
     * Convert string to snake case
     * @param {string} str - String to convert
     * @returns {string} Snake case string
     */
    toSnakeCase(str) {
        return str.replace(/([a-z])([A-Z])/g, '$1_$2')
                  .replace(/[\s-]+/g, '_')
                  .toLowerCase();
    }

    /**
     * Truncate string to specified length
     * @param {string} str - String to truncate
     * @param {number} length - Maximum length
     * @param {string} suffix - Suffix to add (default: '...')
     * @returns {string} Truncated string
     */
    truncate(str, length, suffix = '...') {
        if (str.length <= length) return str;
        return str.substring(0, length - suffix.length) + suffix;
    }

    /**
     * Remove duplicates from array
     * @param {Array} arr - Array to deduplicate
     * @param {Function} keyFn - Optional key function for objects
     * @returns {Array} Array without duplicates
     */
    unique(arr, keyFn = null) {
        if (!keyFn) {
            return [...new Set(arr)];
        }
        
        const seen = new Set();
        return arr.filter(item => {
            const key = keyFn(item);
            if (seen.has(key)) {
                return false;
            }
            seen.add(key);
            return true;
        });
    }

    /**
     * Group array by key
     * @param {Array} arr - Array to group
     * @param {Function|string} keyFn - Key function or property name
     * @returns {Object} Grouped object
     */
    groupBy(arr, keyFn) {
        const getKey = typeof keyFn === 'function' ? keyFn : (item) => item[keyFn];
        
        return arr.reduce((groups, item) => {
            const key = getKey(item);
            if (!groups[key]) {
                groups[key] = [];
            }
            groups[key].push(item);
            return groups;
        }, {});
    }

    /**
     * Sort array by key
     * @param {Array} arr - Array to sort
     * @param {Function|string} keyFn - Key function or property name
     * @param {string} direction - Sort direction (asc, desc)
     * @returns {Array} Sorted array
     */
    sortBy(arr, keyFn, direction = 'asc') {
        const getKey = typeof keyFn === 'function' ? keyFn : (item) => item[keyFn];
        
        return [...arr].sort((a, b) => {
            const aKey = getKey(a);
            const bKey = getKey(b);
            
            if (aKey < bKey) return direction === 'asc' ? -1 : 1;
            if (aKey > bKey) return direction === 'asc' ? 1 : -1;
            return 0;
        });
    }

    /**
     * Chunk array into smaller arrays
     * @param {Array} arr - Array to chunk
     * @param {number} size - Chunk size
     * @returns {Array} Array of chunks
     */
    chunk(arr, size) {
        const chunks = [];
        for (let i = 0; i < arr.length; i += size) {
            chunks.push(arr.slice(i, i + size));
        }
        return chunks;
    }

    /**
     * Flatten nested array
     * @param {Array} arr - Array to flatten
     * @param {number} depth - Flattening depth
     * @returns {Array} Flattened array
     */
    flatten(arr, depth = 1) {
        return depth > 0 ? arr.reduce((acc, val) => 
            acc.concat(Array.isArray(val) ? this.flatten(val, depth - 1) : val), []) : arr.slice();
    }

    /**
     * Get random element from array
     * @param {Array} arr - Array to sample from
     * @returns {*} Random element
     */
    sample(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    /**
     * Get random elements from array
     * @param {Array} arr - Array to sample from
     * @param {number} count - Number of elements to sample
     * @returns {Array} Array of random elements
     */
    sampleSize(arr, count) {
        const shuffled = [...arr].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    /**
     * Shuffle array in place
     * @param {Array} arr - Array to shuffle
     * @returns {Array} Shuffled array
     */
    shuffle(arr) {
        const shuffled = [...arr];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    /**
     * Calculate percentage
     * @param {number} value - Value to calculate percentage of
     * @param {number} total - Total value
     * @param {number} decimals - Number of decimal places
     * @returns {number} Percentage value
     */
    percentage(value, total, decimals = 2) {
        if (total === 0) return 0;
        return Number(((value / total) * 100).toFixed(decimals));
    }

    /**
     * Clamp number between min and max
     * @param {number} num - Number to clamp
     * @param {number} min - Minimum value
     * @param {number} max - Maximum value
     * @returns {number} Clamped number
     */
    clamp(num, min, max) {
        return Math.min(Math.max(num, min), max);
    }

    /**
     * Linear interpolation
     * @param {number} start - Start value
     * @param {number} end - End value
     * @param {number} factor - Interpolation factor (0-1)
     * @returns {number} Interpolated value
     */
    lerp(start, end, factor) {
        return start + (end - start) * factor;
    }

    /**
     * Round to specified decimal places
     * @param {number} num - Number to round
     * @param {number} decimals - Number of decimal places
     * @returns {number} Rounded number
     */
    round(num, decimals = 0) {
        const factor = Math.pow(10, decimals);
        return Math.round(num * factor) / factor;
    }

    /**
     * Check if number is even
     * @param {number} num - Number to check
     * @returns {boolean} True if even
     */
    isEven(num) {
        return num % 2 === 0;
    }

    /**
     * Check if number is odd
     * @param {number} num - Number to check
     * @returns {boolean} True if odd
     */
    isOdd(num) {
        return num % 2 !== 0;
    }

    /**
     * Generate random number between min and max
     * @param {number} min - Minimum value
     * @param {number} max - Maximum value
     * @param {boolean} integer - Return integer
     * @returns {number} Random number
     */
    random(min = 0, max = 1, integer = false) {
        const num = Math.random() * (max - min) + min;
        return integer ? Math.floor(num) : num;
    }

    /**
     * Generate random color
     * @param {boolean} hex - Return hex format
     * @returns {string} Random color
     */
    randomColor(hex = true) {
        const r = Math.floor(Math.random() * 256);
        const g = Math.floor(Math.random() * 256);
        const b = Math.floor(Math.random() * 256);
        
        if (hex) {
            return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
        }
        
        return `rgb(${r}, ${g}, ${b})`;
    }

    /**
     * Convert RGB to HEX
     * @param {number} r - Red value
     * @param {number} g - Green value
     * @param {number} b - Blue value
     * @returns {string} HEX color
     */
    rgbToHex(r, g, b) {
        return `#${[r, g, b].map(x => {
            const hex = x.toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        }).join('')}`;
    }

    /**
     * Convert HEX to RGB
     * @param {string} hex - HEX color
     * @returns {Object} RGB object
     */
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    /**
     * Sleep for specified milliseconds
     * @param {number} ms - Milliseconds to sleep
     * @returns {Promise} Promise that resolves after sleep
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Retry function with exponential backoff
     * @param {Function} fn - Function to retry
     * @param {number} retries - Number of retries
     * @param {number} delay - Initial delay in milliseconds
     * @returns {Promise} Promise that resolves with function result
     */
    async retry(fn, retries = 3, delay = 1000) {
        try {
            return await fn();
        } catch (error) {
            if (retries > 0) {
                await this.sleep(delay);
                return this.retry(fn, retries - 1, delay * 2);
            }
            throw error;
        }
    }

    /**
     * Create a promise that resolves after timeout
     * @param {number} ms - Timeout in milliseconds
     * @param {*} value - Value to resolve with
     * @returns {Promise} Promise that resolves with value
     */
    timeout(ms, value = null) {
        return new Promise(resolve => setTimeout(() => resolve(value), ms));
    }

    /**
     * Create a promise that rejects after timeout
     * @param {number} ms - Timeout in milliseconds
     * @param {Error} error - Error to reject with
     * @returns {Promise} Promise that rejects with error
     */
    timeoutReject(ms, error = new Error('Timeout')) {
        return new Promise((_, reject) => setTimeout(() => reject(error), ms));
    }

    /**
     * Race promise with timeout
     * @param {Promise} promise - Promise to race
     * @param {number} ms - Timeout in milliseconds
     * @param {Error} error - Error to reject with on timeout
     * @returns {Promise} Promise that races with timeout
     */
    raceWithTimeout(promise, ms, error = new Error('Timeout')) {
        return Promise.race([
            promise,
            this.timeoutReject(ms, error)
        ]);
    }

    /**
     * Cache management methods
     */
    getCachedResult(key) {
        const cached = this.cache.get(key);
        if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
            return cached.data;
        }
        this.cache.delete(key);
        return null;
    }

    setCachedResult(key, data) {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
    }

    clearCache() {
        this.cache.clear();
    }

    /**
     * Get cache statistics
     * @returns {Object} Cache statistics
     */
    getCacheStats() {
        const now = Date.now();
        let validEntries = 0;
        let expiredEntries = 0;
        
        this.cache.forEach((value) => {
            if (now - value.timestamp < this.cacheTimeout) {
                validEntries++;
            } else {
                expiredEntries++;
            }
        });
        
        return {
            totalEntries: this.cache.size,
            validEntries,
            expiredEntries,
            hitRate: validEntries / this.cache.size || 0
        };
    }

    /**
     * Clean expired cache entries
     */
    cleanExpiredCache() {
        const now = Date.now();
        for (const [key, value] of this.cache.entries()) {
            if (now - value.timestamp >= this.cacheTimeout) {
                this.cache.delete(key);
            }
        }
    }

    /**
     * Performance measurement utilities
     */
    measurePerformance(name, fn) {
        const start = performance.now();
        const result = fn();
        const end = performance.now();
        
        console.log(`${name} took ${end - start} milliseconds`);
        return result;
    }

    async measureAsyncPerformance(name, fn) {
        const start = performance.now();
        const result = await fn();
        const end = performance.now();
        
        console.log(`${name} took ${end - start} milliseconds`);
        return result;
    }

    /**
     * Create performance timer
     * @param {string} name - Timer name
     * @returns {Object} Timer object with start/end methods
     */
    createTimer(name) {
        let startTime = null;
        
        return {
            start() {
                startTime = performance.now();
            },
            end() {
                if (startTime === null) {
                    throw new Error('Timer not started');
                }
                const endTime = performance.now();
                const duration = endTime - startTime;
                console.log(`${name} took ${duration} milliseconds`);
                return duration;
            }
        };
    }
}

export { Utils };
