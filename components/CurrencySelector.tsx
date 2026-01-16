'use client';

import { SUPPORTED_CURRENCIES } from '@/lib/types';

interface CurrencySelectorProps {
    value: string;
    onChange: (currency: string) => void;
    className?: string;
}

export default function CurrencySelector({ value, onChange, className = '' }: CurrencySelectorProps) {
    return (
        <select
            className={`input ${className}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
        >
            {SUPPORTED_CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                    {currency.symbol} {currency.name} ({currency.code})
                </option>
            ))}
        </select>
    );
}
