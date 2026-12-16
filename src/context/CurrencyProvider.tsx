import React from 'react';
import { CurrencyContext, currencyValue } from './CurrencyContext';

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CurrencyContext.Provider value={currencyValue}>{children}</CurrencyContext.Provider>
);
