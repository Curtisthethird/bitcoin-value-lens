'use client';

import type { DetectedPrice } from '@/lib/types';
import { SUPPORTED_CURRENCIES } from '@/lib/types';

interface PricePickerProps {
    prices: DetectedPrice[];
    onSelect: (price: DetectedPrice) => void;
    onClose: () => void;
}

export default function PricePicker({ prices, onSelect, onClose }: PricePickerProps) {
    const getCurrencySymbol = (code: string) => {
        return SUPPORTED_CURRENCIES.find(c => c.code === code)?.symbol || code;
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <h3>Multiple Prices Detected</h3>
                <p className="text-muted mb-lg">Select which price you want to convert:</p>

                <div className="flex flex-col gap-md">
                    {prices.map((price, index) => (
                        <button
                            key={index}
                            className="card"
                            onClick={() => onSelect(price)}
                            style={{
                                cursor: 'pointer',
                                textAlign: 'left',
                                width: '100%',
                                border: '2px solid transparent',
                            }}
                        >
                            <div className="flex justify-between items-center">
                                <div>
                                    <h4>
                                        {getCurrencySymbol(price.currency)}
                                        {price.amount.toFixed(2)} {price.currency}
                                    </h4>
                                    {price.context && (
                                        <p className="text-muted" style={{ fontSize: '0.875rem', marginTop: 'var(--space-xs)' }}>
                                            {price.context}
                                        </p>
                                    )}
                                </div>
                                <div className="badge">
                                    {Math.round(price.confidence * 100)}% match
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                <button className="btn btn-ghost mt-lg" onClick={onClose}>
                    Cancel
                </button>
            </div>
        </div>
    );
}
