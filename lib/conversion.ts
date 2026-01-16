// Bitcoin conversion utilities

import { SATS_PER_BTC } from './types';

/**
 * Convert fiat amount to BTC
 */
export function fiatToBTC(fiatAmount: number, btcPriceUSD: number): number {
    if (btcPriceUSD <= 0) return 0;
    return fiatAmount / btcPriceUSD;
}

/**
 * Convert BTC to satoshis
 */
export function btcToSats(btc: number): number {
    return Math.round(btc * SATS_PER_BTC);
}

/**
 * Convert satoshis to BTC
 */
export function satsToBTC(sats: number): number {
    return sats / SATS_PER_BTC;
}

/**
 * Format BTC amount with proper decimal places
 */
export function formatBTC(amount: number): string {
    if (amount === 0) return '0 BTC';
    if (amount < 0.00000001) return '< 0.00000001 BTC';
    return `${amount.toFixed(8)} BTC`;
}

/**
 * Format satoshis with comma separators
 */
export function formatSats(sats: number): string {
    return `${Math.round(sats).toLocaleString()} sats`;
}

/**
 * Format fiat currency
 */
export function formatFiat(amount: number, currency: string, symbol?: string): string {
    const formatted = amount.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    return symbol ? `${symbol}${formatted}` : `${formatted} ${currency}`;
}

/**
 * Calculate percentage change between two values
 */
export function calculatePercentChange(oldValue: number, newValue: number): number {
    if (oldValue === 0) return 0;
    return ((newValue - oldValue) / oldValue) * 100;
}

/**
 * Format percentage with color indication
 */
export function formatPercentChange(percent: number): { text: string; color: 'green' | 'red' | 'neutral' } {
    const sign = percent > 0 ? '+' : '';
    const text = `${sign}${percent.toFixed(2)}%`;
    const color = percent > 0 ? 'green' : percent < 0 ? 'red' : 'neutral';
    return { text, color };
}
