// OCR text processing using Tesseract.js

import { createWorker, type Worker } from 'tesseract.js';
import { detectPricesFromText } from './currency-detector';
import type { DetectedPrice } from './types';

let worker: Worker | null = null;

/**
 * Initialize Tesseract worker
 */
async function initWorker(): Promise<Worker> {
    if (worker) return worker;

    worker = await createWorker('eng');
    return worker;
}

/**
 * Process image and extract text using OCR
 */
export async function extractTextFromImage(imageFile: File): Promise<string> {
    const w = await initWorker();

    const { data: { text } } = await w.recognize(imageFile);
    return text;
}

/**
 * Detect prices from image using OCR
 */
export async function detectPricesFromImage(
    imageFile: File,
    onProgress?: (progress: number) => void
): Promise<DetectedPrice[]> {
    try {
        const w = await initWorker();

        const { data: { text } } = await w.recognize(imageFile, {
            logger: (m) => {
                if (m.status === 'recognizing text' && onProgress) {
                    onProgress(m.progress);
                }
            },
        });

        // Extract prices from the OCR text
        const prices = detectPricesFromText(text);
        return prices;
    } catch (error) {
        console.error('OCR error:', error);
        throw new Error('Failed to process image. Please try again.');
    }
}

/**
 * Cleanup worker
 */
export async function terminateWorker(): Promise<void> {
    if (worker) {
        await worker.terminate();
        worker = null;
    }
}
