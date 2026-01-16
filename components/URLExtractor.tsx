'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LoadingState from './LoadingState';
import PricePicker from './PricePicker';
import type { DetectedPrice } from '@/lib/types';

export default function URLExtractor() {
    const router = useRouter();
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [detectedPrices, setDetectedPrices] = useState<DetectedPrice[]>([]);

    const handleExtract = async () => {
        if (!url) {
            setError('Please enter a URL');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/scrape-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url }),
            });

            if (!response.ok) {
                throw new Error('Failed to extract price from URL');
            }

            const data = await response.json();

            if (data.prices && data.prices.length > 0) {
                if (data.prices.length === 1) {
                    // Auto-convert if only one price
                    const price = data.prices[0];
                    const params = new URLSearchParams({
                        amount: price.amount.toString(),
                        currency: price.currency,
                        source: 'url',
                        url: url,
                    });
                    router.push(`/result?${params.toString()}`);
                } else {
                    // Show picker for multiple prices
                    setDetectedPrices(data.prices);
                }
            } else {
                setError('No prices found on this page');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to extract price');
        } finally {
            setLoading(false);
        }
    };

    const handlePriceSelect = (price: DetectedPrice) => {
        const params = new URLSearchParams({
            amount: price.amount.toString(),
            currency: price.currency,
            source: 'url',
            url: url,
        });
        router.push(`/result?${params.toString()}`);
    };

    return (
        <>
            <div className="card">
                <h3>🔗 Extract from URL</h3>
                <p className="text-muted mb-lg">Paste a product link to extract its price</p>

                <div className="flex flex-col gap-md">
                    <input
                        type="url"
                        placeholder="https://example.com/product"
                        className="input"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                    />

                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleExtract}
                        disabled={loading}
                    >
                        {loading ? 'Extracting...' : 'Extract Price'}
                    </button>

                    {loading && <LoadingState message="Fetching and analyzing page..." />}
                    {error && <p className="text-error">{error}</p>}
                </div>
            </div>

            {detectedPrices.length > 0 && (
                <PricePicker
                    prices={detectedPrices}
                    onSelect={handlePriceSelect}
                    onClose={() => setDetectedPrices([])}
                />
            )}
        </>
    );
}
