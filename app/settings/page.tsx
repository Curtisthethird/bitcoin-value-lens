'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import CurrencySelector from '@/components/CurrencySelector';
import { getSettings, updateSettings } from '@/lib/storage';
import type { AppSettings } from '@/lib/types';

export default function SettingsPage() {
    const [settings, setSettings] = useState<AppSettings>({
        defaultCurrency: 'USD',
        defaultUnit: 'sats',
        theme: 'dark',
    });

    useEffect(() => {
        const currentSettings = getSettings();
        setSettings(currentSettings);

        // Apply theme
        document.documentElement.setAttribute('data-theme', currentSettings.theme);
    }, []);

    const handleCurrencyChange = (currency: string) => {
        const updated = { ...settings, defaultCurrency: currency };
        setSettings(updated);
        updateSettings(updated);
    };

    const handleUnitChange = (unit: 'btc' | 'sats') => {
        const updated = { ...settings, defaultUnit: unit };
        setSettings(updated);
        updateSettings(updated);
    };

    const handleThemeChange = (theme: 'light' | 'dark') => {
        const updated = { ...settings, theme };
        setSettings(updated);
        updateSettings(updated);
        document.documentElement.setAttribute('data-theme', theme);
    };

    return (
        <div className="page">
            <div className="container-narrow">
                {/* Header */}
                <header className="mb-xl">
                    <h1>⚙️ Settings</h1>
                    <p className="text-muted">
                        Customize your Bitcoin Value Lens experience
                    </p>
                </header>

                {/* Navigation */}
                <nav className="flex justify-between mb-xl" style={{ gap: 'var(--space-md)' }}>
                    <Link href="/" className="btn btn-secondary">
                        🏠 Home
                    </Link>
                    <Link href="/saved" className="btn btn-secondary">
                        💾 Saved
                    </Link>
                    <Link href="/settings" className="btn btn-primary">
                        ⚙️ Settings
                    </Link>
                </nav>

                {/* Settings Form */}
                <div className="flex flex-col gap-lg">
                    {/* Default Currency */}
                    <div className="card">
                        <h3>Default Currency</h3>
                        <p className="text-muted mb-md">
                            Select your preferred currency for manual entry
                        </p>
                        <CurrencySelector
                            value={settings.defaultCurrency}
                            onChange={handleCurrencyChange}
                        />
                    </div>

                    {/* Default Unit */}
                    <div className="card">
                        <h3>Default Display Unit</h3>
                        <p className="text-muted mb-md">
                            Choose how Bitcoin amounts are displayed
                        </p>
                        <div className="flex gap-md">
                            <button
                                className={`btn ${settings.defaultUnit === 'btc' ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => handleUnitChange('btc')}
                            >
                                BTC
                            </button>
                            <button
                                className={`btn ${settings.defaultUnit === 'sats' ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => handleUnitChange('sats')}
                            >
                                Satoshis (sats)
                            </button>
                        </div>
                    </div>

                    {/* Theme */}
                    <div className="card">
                        <h3>Theme</h3>
                        <p className="text-muted mb-md">
                            Choose your preferred color scheme
                        </p>
                        <div className="flex gap-md">
                            <button
                                className={`btn ${settings.theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => handleThemeChange('dark')}
                            >
                                🌙 Dark
                            </button>
                            <button
                                className={`btn ${settings.theme === 'light' ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => handleThemeChange('light')}
                            >
                                ☀️ Light
                            </button>
                        </div>
                    </div>

                    {/* Privacy Note */}
                    <div className="card-glass">
                        <h3>🔒 Privacy & Data</h3>
                        <div className="text-muted" style={{ lineHeight: 1.8 }}>
                            <p>
                                <strong>We only store what you save.</strong> All conversions happen in your browser.
                            </p>
                            <p>
                                Saved items are stored locally on your device using localStorage.
                                We never send your saved data to any server.
                            </p>
                            <p>
                                We fetch real-time BTC prices from public APIs (CoinGecko).
                                No personal information is transmitted.
                            </p>
                        </div>
                    </div>

                    {/* Version Info */}
                    <div className="text-center text-muted mt-lg">
                        <p style={{ fontSize: '0.875rem' }}>
                            Bitcoin Value Lens v1.0
                        </p>
                        <p style={{ fontSize: '0.875rem' }}>
                            Built with Next.js • Powered by CoinGecko
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
