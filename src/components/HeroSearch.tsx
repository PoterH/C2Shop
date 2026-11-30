import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { SearchSuggestions } from './SearchSuggestions';
import { useSearchSuggestions } from '../hooks/useSearchSuggestions';
import { useLanguage } from '../context/LanguageContext';
import { useText } from '../hooks/useText';

/** Home hero search. The suggestions are drawn over the page because the hero clips its content. */
export function HeroSearch() {
  const localize = useText();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [box, setBox] = useState({ top: 0, left: 0, width: 0 });
  const suggestions = useSearchSuggestions(query, 5, () => setFocused(false));
  const open = focused && suggestions.items.length > 0;

  useEffect(() => {
    if (!open) return;
    const place = () => {
      const rect = formRef.current?.getBoundingClientRect();
      if (rect) setBox({ top: rect.bottom + window.scrollY + 8, left: rect.left + window.scrollX, width: rect.width });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open]);

  const viewAll = () => {
    const value = query.trim();
    setFocused(false);
    navigate(value ? `/catalogo?q=${encodeURIComponent(value)}` : '/catalogo');
  };

  return (
    <>
      <form
        ref={formRef}
        role="search"
        aria-label={localize('Pesquisar softwares')}
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          viewAll();
        }}
        className="flex items-center gap-2 rounded-control bg-white p-2 pl-4 sm:pl-5 border border-sky-200/80 shadow-[0_4px_16px_rgba(15,23,42,0.12)] focus-within:ring-4 focus-within:ring-action-primary/25 focus-within:border-action-primary transition-shadow"
      >
        <Search className="w-5 h-5 text-action-primary shrink-0" aria-hidden="true" />
        <label htmlFor="hero-software-search" className="sr-only">{localize('Qual software você procura?')}</label>
        <input
          id="hero-software-search"
          type="search"
          value={query}
          {...suggestions.inputProps}
          aria-expanded={open}
          onChange={(event) => {
            setQuery(event.target.value);
            setFocused(true);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setFocused(false);
            else suggestions.inputProps.onKeyDown(event);
          }}
          placeholder={localize(language === 'en' ? 'Find your software…' : language === 'es' ? 'Encuentra tu software…' : 'Qual software você procura?')}
          className="w-full min-w-0 bg-transparent py-3 text-base text-slate-900 placeholder:text-slate-400 outline-none"
        />
        <button type="submit" className="shrink-0 rounded-xl bg-action-primary hover:bg-action-primary-hover px-4 sm:px-6 py-3 text-sm sm:text-base font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-primary">
          {localize(language === 'en' ? 'Search' : 'Buscar')}
        </button>
      </form>
      {open && box.width > 0 && createPortal(
        <div style={{ position: 'absolute', top: box.top, left: box.left, width: box.width, zIndex: 40 }}>
          <SearchSuggestions state={suggestions} onViewAll={viewAll} className="rounded-2xl border border-slate-200 bg-white shadow-xl" />
        </div>,
        document.body,
      )}
    </>
  );
}
