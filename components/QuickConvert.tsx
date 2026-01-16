'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { detectPricesFromText } from '@/lib/currency-detector';

export default function QuickConvert() {
    const router = useRouter();
    const [text, setText] = useState('');
    const [detected, setDetected] = useState<{ amount: number; currency: string } | null>(null);

    const handleTextChange = (value: string) => {
        setText(value);

        if (value.trim()) {
            const prices = detectPricesFromText(value);
            if (prices.length > 0) {
                setDetected({ amount: prices[0].amount, currency: prices[0].currency });
            } else {
                setDetected(null);
            }
        } else {
            setDetected(null);
        }
    };

    const handleConvert = () => {
        if (detected) {
            const params = new URLSearchParams({
                amount: detected.amount.toString(),
                currency: detected.currency,
                source: 'quick',
            });
            router.push(`/result?${params.toString()}`);
        }
    };

    return (
        <div className="card">
            <h3>⚡ Quick Convert</h3>
            <p className="text-muted mb-lg">Paste any text with a price for instant detection</p>

            <div className="flex flex-col gap-md">
                <textarea
                    className="input textarea"
                    placeholder="Paste text like: The product costs $99.99"
                    value={text}
                    onChange={(e) => handleTextChange(e.target.value)}
                />

                {detected && (
                    <div className="card-glass">
                        <p className="text-muted">Detected price:</p>
                        <h4>
                            {detected.amount.toFixed(2)} {detected.currency}
                        </h4>
                        <button
                            type="button"
                            className="btn btn-primary mt-md"
                            onClick={handleConvert}
                        >
                            Convert Now
                        </button>
                    </div>
                )}

                {text && !detected && (
                    <p className="text-muted">No price detected. Try including a currency symbol ($, €, £, etc.)</p>
                )}
            </div>
        </div>
    );
}
