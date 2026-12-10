export type LanguageCode = 'pt-BR' | 'es' | 'en' | 'pt-PT';

export function isLanguageCode(value: string | null): value is LanguageCode {
  return value === 'pt-BR' || value === 'en' || value === 'es' || value === 'pt-PT';
}

// Idioma escolhido de propósito no seletor (só o seletor grava esta chave).
const LANGUAGE_KEY = 'c2tech_language';
// País do IP (via /api/geo), guardado por um dia para não consultar a cada página.
const COUNTRY_KEY = 'c2tech_country';
const COUNTRY_TTL_MS = 24 * 60 * 60 * 1000;
const GEO_TIMEOUT_MS = 1500;

const BOT_PATTERN = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegram|lighthouse|headlesschrome|prerender/i;

function savedLanguageChoice(): LanguageCode | null {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    return isLanguageCode(saved) ? saved : null;
  } catch {
    return null;
  }
}

function isBot(): boolean {
  return typeof navigator !== 'undefined' && BOT_PATTERN.test(navigator.userAgent || '');
}

export function getCachedCountry(): string | null {
  try {
    const raw = localStorage.getItem(COUNTRY_KEY);
    if (!raw) return null;
    const { country, at } = JSON.parse(raw) as { country?: string; at?: number };
    if (typeof country !== 'string' || typeof at !== 'number' || Date.now() - at > COUNTRY_TTL_MS) return null;
    return country;
  } catch {
    return null;
  }
}

function cacheCountry(country: string) {
  try {
    localStorage.setItem(COUNTRY_KEY, JSON.stringify({ country, at: Date.now() }));
  } catch { /* Sem armazenamento, consulta de novo na próxima visita. */ }
}

function languageFromBrowser(): LanguageCode {
  if (typeof navigator !== 'undefined') {
    for (const preference of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      const language = (preference || '').toLowerCase();
      if (language === 'en' || language.startsWith('en-')) return 'en';
      if (language === 'es' || language.startsWith('es-')) return 'es';
      if (language === 'pt-pt' || language.startsWith('pt-pt-')) return 'pt-PT';
      if (language === 'pt' || language.startsWith('pt-')) return 'pt-BR';
    }
  }
  return 'pt-BR';
}

/**
 * Ordem: escolha manual no seletor → robôs de busca (pt-BR) → IP do Brasil (pt-BR)
 * → idioma do navegador → pt-BR.
 */
export function detectLanguage(): LanguageCode {
  const saved = savedLanguageChoice();
  if (saved) return saved;
  if (isBot()) return 'pt-BR';
  const country = getCachedCountry();
  if (country === 'BR') return 'pt-BR';
  // País desconhecido (geo falhou/demorou) e o navegador também lista português do Brasil: a loja é brasileira.
  if (!country && browserListsBrazilianPortuguese()) return 'pt-BR';
  return languageFromBrowser();
}

function browserListsBrazilianPortuguese(): boolean {
  if (typeof navigator === 'undefined') return false;
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
  return preferences.some(preference => {
    const language = (preference || '').toLowerCase();
    return language === 'pt' || language === 'pt-br' || language.startsWith('pt-br-');
  });
}

/**
 * Chamado antes do primeiro desenho da página. Só espera o país quando a resposta pode
 * mudar o idioma (sem escolha manual, sem país em cache e navegador fora do português),
 * para um brasileiro com navegador em inglês não ver a loja piscar em inglês/dólar.
 * Se a consulta falhar ou demorar, segue o idioma do navegador.
 */
export async function prepareLocale(): Promise<void> {
  if (savedLanguageChoice() || isBot() || getCachedCountry()) return;
  const lookup = fetchCountry();
  if (languageFromBrowser() !== 'pt-BR') await lookup;
}

async function fetchCountry(): Promise<void> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : undefined;
  const timer = setTimeout(() => controller?.abort(), GEO_TIMEOUT_MS);
  try {
    const response = await fetch('/api/geo', { cache: 'no-store', signal: controller?.signal });
    if (!response.ok) return;
    const data = (await response.json()) as { country?: unknown };
    if (typeof data.country === 'string' && /^[A-Z]{2}$/.test(data.country)) cacheCountry(data.country);
  } catch { /* Geolocalização indisponível: fica o idioma do navegador. */ } finally {
    clearTimeout(timer);
  }
}
