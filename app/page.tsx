'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ManualEntry from '@/components/ManualEntry';
import URLExtractor from '@/components/URLExtractor';
import ScreenshotUpload from '@/components/ScreenshotUpload';
import QuickConvert from '@/components/QuickConvert';
import { getSettings } from '@/lib/storage';
import type { BTCPrice } from '@/lib/types';

export default function HomePage() {
  const [btcPrice, setBtcPrice] = useState<BTCPrice | null>(null);
  const [lastUpdated, setLastUpdated] = useState('');
  const [activeTab, setActiveTab] = useState<'manual' | 'url' | 'screenshot'>('manual');

  useEffect(() => {
    fetchBTCPrice();
    const interval = setInterval(() => {
      fetchBTCPrice();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (btcPrice) {
      const updateTime = () => {
        const seconds = Math.floor((Date.now() - btcPrice.timestamp) / 1000);
        if (seconds < 60) {
          setLastUpdated(`${seconds}s ago`);
        } else {
          const minutes = Math.floor(seconds / 60);
          setLastUpdated(`${minutes}m ago`);
        }
      };

      updateTime();
      const interval = setInterval(updateTime, 1000);
      return () => clearInterval(interval);
    }
  }, [btcPrice]);

  const fetchBTCPrice = async () => {
    try {
      const res = await fetch('/api/btc-price');
      const data = await res.json();
      setBtcPrice(data);
    } catch (error) {
      console.error('Failed to fetch BTC price:', error);
    }
  };

  return (
    <div className="page">
      <div className="container-narrow">
        {/* Header */}
        <header className="text-center mb-lg">
          <h1 className="fade-in">
            ₿ Bitcoin Value Lens
          </h1>
          <p className="text-muted">
            Convert any price into Bitcoin instantly
          </p>
        </header>

        {/* BTC Price Badge */}
        {btcPrice && (
          <div className="text-center mb-xl fade-in">
            <div className="btc-price-badge" style={{ display: 'inline-flex' }}>
              <span>1 BTC = ${btcPrice.usd.toLocaleString()}</span>
            </div>
            <p className="text-muted mt-sm">
              Updated {lastUpdated}
              {btcPrice.isFallback && (
                <span className="badge badge-warning" style={{ marginLeft: 'var(--space-sm)' }}>
                  Using test data
                </span>
              )}
            </p>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex justify-between mb-xl" style={{ gap: 'var(--space-md)' }}>
          <Link href="/" className="btn btn-primary">
            🏠 Home
          </Link>
          <Link href="/saved" className="btn btn-secondary">
            💾 Saved
          </Link>
          <Link href="/settings" className="btn btn-secondary">
            ⚙️ Settings
          </Link>
        </nav>

        {/* Tabs for input methods */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'manual' ? 'active' : ''}`}
            onClick={() => setActiveTab('manual')}
          >
            Manual
          </button>
          <button
            className={`tab ${activeTab === 'url' ? 'active' : ''}`}
            onClick={() => setActiveTab('url')}
          >
            URL
          </button>
          <button
            className={`tab ${activeTab === 'screenshot' ? 'active' : ''}`}
            onClick={() => setActiveTab('screenshot')}
          >
            Screenshot
          </button>
        </div>

        {/* Tab Content */}
        <div className="section">
          {activeTab === 'manual' && <ManualEntry />}
          {activeTab === 'url' && <URLExtractor />}
          {activeTab === 'screenshot' && <ScreenshotUpload />}
        </div>

        {/* Quick Convert - Always Visible */}
        <div className="section">
          <QuickConvert />
        </div>

        {/* Footer */}
        <footer className="text-center text-muted mt-xl">
          <p style={{ fontSize: '0.875rem' }}>
            🔒 All conversions happen in your browser. We only store what you save.
          </p>
        </footer>
      </div>
    </div>
  );
}
