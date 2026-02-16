import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const EXCHANGE_RATES: Record<string, number> = {
  ZAR: 1.0,
  USD: 0.055,
  EUR: 0.051,
};

interface CurrencyState {
  currency: string;
  setCurrency: (currency: string) => void;
  convertAmount: (amount: number, fromCurrency: string, toCurrency?: string) => number;
  formatCurrency: (amount: number, fromCurrency?: string) => string;
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      currency: 'ZAR',

      setCurrency: (currency: string) => {
        set({ currency });
      },

      convertAmount: (amount: number, fromCurrency: string, toCurrency?: string) => {
        const targetCurrency = toCurrency || get().currency;
        
        if (fromCurrency === targetCurrency) {
          return amount;
        }

        const zarAmount = amount / (EXCHANGE_RATES[fromCurrency] || 1);
        const convertedAmount = zarAmount * (EXCHANGE_RATES[targetCurrency] || 1);
        
        return convertedAmount;
      },

      formatCurrency: (amount: number, fromCurrency?: string) => {
        const { currency, convertAmount } = get();
        const sourceCurrency = fromCurrency || 'ZAR';
        const convertedAmount = convertAmount(amount, sourceCurrency, currency);
        
        const currencyCodes: Record<string, string> = {
          ZAR: 'en-ZA',
          USD: 'en-US',
          EUR: 'de-DE',
        };

        const currencySymbols: Record<string, string> = {
          ZAR: 'ZAR',
          USD: 'USD',
          EUR: 'EUR',
        };

        return new Intl.NumberFormat(currencyCodes[currency] || 'en-ZA', {
          style: 'currency',
          currency: currencySymbols[currency] || 'ZAR',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(convertedAmount);
      },
    }),
    {
      name: 'currency-storage',
    }
  )
);

