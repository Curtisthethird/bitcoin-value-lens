// Core TypeScript interfaces and types for Bitcoin Value Lens

export interface SavedItem {
  id: string;
  title: string;
  source_type: 'manual' | 'url' | 'screenshot' | 'quick';
  fiat_currency: string;
  fiat_amount: number;
  btc_amount: number;
  sats_amount: number;
  btc_usd_rate: number;
  timestamp: number;
  notes?: string;
  url?: string;
}

export interface BTCPrice {
  usd: number;
  timestamp: number;
  source: string;
  isFallback?: boolean;
}

export interface DetectedPrice {
  amount: number;
  currency: string;
  confidence: number;
  context?: string;
  position?: number;
}

export interface ConversionResult {
  fiatAmount: number;
  fiatCurrency: string;
  btcAmount: number;
  satsAmount: number;
  btcPrice: number;
  timestamp: number;
  sourceType: SavedItem['source_type'];
  url?: string;
}

export interface AppSettings {
  defaultCurrency: string;
  defaultUnit: 'btc' | 'sats';
  theme: 'light' | 'dark';
}

export const SUPPORTED_CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'MXN', symbol: 'Mex$', name: 'Mexican Peso' },
] as const;

export const SATS_PER_BTC = 100_000_000;
