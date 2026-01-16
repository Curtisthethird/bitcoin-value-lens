// URL price scraping API route

import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import type { DetectedPrice } from '@/lib/types';

export async function POST(request: NextRequest) {
    try {
        const { url } = await request.json();

        if (!url || typeof url !== 'string') {
            return NextResponse.json(
                { error: 'Invalid URL provided' },
                { status: 400 }
            );
        }

        // Fetch the webpage
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; BitcoinValueLens/1.0)',
            },
        });

        if (!response.ok) {
            return NextResponse.json(
                { error: 'Failed to fetch URL' },
                { status: response.status }
            );
        }

        const html = await response.text();
        const $ = cheerio.load(html);

        const detectedPrices: DetectedPrice[] = [];

        // Strategy 1: Open Graph meta tags
        const ogPrice = $('meta[property="og:price:amount"]').attr('content');
        const ogCurrency = $('meta[property="og:price:currency"]').attr('content');
        if (ogPrice && ogCurrency) {
            const amount = parseFloat(ogPrice);
            if (!isNaN(amount)) {
                detectedPrices.push({
                    amount,
                    currency: ogCurrency.toUpperCase(),
                    confidence: 0.95,
                    context: 'Open Graph meta tag',
                });
            }
        }

        // Strategy 2: JSON-LD structured data
        $('script[type="application/ld+json"]').each((_, el) => {
            try {
                const json = JSON.parse($(el).html() || '');
                if (json['@type'] === 'Product' && json.offers) {
                    const offer = Array.isArray(json.offers) ? json.offers[0] : json.offers;
                    if (offer.price && offer.priceCurrency) {
                        detectedPrices.push({
                            amount: parseFloat(offer.price),
                            currency: offer.priceCurrency,
                            confidence: 0.9,
                            context: 'JSON-LD Product schema',
                        });
                    }
                }
            } catch {
                // Skip invalid JSON
            }
        });

        // Strategy 3: Common price selectors
        const priceSelectors = [
            '.price',
            '.product-price',
            '.sale-price',
            '[itemprop="price"]',
            '.amount',
            '.cost',
            '#price',
        ];

        for (const selector of priceSelectors) {
            $(selector).each((_, el) => {
                const text = $(el).text().trim();
                const detected = extractPriceFromText(text);
                if (detected) {
                    detectedPrices.push({
                        ...detected,
                        confidence: 0.7,
                        context: `Selector: ${selector}`,
                    });
                }
            });
        }

        // Strategy 4: Regex fallback on body text
        if (detectedPrices.length === 0) {
            const bodyText = $('body').text();
            const regexPrices = extractPricesWithRegex(bodyText);
            detectedPrices.push(...regexPrices);
        }

        // Deduplicate and sort by confidence
        const uniquePrices = deduplicatePrices(detectedPrices);

        return NextResponse.json({ prices: uniquePrices });
    } catch (error) {
        console.error('Scraping error:', error);
        return NextResponse.json(
            { error: 'Failed to extract prices from URL' },
            { status: 500 }
        );
    }
}

function extractPriceFromText(text: string): { amount: number; currency: string } | null {
    // Match patterns like $123.45, €99.99, £50.00
    const patterns = [
        { regex: /\$\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/, currency: 'USD' },
        { regex: /€\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/, currency: 'EUR' },
        { regex: /£\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/, currency: 'GBP' },
        { regex: /¥\s*(\d+(?:,\d{3})*)/, currency: 'JPY' },
    ];

    for (const { regex, currency } of patterns) {
        const match = text.match(regex);
        if (match) {
            const amount = parseFloat(match[1].replace(/,/g, ''));
            if (!isNaN(amount) && amount > 0) {
                return { amount, currency };
            }
        }
    }

    return null;
}

function extractPricesWithRegex(text: string): DetectedPrice[] {
    const detected: DetectedPrice[] = [];
    const patterns = [
        { regex: /\$\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/g, currency: 'USD' },
        { regex: /€\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/g, currency: 'EUR' },
        { regex: /£\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/g, currency: 'GBP' },
    ];

    for (const { regex, currency } of patterns) {
        let match;
        while ((match = regex.exec(text)) !== null) {
            const amount = parseFloat(match[1].replace(/,/g, ''));
            if (!isNaN(amount) && amount > 0 && amount < 1000000) {
                detected.push({
                    amount,
                    currency,
                    confidence: 0.5,
                    context: match[0],
                });
            }
        }
    }

    return detected;
}

function deduplicatePrices(prices: DetectedPrice[]): DetectedPrice[] {
    const map = new Map<string, DetectedPrice>();

    for (const price of prices) {
        const key = `${price.amount}-${price.currency}`;
        const existing = map.get(key);

        if (!existing || price.confidence > existing.confidence) {
            map.set(key, price);
        }
    }

    return Array.from(map.values())
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 10); // Limit to top 10
}
