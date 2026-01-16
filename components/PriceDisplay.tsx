'use client';

import { formatBTC, formatSats } from '@/lib/conversion';

interface PriceDisplayProps {
    btcAmount: number;
    satsAmount: number;
    preferredUnit: 'btc' | 'sats';
    size?: 'sm' | 'md' | 'lg';
}

export default function PriceDisplay({ btcAmount, satsAmount, preferredUnit, size = 'md' }: PriceDisplayProps) {
    const sizeClasses = {
        sm: 'text-xl',
        md: 'text-3xl',
        lg: 'amount-display',
    };

    if (preferredUnit === 'sats') {
        return (
            <div className="text-center">
                <div className={sizeClasses[size]} style={{ fontWeight: 800 }}>
                    {formatSats(satsAmount)}
                </div>
                <div className="text-muted mt-sm">{formatBTC(btcAmount)}</div>
            </div>
        );
    }

    return (
        <div className="text-center">
            <div className={sizeClasses[size]} style={{ fontWeight: 800 }}>
                {formatBTC(btcAmount)}
            </div>
            <div className="text-muted mt-sm">{formatSats(satsAmount)}</div>
        </div>
    );
}
