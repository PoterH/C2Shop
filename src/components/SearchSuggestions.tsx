import { ArrowRight } from 'lucide-react';
import type { SearchSuggestionsState } from '../hooks/useSearchSuggestions';
import { galleryImageSource } from '../data/galleryImages';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { useText } from '../hooks/useText';

const COPY = {
  corrected: { pt: 'Você quis dizer', en: 'Did you mean', es: 'Quisiste decir' },
  approximate: { pt: 'O mais parecido com o que você digitou', en: 'Closest to what you typed', es: 'Lo más parecido a lo que escribiste' },
  popular: { pt: 'Não encontramos esse nome. Veja os mais procurados', en: 'We could not find that name. See the most popular', es: 'No encontramos ese nombre. Mira los más buscados' },
  all: { pt: 'Ver todos os resultados', en: 'See all results', es: 'Ver todos los resultados' },
};

/** Suggestion list under a search box. `onViewAll` opens the full results. */
export function SearchSuggestions({ state, onViewAll, className = '' }: { state: SearchSuggestionsState; onViewAll: () => void; className?: string }) {
  const { result, items, active, listId, pick } = state;
  const { language } = useLanguage();
  const { formatPrice } = useCurrency();
  const localize = useText();
  if (!result || !items.length) return null;

  const copy = (entry: (typeof COPY)['all']) => (language === 'en' ? entry.en : language === 'es' ? entry.es : entry.pt);
  const hint = result.quality !== 'match' ? copy(COPY[result.quality]) : result.corrected ? copy(COPY.corrected) : undefined;

  return (
    <div className={`overflow-hidden text-left ${className}`}>
      {hint && (
        <p className="border-b border-slate-100 px-4 py-2.5 text-xs text-slate-600" aria-live="polite">
          {hint}
          {result.quality === 'match' && <> <strong className="font-semibold text-slate-900">{result.corrected}</strong>?</>}
        </p>
      )}
      <ul id={listId} role="listbox" aria-label={localize('Sugestões')} className="max-h-[min(60vh,420px)] overflow-y-auto overscroll-contain py-1.5">
        {items.map((product, index) => (
          <li
            key={product.id}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={index === active}
            // Keep the focus (and the list) in place until the click arrives.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => pick(product.slug)}
            className={`flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2 transition-colors ${index === active ? 'bg-sky-50' : 'hover:bg-slate-50'}`}
          >
            <img src={galleryImageSource(product.imageUrl || '')} alt="" loading="lazy" decoding="async" className="h-11 w-11 shrink-0 object-contain" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-slate-900">{localize(product.name)}</span>
              <span className="block truncate text-xs text-slate-500">{localize(product.compatibility)}</span>
            </span>
            <span className="shrink-0 text-sm font-bold text-action-primary">{formatPrice(product.price)}</span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={onViewAll}
        className="flex min-h-11 w-full items-center justify-center gap-1.5 border-t border-slate-100 px-4 py-2.5 text-sm font-semibold text-action-primary transition-colors hover:bg-sky-50"
      >
        {copy(COPY.all)}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
