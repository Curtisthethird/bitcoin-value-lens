// localStorage wrapper for saved items and settings

import type { SavedItem, AppSettings } from './types';

const STORAGE_KEYS = {
    SAVED_ITEMS: 'btc-lens-saved-items',
    SETTINGS: 'btc-lens-settings',
} as const;

const DEFAULT_SETTINGS: AppSettings = {
    defaultCurrency: 'USD',
    defaultUnit: 'sats',
    theme: 'dark',
};

/**
 * Save a conversion to localStorage
 */
export function saveItem(item: SavedItem): void {
    const items = getSavedItems();
    items.unshift(item); // Add to beginning
    localStorage.setItem(STORAGE_KEYS.SAVED_ITEMS, JSON.stringify(items));
}

/**
 * Get all saved items
 */
export function getSavedItems(): SavedItem[] {
    if (typeof window === 'undefined') return [];

    const stored = localStorage.getItem(STORAGE_KEYS.SAVED_ITEMS);
    if (!stored) return [];

    try {
        return JSON.parse(stored) as SavedItem[];
    } catch {
        return [];
    }
}

/**
 * Delete a saved item by ID
 */
export function deleteItem(id: string): void {
    const items = getSavedItems();
    const filtered = items.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.SAVED_ITEMS, JSON.stringify(filtered));
}

/**
 * Update a saved item
 */
export function updateItem(id: string, updates: Partial<SavedItem>): void {
    const items = getSavedItems();
    const index = items.findIndex(item => item.id === id);

    if (index !== -1) {
        items[index] = { ...items[index], ...updates };
        localStorage.setItem(STORAGE_KEYS.SAVED_ITEMS, JSON.stringify(items));
    }
}

/**
 * Get app settings
 */
export function getSettings(): AppSettings {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;

    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!stored) return DEFAULT_SETTINGS;

    try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    } catch {
        return DEFAULT_SETTINGS;
    }
}

/**
 * Update app settings
 */
export function updateSettings(updates: Partial<AppSettings>): void {
    const current = getSettings();
    const updated = { ...current, ...updates };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
}

/**
 * Generate a unique ID for saved items
 */
export function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
