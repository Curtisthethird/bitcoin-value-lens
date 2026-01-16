'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SavedItemCard from '@/components/SavedItemCard';
import LoadingState from '@/components/LoadingState';
import { getSavedItems, deleteItem } from '@/lib/storage';
import type { SavedItem, BTCPrice } from '@/lib/types';

export default function SavedPage() {
    const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
    const [btcPrice, setBtcPrice] = useState<BTCPrice | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            // Load saved items
            const items = getSavedItems();
            setSavedItems(items);

            // Fetch current BTC price
            const res = await fetch('/api/btc-price');
            const data = await res.json();
            setBtcPrice(data);
        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (id: string) => {
        deleteItem(id);
        setSavedItems(getSavedItems());
    };

    if (loading) {
        return (
            <div className="page">
                <div className="container-narrow">
                    <LoadingState message="Loading saved items..." />
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container-narrow">
                {/* Header */}
                <header className="mb-xl">
                    <h1>💾 Saved Conversions</h1>
                    <p className="text-muted">
                        Track how your saved prices change in Bitcoin value
                    </p>
                </header>

                {/* Navigation */}
                <nav className="flex justify-between mb-xl" style={{ gap: 'var(--space-md)' }}>
                    <Link href="/" className="btn btn-secondary">
                        🏠 Home
                    </Link>
                    <Link href="/saved" className="btn btn-primary">
                        💾 Saved
                    </Link>
                    <Link href="/settings" className="btn btn-secondary">
                        ⚙️ Settings
                    </Link>
                </nav>

                {/* Saved Items List */}
                {savedItems.length === 0 ? (
                    <div className="card text-center">
                        <h3>No saved items yet</h3>
                        <p className="text-muted mb-lg">
                            Convert a price and save it to track its Bitcoin value over time
                        </p>
                        <Link href="/" className="btn btn-primary">
                            Convert Your First Price
                        </Link>
                    </div>
                ) : (
                    <div className="flex flex-col gap-md">
                        {btcPrice && savedItems.map((item) => (
                            <SavedItemCard
                                key={item.id}
                                item={item}
                                currentBTCPrice={btcPrice}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
