'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import LoadingState from './LoadingState';
import PricePicker from './PricePicker';
import { detectPricesFromImage } from '@/lib/ocr-parser';
import type { DetectedPrice } from '@/lib/types';

export default function ScreenshotUpload() {
    const router = useRouter();
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState('');
    const [detectedPrices, setDetectedPrices] = useState<DetectedPrice[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
            setError('');
        }
    };

    const handleDetect = async () => {
        if (!file) {
            setError('Please select an image');
            return;
        }

        setLoading(true);
        setError('');
        setProgress(0);

        try {
            const prices = await detectPricesFromImage(file, (p) => setProgress(p));

            if (prices.length === 0) {
                setError('No prices detected in image');
            } else if (prices.length === 1) {
                // Auto-convert
                const price = prices[0];
                const params = new URLSearchParams({
                    amount: price.amount.toString(),
                    currency: price.currency,
                    source: 'screenshot',
                });
                router.push(`/result?${params.toString()}`);
            } else {
                // Show picker
                setDetectedPrices(prices);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to process image');
        } finally {
            setLoading(false);
            setProgress(0);
        }
    };

    const handlePriceSelect = (price: DetectedPrice) => {
        const params = new URLSearchParams({
            amount: price.amount.toString(),
            currency: price.currency,
            source: 'screenshot',
        });
        router.push(`/result?${params.toString()}`);
    };

    return (
        <>
            <div className="card">
                <h3>📸 Upload Screenshot</h3>
                <p className="text-muted mb-lg">Upload an image to detect prices using OCR</p>

                <div className="flex flex-col gap-md">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                    />

                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        Choose Image
                    </button>

                    {preview && (
                        <div style={{ maxWidth: '300px', margin: '0 auto' }}>
                            <img
                                src={preview}
                                alt="Preview"
                                style={{ width: '100%', borderRadius: 'var(--radius-md)' }}
                            />
                        </div>
                    )}

                    {file && (
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={handleDetect}
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : 'Detect Price'}
                        </button>
                    )}

                    {loading && <LoadingState type="progress" progress={progress} message="Running OCR..." />}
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
