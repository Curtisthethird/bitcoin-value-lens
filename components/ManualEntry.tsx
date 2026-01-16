'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import CurrencySelector from './CurrencySelector';
import { getSettings } from '@/lib/storage';

export default function ManualEntry() {
    const router = useRouter();
    const [amount, setAmount] = useState('');
    const [currency, setCurrency] = useState(() => {
        if (typeof window !== 'undefined') {
            return getSettings().defaultCurrency;
        }
        return 'USD';
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const parsedAmount = parseFloat(amount);

        if (isNaN(parsedAmount) || parsedAmount <= 0) {
            alert('Please enter a valid amount');
            return;
        }

        // Navigate to result page with query params
        const params = new URLSearchParams({
            amount: parsedAmount.toString(),
            currency,
            source: 'manual',
        });

        router.push(`/result?${params.toString()}`);
    };

    return (
        <form onSubmit={handleSubmit} className="card">
            <h3>💰 Manual Entry</h3>
            <p className="text-muted mb-lg">Enter any price to convert to Bitcoin</p>

            <div className="flex flex-col gap-md">
                <div>
                    <label htmlFor="amount" className="text-muted" style={{ display: 'block', marginBottom: 'var(--space-sm)' }}>
                        Amount
                    </label>
                    <input
                        id="amount"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="100.00"
                        className="input"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="currency" className="text-muted" style={{ display: 'block', marginBottom: 'var(--space-sm)' }}>
                        Currency
                    </label>
                    <CurrencySelector value={currency} onChange={setCurrency} />
                </div>

                <button type="submit" className="btn btn-primary">
                    Convert to Bitcoin
                </button>
            </div>
        </form>
    );
}
