import { products, type Product } from '../data/products';
import { reviewsData } from '../data/reviews';
import { SEARCH_ALIASES, SEARCH_BRANDS, SEARCH_STOPWORDS } from '../data/searchAliases';

// Typo-tolerant catalog search. Every query word is compared with every word known about a product:
// exact, prefix, joined/split words ("auto cad"), sound ("fotoxop") and typing mistakes ("autcad").
// Rare words weigh more than common ones, so "photoshop windows" is about Photoshop, not Windows.

export interface SearchResult {
  products: Product[];
  /** What the shopper most likely meant, when the spelling was corrected. */
  corrected?: string;
  /** match: good results. approximate: nothing matched well, these are the closest. popular: no clue at all. */
  quality: 'match' | 'approximate' | 'popular';
}

/* ------------------------------ text ------------------------------ */

export const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' e ')
    .replace(/\+/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b([a-z]{3,})(\d{2,})\b/g, '$1 $2')
    .trim();

const tokenize = (value: string) => normalizeText(value).split(' ').filter(Boolean);
const isNumeric = (token: string) => /^\d+[a-z]?$/.test(token);

/** Rough Brazilian-Portuguese sound of a word, so spelling by ear still matches. */
const soundOf = (word: string) =>
  word
    .replace(/igh/g, 'ai')
    .replace(/oo/g, 'u')
    .replace(/ph/g, 'f')
    .replace(/sch|sh|ch/g, 'x')
    .replace(/th/g, 't')
    .replace(/qu|ck|k/g, 'c')
    .replace(/y/g, 'i')
    .replace(/w/g, 'u')
    .replace(/c(?=[ei])/g, 's')
    .replace(/g(?=[ei])/g, 'j')
    .replace(/z/g, 's')
    .replace(/h/g, '')
    .replace(/n(?=[pb])/g, 'm')
    .replace(/l(?=[^aeiou]|$)/g, 'u')
    .replace(/(.)\1+/g, '$1')
    .replace(/([bcdfgjlmnprstvx])[ei]$/, '$1');

/* ---------------------------- distance ---------------------------- */

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const keyPosition = new Map<string, [number, number]>();
KEY_ROWS.forEach((row, y) => [...row].forEach((key, x) => keyPosition.set(key, [x + y * 0.5, y])));

const VOWELS = new Set('aeiou');

const substitutionCost = (a: string, b: string) => {
  if (a === b) return 0;
  if (VOWELS.has(a) && VOWELS.has(b)) return 0.7;
  const pa = keyPosition.get(a);
  const pb = keyPosition.get(b);
  return pa && pb && Math.abs(pa[0] - pb[0]) <= 1.1 && Math.abs(pa[1] - pb[1]) <= 1 ? 0.7 : 1;
};

/** Damerau-Levenshtein where the usual slips (neighbour key, swapped or doubled letter) cost less. */
const editDistance = (a: string, b: string, limit: number): number => {
  if (Math.abs(a.length - b.length) > limit * 2.5) return Infinity;
  let before: number[] = [];
  let previous: number[] = [0];
  const gap = (word: string, index: number) => (index > 0 && word[index] === word[index - 1] ? 0.4 : 1);
  for (let j = 0; j < b.length; j++) previous[j + 1] = previous[j] + gap(b, j);
  for (let i = 0; i < a.length; i++) {
    const row = [previous[0] + gap(a, i)];
    let best = row[0];
    for (let j = 0; j < b.length; j++) {
      let cost = Math.min(previous[j + 1] + gap(a, i), row[j] + gap(b, j), previous[j] + substitutionCost(a[i], b[j]));
      if (i > 0 && j > 0 && a[i] === b[j - 1] && a[i - 1] === b[j]) cost = Math.min(cost, before[j - 1] + 0.7);
      row.push(cost);
      best = Math.min(best, cost);
    }
    if (best > limit + 1) return Infinity;
    before = previous;
    previous = row;
  }
  return previous[b.length];
};

/** How many mistakes a word of this length may carry. */
const mistakesAllowed = (length: number) =>
  length <= 2 ? 0 : length === 3 ? 0.7 : length === 4 ? 1 : length === 5 ? 1.5 : length <= 7 ? 2 : length <= 10 ? 2.7 : 3.4;

const typoScore = (query: string, word: string): number => {
  const allowed = mistakesAllowed(Math.min(query.length, word.length));
  if (!allowed) return 0;
  const distance = editDistance(query, word, allowed) + (query[0] === word[0] ? 0 : 0.35);
  return distance > allowed ? 0 : 0.92 - 0.32 * (distance / allowed);
};

const isSubsequence = (short: string, long: string) => {
  let at = 0;
  for (const letter of long) if (letter === short[at]) at++;
  return at === short.length;
};

interface WordMatch {
  score: number;
  /** True when the word had to be corrected to match. */
  fuzzy: boolean;
}

const NO_MATCH: WordMatch = { score: 0, fuzzy: false };

const matchWord = (query: string, word: string): WordMatch => {
  if (query === word) return { score: 1, fuzzy: false };
  if (isNumeric(query) || isNumeric(word)) {
    return query.length >= 2 && word.startsWith(query) ? { score: 0.75, fuzzy: false } : NO_MATCH;
  }
  if (query.length >= 2 && word.startsWith(query)) return { score: 0.82 + 0.15 * (query.length / word.length), fuzzy: false };
  if (query.length >= 3 && word.includes(query)) return { score: 0.6 + 0.1 * (query.length / word.length), fuzzy: false };
  if (query.length < 3 || word.length < 3) return NO_MATCH;
  // Typed without vowels ("skt", "phtshp").
  if (query[0] === word[0] && !/[aeiou]/.test(query) && isSubsequence(query, word)) return { score: 0.7, fuzzy: true };

  let score = typoScore(query, word);
  const querySound = soundOf(query);
  const wordSound = soundOf(word);
  if (querySound.length >= 3 && wordSound.length >= 3) {
    score = Math.max(score, querySound === wordSound ? 0.9 : typoScore(querySound, wordSound) * 0.96);
  }
  // Still typing a misspelled word: compare with the beginning of the longer word.
  if (query.length >= 4 && word.length > query.length + 1) {
    const start = Math.max(typoScore(query, word.slice(0, query.length)), typoScore(query, word.slice(0, query.length + 1)));
    score = Math.max(score, start * (0.78 + 0.15 * (query.length / word.length)));
  }
  return score ? { score, fuzzy: true } : NO_MATCH;
};

/* ------------------------------ index ------------------------------ */

const WEIGHT = { name: 1, alias: 0.95, brand: 0.85, edition: 0.7, keyword: 0.55, platform: 0.5, category: 0.4, text: 0.25 };

interface IndexedProduct {
  product: Product;
  words: Map<string, number>;
  /** Words that make up the name, without the maker. */
  nameWords: string[];
  popularity: number;
}

const MAKERS = new Set(['adobe', 'autodesk', 'microsoft', 'wondershare', 'graphisoft', 'chaos', 'altoqi']);
const EDITION_WORDS = new Set(['professional', 'plus', 'ltsc', 'dc', 'premium', 'suite']);
const displayWord = new Map<string, string>();

const indexProduct = (product: Product): IndexedProduct => {
  const words = new Map<string, number>();
  const put = (word: string, weight: number) => {
    if (word && weight > (words.get(word) ?? 0)) words.set(word, weight);
  };
  // loose: how much a word of a longer phrase keeps of its weight when found alone.
  const add = (value: string, weight: number, joinPairs = false, loose = 1) => {
    const list = tokenize(value);
    list.forEach((word, index) => {
      put(word, list.length > 1 ? weight * loose : weight);
      if (joinPairs && index > 0) put(list[index - 1] + word, weight * 0.98);
    });
  };

  // "(Windows)" in a name says which platform it is for; it is not what the product is called.
  const plainName = product.name.replace(/\((Windows|macOS)\)/gi, '');
  plainName.split(/\s+/).forEach((word) => {
    const key = normalizeText(word);
    if (key && !key.includes(' ') && !displayWord.has(key)) displayWord.set(key, word.replace(/[()]/g, ''));
  });
  add(plainName, WEIGHT.name, true);
  (SEARCH_ALIASES[product.id] ?? []).forEach((alias) => add(alias, WEIGHT.alias, true, 0.82));
  add(SEARCH_BRANDS[product.id] ?? '', WEIGHT.brand, true);
  add(product.version, WEIGHT.edition);
  (product.licenseOptions ?? []).forEach((option) => add(option.label.replace(/\b(Windows|macOS)\b/g, ''), WEIGHT.edition));
  (product.keywords ?? []).forEach((keyword) => add(keyword, WEIGHT.keyword, true));
  add(product.compatibility, WEIGHT.platform);
  if (product.compatibility.includes('macOS')) ['mac', 'apple', 'macbook', 'imac'].forEach((word) => put(word, WEIGHT.platform));
  if (product.compatibility.includes('Windows')) ['pc', 'win'].forEach((word) => put(word, WEIGHT.platform));
  add(product.category, WEIGHT.category);
  add(product.description, WEIGHT.text);
  product.features.forEach((feature) => add(feature, WEIGHT.text));
  SEARCH_STOPWORDS.forEach((word) => words.delete(word));

  return {
    product,
    words,
    nameWords: tokenize(plainName).filter((word) => !MAKERS.has(word) && !EDITION_WORDS.has(word) && !isNumeric(word) && !SEARCH_STOPWORDS.has(word)),
    popularity: Math.log1p(reviewsData[product.id]?.length ?? 0),
  };
};

let indexCache: IndexedProduct[] | undefined;
const getIndex = () => (indexCache ??= products.filter((product) => !product.isSubscription).map(indexProduct));

/* ------------------------------ search ------------------------------ */

interface TokenMatch extends WordMatch {
  word: string;
}

const EMPTY: TokenMatch = { ...NO_MATCH, word: '' };

const buildMatcher = () => {
  const cache = new Map<string, WordMatch>();
  return (token: string, entry: IndexedProduct): TokenMatch => {
    let best = EMPTY;
    for (const [word, weight] of entry.words) {
      if (weight <= best.score) continue;
      const key = `${token} ${word}`;
      let match = cache.get(key);
      if (!match) cache.set(key, (match = matchWord(token, word)));
      // Long texts only count when the word is really there, otherwise anything resembles something.
      if (match.fuzzy && weight < WEIGHT.keyword) continue;
      const score = match.score * weight;
      if (score > best.score) best = { score, fuzzy: match.fuzzy, word };
    }
    return best;
  };
};

const bigrams = (value: string) => {
  const set = new Set<string>();
  for (let i = 0; i < value.length - 1; i++) set.add(value.slice(i, i + 2));
  return set;
};

const resemblance = (a: string, b: string) => {
  const left = bigrams(a);
  const right = bigrams(b);
  let shared = 0;
  left.forEach((pair) => { if (right.has(pair)) shared++; });
  return left.size + right.size ? (2 * shared) / (left.size + right.size) : 0;
};

const byPopularity = (a: IndexedProduct, b: IndexedProduct) => b.popularity - a.popularity;

const closest = (compact: string): SearchResult => {
  const scored = getIndex()
    .map((entry) => {
      let score = 0;
      for (const [word, weight] of entry.words) {
        if (weight < WEIGHT.keyword || isNumeric(word)) continue;
        score = Math.max(score, resemblance(compact, word), resemblance(soundOf(compact), soundOf(word)) * 0.95);
      }
      return { entry, score };
    })
    .filter(({ score }) => score >= 0.3)
    .sort((a, b) => b.score - a.score || byPopularity(a.entry, b.entry));
  if (!scored.length) {
    return { products: [...getIndex()].sort(byPopularity).slice(0, 8).map(({ product }) => product), quality: 'popular' };
  }
  const cut = scored[0].score * 0.75;
  return { products: scored.filter(({ score }) => score >= cut).slice(0, 8).map(({ entry }) => entry.product), quality: 'approximate' };
};

const runSearch = (query: string): SearchResult => {
  const all = tokenize(query).slice(0, 10);
  if (!all.length) return query.trim() ? closest('') : { products: [], quality: 'match' };
  const useful = all.filter((token) => !SEARCH_STOPWORDS.has(token));
  const tokens = useful.length ? useful : all;
  const index = getIndex();
  const match = buildMatcher();

  // Every word, and every pair of neighbours joined ("auto cad" → "autocad").
  const singles = tokens.map((token) => index.map((entry) => match(token, entry)));
  const pairs = tokens.slice(1).map((token, i) =>
    index.map((entry) => (isNumeric(token) || isNumeric(tokens[i])
      // Numbers only join when the result is a known word ("geo 5", "3 ds").
      ? (entry.words.has(tokens[i] + token) ? { score: entry.words.get(tokens[i] + token)!, fuzzy: false, word: tokens[i] + token } : EMPTY)
      : match(tokens[i] + token, entry))));

  // A word found in few products says more than one found in all of them.
  const importance = singles.map((row) => {
    const best = Math.max(...row.map(({ score }) => score));
    if (best < 0.2) return 0.6;
    const found = row.filter(({ score }) => score >= best * 0.8).length;
    return Math.log(1 + index.length / found) / Math.log(1 + index.length) + 0.15;
  });

  const scored = index.map((entry, p) => {
    // Best way to read the words, alone or joined, from left to right.
    const value: number[] = [0];
    const path: TokenMatch[][] = [[]];
    for (let i = 0; i < tokens.length; i++) {
      const single = singles[i][p];
      value[i + 1] = value[i] + single.score * importance[i];
      path[i + 1] = [...path[i], single];
      if (i === 0) continue;
      const pair = pairs[i - 1][p];
      const joined = value[i - 1] + pair.score * (importance[i - 1] + importance[i]) * (pair.fuzzy ? 0.95 : 1);
      if (joined > value[i + 1]) {
        value[i + 1] = joined;
        path[i + 1] = [...path[i - 1], pair];
      }
    }
    const total = importance.reduce((sum, weight) => sum + weight, 0);
    const matches = path[tokens.length];
    // "autocad" is first of all AutoCAD itself, then AutoCAD Electrical.
    const named = entry.nameWords.filter((word) => matches.some((found) => found.word.includes(word))).length;
    const coverage = entry.nameWords.length ? named / entry.nameWords.length : 0;
    return { entry, score: value[tokens.length] / total + 0.06 * coverage, matches };
  });

  // Practically equal scores are ordered by number of reviews.
  const rank = (score: number) => Math.round(score * 60);
  scored.sort((a, b) => rank(b.score) - rank(a.score) || byPopularity(a.entry, b.entry) || b.score - a.score);
  const top = Math.max(...scored.map(({ score }) => score));
  if (top < 0.34) return closest(tokens.join(''));

  const first = scored[0];
  const wasCorrected = first.matches.some(({ fuzzy }) => fuzzy);
  // With a well-spelled match at hand, look-alikes must come close to it to be shown.
  const kept = scored.filter(({ score, matches }) =>
    score >= Math.max(0.3, top * (!wasCorrected && matches.some(({ fuzzy }) => fuzzy) ? 0.85 : 0.66)));
  const corrected = wasCorrected
    ? first.matches.filter(({ word }) => word).map(({ word }) => displayWord.get(word) ?? word).join(' ')
    : undefined;
  return { products: kept.map(({ entry }) => entry.product), corrected, quality: 'match' };
};

const recent = new Map<string, SearchResult>();

export function searchProducts(query: string): SearchResult {
  const key = query.trim().toLowerCase();
  let result = recent.get(key);
  if (!result) {
    result = runSearch(query);
    if (recent.size > 60) recent.clear();
    recent.set(key, result);
  }
  return result;
}
