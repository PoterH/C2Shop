import { useDeferredValue, useId, useMemo, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchProducts } from '../utils/productSearch';

/** Live suggestions for a search box: results while typing, arrow keys and the combobox attributes. */
export function useSearchSuggestions(query: string, limit: number, onPick: () => void) {
  const navigate = useNavigate();
  const listId = useId();
  const deferred = useDeferredValue(query);
  const [selection, setSelection] = useState({ query: '', index: -1 });

  const result = useMemo(() => (deferred.trim().length >= 2 ? searchProducts(deferred) : undefined), [deferred]);
  const items = useMemo(() => result?.products.slice(0, limit) ?? [], [result, limit]);
  // A new query starts with nothing selected.
  const active = selection.query === query && selection.index < items.length ? selection.index : -1;

  const pick = (slug: string) => {
    onPick();
    navigate(`/produto/${slug}`);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!items.length || event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = active + step;
      setSelection({ query, index: next >= items.length ? -1 : next < -1 ? items.length - 1 : next });
    } else if (event.key === 'Enter' && active >= 0) {
      event.preventDefault();
      pick(items[active].slug);
    }
  };

  return {
    result,
    items,
    active,
    listId,
    pick,
    inputProps: {
      onKeyDown,
      role: 'combobox' as const,
      autoComplete: 'off',
      'aria-autocomplete': 'list' as const,
      'aria-expanded': items.length > 0,
      'aria-controls': items.length > 0 ? listId : undefined,
      'aria-activedescendant': active >= 0 ? `${listId}-${active}` : undefined,
    },
  };
}

export type SearchSuggestionsState = ReturnType<typeof useSearchSuggestions>;
