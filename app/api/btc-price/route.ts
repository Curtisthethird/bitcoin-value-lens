// BTC price fetching API route

import { NextResponse } from 'next/server';
import type { BTCPrice } from '@/lib/types';

// Fallback test data
const FALLBACK_BTC_PRICE: BTCPrice = {
    usd: 45000,
    timestamp: Date.now(),
    source: 'fallback',
    isFallback: true,
};

// Cache for 30 seconds
let cachedPrice: BTCPrice | null = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 30_000; // 30 seconds

export async function GET() {
    try {
        // Check cache
        const now = Date.now();
        if (cachedPrice && (now - cacheTimestamp) < CACHE_DURATION) {
            return NextResponse.json(cachedPrice);
        }

        // Fetch from CoinGecko
        const response = await fetch(
            'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd',
            {
                headers: {
                    'Accept': 'application/json',
                },
                next: { revalidate: 30 }, // Cache for 30 seconds
            }
        );

        if (!response.ok) {
            throw new Error('Failed to fetch BTC price');
        }

        const data = await response.json();
        const btcPrice: BTCPrice = {
            usd: data.bitcoin.usd,
            timestamp: now,
            source: 'coingecko',
            isFallback: false,
        };

        // Update cache
        cachedPrice = btcPrice;
        cacheTimestamp = now;

        return NextResponse.json(btcPrice);
    } catch (error) {
        console.error('Error fetching BTC price:', error);

        // Return fallback data with warning
        return NextResponse.json({
            ...FALLBACK_BTC_PRICE,
            timestamp: Date.now(),
        });
    }
}
