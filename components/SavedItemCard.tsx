'use client';

import { useEffect, useState } from 'react';
import { formatFiat, formatSats, calculatePercentChange, formatPercentChange } from '@/lib/conversion';
import type { SavedItem, BTCPrice } from '@/lib/types';
import { SUPPORTED_CURRENCIES } from '@/lib/types';

interface SavedItemCardProps {
    item: SavedItem;
    currentBTCPrice: BTCPrice;
    onDelete: (id: string) => void;
}

export default function SavedItemCard({ item, currentBTCPrice, onDelete }: SavedItemCardProps) {
    const [expanded, setExpanded] = useState(false);

    // Calculate current values
    const currentBTCAmount = item.fiat_amount / currentBTCPrice.usd;
    const currentSats = Math.round(currentBTCAmount * 100_000_000);

    // Calculate change
    const percentChange = calculatePercentChange(item.sats_amount, currentSats);
    const { text: changeText, color: changeColor } = formatPercentChange(percentChange);

    const currencySymbol = SUPPORTED_CURRENCIES.find(c => c.code === item.fiat_currency)?.symbol || '';
    const savedDate = new Date(item.timestamp).toLocaleDateString();

    const colorClass = {
        green: 'text-success',
        red: 'text-error',
        neutral: 'text-muted',
    }[changeColor];

    return (
        <div className="card">
            <div
                onClick={() => setExpanded(!expanded)}
                style={{ cursor: 'pointer' }}
            >
                <div className="flex justify-between items-center mb-sm">
                    <h4>{item.title}</h4>
                    <span className={`badge badge-${item.source_type === 'manual' ? 'info' : item.source_type === 'url' ? 'warning' : 'success'}`}>
                        {item.source_type}
                    </span>
                </div>

                <div className="flex justify-between items-center">
                    <div>
                        <p className="text-muted">
                            {currencySymbol}{item.fiat_amount.toFixed(2)} {item.fiat_currency}
                        </p>
                        <p style={{ fontSize: '1.125rem', fontWeight: 600 }}>
                            {formatSats(item.sats_amount)}
                        </p>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                        <p className="text-muted">Current value</p>
                        <p className={colorClass} style={{ fontSize: '1.125rem', fontWeight: 600 }}>
                            {formatSats(currentSats)}
                        </p>
                        <p className={colorClass} style={{ fontSize: '0.875rem' }}>
                            {changeText}
                        </p>
                    </div>
                </div>
            </div>

            {expanded && (
                <div className="mt-lg" style={{ paddingTop: 'var(--space-lg)', borderTop: '1px solid var(--bg-tertiary)' }}>
                    <h5>Details</h5>

                    <div className="mt-md">
                        <p className="text-muted">Saved on: {savedDate}</p>
                        <p className="text-muted">BTC Rate at save: ${item.btc_usd_rate.toLocaleString()}</p>
                        <p className="text-muted">Current BTC Rate: ${currentBTCPrice.usd.toLocaleString()}</p>

                        {item.notes && (
                            <div className="mt-md">
                                <p className="text-muted">Notes:</p>
                                <p>{item.notes}</p>
                            </div>
                        )}

                        {item.url && (
                            <div className="mt-md">
                                <p className="text-muted">Source URL:</p>
                                <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ color: 'var(--btc-orange)', textDecoration: 'underline' }}
                                >
                                    {item.url}
                                </a>
                            </div>
                        )}
                    </div>

                    <button
                        className="btn btn-ghost mt-lg"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (confirm('Delete this saved item?')) {
                                onDelete(item.id);
                            }
                        }}
                        style={{ color: 'var(--error)' }}
                    >
                        Delete
                    </button>
                </div>
            )}
        </div>
    );
}
