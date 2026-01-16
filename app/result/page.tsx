'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import PriceDisplay from '@/components/PriceDisplay';
import LoadingState from '@/components/LoadingState';
import { fiatToBTC, btcToSats, formatFiat } from '@/lib/conversion';
import { saveItem, generateId, getSettings } from '@/lib/storage';
import type { BTCPrice } from '@/lib/types';
import { SUPPORTED_CURRENCIES } from '@/lib/types';

function ResultContent() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [btcPrice, setBtcPrice] = useState<BTCPrice | null>(null);
    const [loading, setLoading] = useState(true);
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [saveTitle, setSaveTitle] = useState('');
    const [saveNotes, setSaveNotes] = useState('');
    const [preferredUnit, setPreferredUnit] = useState<'btc' | 'sats'>('sats');

    const fiatAmount = parseFloat(searchParams.get('amount') || '0');
    const fiatCurrency = searchParams.get('currency') || 'USD';
    const sourceType = searchParams.get('source') as 'manual' | 'url' | 'screenshot' | 'quick' || 'manual';
    const sourceUrl = searchParams.get('url') || undefined;

    useEffect(() => {
        const settings = getSettings();
        setPreferredUnit(settings.defaultUnit);
        fetchBTCPrice();
    }, []);

    const fetchBTCPrice = async () => {
        try {
            const res = await fetch('/api/btc-price');
            const data = await res.json();
            setBtcPrice(data);
        } catch (error) {
            console.error('Failed to fetch BTC price:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = () => {
        if (!btcPrice) return;

        const btcAmount = fiatToBTC(fiatAmount, btcPrice.usd);
        const satsAmount = btcToSats(btcAmount);

        const currencySymbol = SUPPORTED_CURRENCIES.find(c => c.code === fiatCurrency)?.symbol || '';
        const defaultTitle = saveTitle || `${currencySymbol}${fiatAmount} ${fiatCurrency}`;

        saveItem({
            id: generateId(),
            title: defaultTitle,
            source_type: sourceType,
            fiat_currency: fiatCurrency,
            fiat_amount: fiatAmount,
            btc_amount: btcAmount,
            sats_amount: satsAmount,
            btc_usd_rate: btcPrice.usd,
            timestamp: Date.now(),
            notes: saveNotes || undefined,
            url: sourceUrl,
        });

        setShowSaveModal(false);
        alert('Conversion saved!');
    };

    const handleShare = () => {
        if (!btcPrice) return;

        const btcAmount = fiatToBTC(fiatAmount, btcPrice.usd);
        const satsAmount = btcToSats(btcAmount);
        const currencySymbol = SUPPORTED_CURRENCIES.find(c => c.code === fiatCurrency)?.symbol || '';

        const text = `${currencySymbol}${fiatAmount} ${fiatCurrency} = ${btcAmount.toFixed(8)} BTC (${Math.round(satsAmount).toLocaleString()} sats)
Rate: $${btcPrice.usd.toLocaleString()}/BTC
via Bitcoin Value Lens`;

        navigator.clipboard.writeText(text);
        alert('Copied to clipboard!');
    };

    if (loading) {
        return (
            <div className="page">
                <div className="container-narrow">
                    <LoadingState message="Loading conversion..." />
                </div>
            </div>
        );
    }

    if (!btcPrice || !fiatAmount) {
        return (
            <div className="page">
                <div className="container-narrow text-center">
                    <h2>Error</h2>
                    <p className="text-muted">Invalid conversion data</p>
                    <Link href="/" className="btn btn-primary mt-lg">
                        Go Back
                    </Link>
                </div>
            </div>
        );
    }

    const btcAmount = fiatToBTC(fiatAmount, btcPrice.usd);
    const satsAmount = btcToSats(btcAmount);
    const currencySymbol = SUPPORTED_CURRENCIES.find(c => c.code === fiatCurrency)?.symbol || '';
    const timestamp = new Date().toLocaleString();

    return (
        <div className="page">
            <div className="container-narrow">
                {/* Result Display */}
                <div className="conversion-result fade-in">
                    <h2>Conversion Result</h2>

                    <div className="card-glass" style={{ marginTop: 'var(--space-xl)' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 700, marginBottom: 'var(--space-md)' }}>
                            {currencySymbol}{fiatAmount.toLocaleString()} {fiatCurrency}
                        </div>

                        <div style={{ fontSize: '3rem', margin: 'var(--space-lg) 0' }}>
                            ↓
                        </div>

                        <PriceDisplay
                            btcAmount={btcAmount}
                            satsAmount={satsAmount}
                            preferredUnit={preferredUnit}
                            size="lg"
                        />
                    </div>

                    <div className="mt-lg text-center text-muted">
                        <p>Exchange rate: 1 BTC = ${btcPrice.usd.toLocaleString()}</p>
                        <p>Converted at: {timestamp}</p>
                        {sourceUrl && (
                            <p style={{ fontSize: '0.875rem', marginTop: 'var(--space-sm)' }}>
                                Source: <a href={sourceUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--btc-orange)' }}>
                                    {sourceUrl}
                                </a>
                            </p>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-md mt-xl">
                    <button className="btn btn-primary" onClick={() => setShowSaveModal(true)}>
                        💾 Save This Conversion
                    </button>
                    <button className="btn btn-secondary" onClick={handleShare}>
                        📤 Share (Copy to Clipboard)
                    </button>
                    <button className="btn btn-outline" disabled>
                        🔔 Set Alert (Coming Soon)
                    </button>
                    <Link href="/" className="btn btn-ghost">
                        ← Back to Home
                    </Link>
                </div>

                {/* Save Modal */}
                {showSaveModal && (
                    <div className="modal-overlay" onClick={() => setShowSaveModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()}>
                            <h3>Save Conversion</h3>
                            <p className="text-muted mb-lg">Add a title and optional notes</p>

                            <div className="flex flex-col gap-md">
                                <div>
                                    <label className="text-muted" style={{ display: 'block', marginBottom: 'var(--space-sm)' }}>
                                        Title (optional)
                                    </label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder={`${currencySymbol}${fiatAmount} ${fiatCurrency}`}
                                        value={saveTitle}
                                        onChange={(e) => setSaveTitle(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="text-muted" style={{ display: 'block', marginBottom: 'var(--space-sm)' }}>
                                        Notes (optional)
                                    </label>
                                    <textarea
                                        className="input textarea"
                                        placeholder="Add any notes..."
                                        value={saveNotes}
                                        onChange={(e) => setSaveNotes(e.target.value)}
                                    />
                                </div>

                                <div className="flex gap-md">
                                    <button className="btn btn-primary" onClick={handleSave}>
                                        Save
                                    </button>
                                    <button className="btn btn-ghost" onClick={() => setShowSaveModal(false)}>
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function ResultPage() {
    return (
        <Suspense fallback={<LoadingState message="Loading..." />}>
            <ResultContent />
        </Suspense>
    );
}
