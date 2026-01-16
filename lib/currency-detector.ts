// Currency pattern detection from text

import type { DetectedPrice } from './types';

// Currency patterns with regex
const CURRENCY_PATTERNS = [
    // USD: $123.45, $123, $1,234.56
    { regex: /\$\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g, currency: 'USD', symbol: '$' },
    // EUR: €123.45, €123, 123.45€
    { regex: /€\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)|(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\s*€/g, currency: 'EUR', symbol: '€' },
    // GBP: £123.45, £123
    { regex: /£\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g, currency: 'GBP', symbol: '£' },
    // JPY: ¥123, ¥1,234
    { regex: /¥\s*(\d{1,3}(?:,\d{3})*)/g, currency: 'JPY', symbol: '¥' },
    // INR: ₹123.45, ₹1,234
    { regex: /₹\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g, currency: 'INR', symbol: '₹' },
];

// Currency keywords for context-based detection
const CURRENCY_KEYWORDS: Record<string, string> = {
    'USD': 'usd|dollars?|\\$',
    'EUR': 'eur|euros?|€',
    'GBP': 'gbp|pounds?|£',
    'JPY': 'jpy|yen|¥',
    'CAD': 'cad|canadian dollars?',
    'AUD': 'aud|australian dollars?',
    'INR': 'inr|rupees?|₹',
};

/**
 * Detect currency values from text
 */
export function detectPricesFromText(text: string): DetectedPrice[] {
    const detected: DetectedPrice[] = [];

    // Try each currency pattern
    for (const pattern of CURRENCY_PATTERNS) {
        const matches = text.matchAll(pattern.regex);

        for (const match of matches) {
            const amountStr = match[1] || match[2];
            if (!amountStr) continue;

            const amount = parseFloat(amountStr.replace(/,/g, ''));
            if (isNaN(amount) || amount <= 0) continue;

            detected.push({
                amount,
                currency: pattern.currency,
                confidence: 0.9, // High confidence for symbol-based detection
                context: extractContext(text, match.index || 0),
                position: match.index,
            });
        }
    }

    // Fallback: look for numbers near currency keywords
    if (detected.length === 0) {
        const fallbackMatches = detectWithKeywords(text);
        detected.push(...fallbackMatches);
    }

    // Remove duplicates and sort by confidence
    return deduplicateAndSort(detected);
}

/**
 * Detect prices using keyword proximity
 */
function detectWithKeywords(text: string): DetectedPrice[] {
    const detected: DetectedPrice[] = [];

    // Find all numbers
    const numberRegex = /\b(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)\b/g;
    const numbers = [...text.matchAll(numberRegex)];

    for (const [currency, keywordPattern] of Object.entries(CURRENCY_KEYWORDS)) {
        const currencyRegex = new RegExp(keywordPattern, 'i');

        if (currencyRegex.test(text)) {
            // Currency mentioned, find nearby numbers
            for (const match of numbers) {
                const amount = parseFloat(match[1].replace(/,/g, ''));
                if (isNaN(amount) || amount <= 0) continue;

                detected.push({
                    amount,
                    currency,
                    confidence: 0.6, // Lower confidence for keyword-based
                    context: extractContext(text, match.index || 0),
                    position: match.index,
                });
            }
        }
    }

    return detected;
}

/**
 * Extract surrounding context for a match
 */
function extractContext(text: string, position: number, radius: number = 40): string {
    const start = Math.max(0, position - radius);
    const end = Math.min(text.length, position + radius);
    let context = text.substring(start, end).trim();

    if (start > 0) context = '...' + context;
    if (end < text.length) context = context + '...';

    return context;
}

/**
 * Remove duplicate detections and sort by confidence
 */
function deduplicateAndSort(detected: DetectedPrice[]): DetectedPrice[] {
    const unique = new Map<string, DetectedPrice>();

    for (const item of detected) {
        const key = `${item.amount}-${item.currency}`;
        const existing = unique.get(key);

        if (!existing || item.confidence > existing.confidence) {
            unique.set(key, item);
        }
    }

    return Array.from(unique.values()).sort((a, b) => b.confidence - a.confidence);
}

/**
 * Parse a single price string (e.g., "$123.45")
 */
export function parsePriceString(input: string): { amount: number; currency: string } | null {
    const detected = detectPricesFromText(input);
    if (detected.length > 0) {
        return {
            amount: detected[0].amount,
            currency: detected[0].currency,
        };
    }
    return null;
}
