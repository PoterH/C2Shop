import { createContext, useContext } from 'react';
import type { CurrencyCode } from './CurrencyContext';
import type { LanguageCode } from '../utils/locale';

export type { LanguageCode } from '../utils/locale';

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  region: string;
  defaultCurrency: CurrencyCode;
}

export const LANGUAGES: Record<LanguageCode, LanguageInfo> = {
  'pt-BR': {
    code: 'pt-BR',
    name: 'Português (Brasil)',
    region: 'Brasil • R$',
    defaultCurrency: 'BRL',
  },
  'en': {
    code: 'en',
    name: 'English',
    region: 'United States • Global ($)',
    defaultCurrency: 'USD',
  },
  'es': {
    code: 'es',
    name: 'Español',
    region: 'Hispanoamérica • España ($)',
    defaultCurrency: 'USD',
  },
  'pt-PT': {
    code: 'pt-PT',
    name: 'Português (Portugal)',
    region: 'Portugal • Europa ($)',
    defaultCurrency: 'USD',
  },
};

interface LanguageContextType {
  language: LanguageCode;
  text: (value: string) => string;
  setLanguage: (lang: LanguageCode) => void;
  languageInfo: LanguageInfo;
  /** Prefixo da subpágina do idioma atual ('' para pt-BR, '/en', '/es', '/pt-pt'). */
  basename: string;
  isInternational: boolean;
  t: (key: string, fallback?: string) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = (): LanguageContextType => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
};
