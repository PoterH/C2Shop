import React, { createContext, useContext } from 'react';

// The store shows every price in Brazilian reais, in all four languages. There is no currency conversion.
export type CurrencyCode = 'BRL';

export interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  name: string;
  country: string;
  locale: string;
  decimals: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  BRL: {
    code: 'BRL',
    symbol: 'R$',
    name: 'Real Brasileiro',
    country: 'Brasil (R$)',
    locale: 'pt-BR',
    decimals: 2,
  },
};

interface CurrencyContextType {
  currency: CurrencyCode;
  currencyInfo: CurrencyInfo;
  formatPrice: (amountBRL: number) => string;
}

const formatPrice = (amountBRL: number): string =>
  amountBRL.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const value: CurrencyContextType = { currency: 'BRL', currencyInfo: CURRENCIES.BRL, formatPrice };

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
);

export const useCurrency = (): CurrencyContextType => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return ctx;
};
