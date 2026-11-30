import { ChevronDown } from 'lucide-react';
import { useText } from '../hooks/useText';

/** Small "see all reviews" toggle under the review list. */
export function ReviewsMoreButton({ open, count, onToggle }: { open: boolean; count: number; onToggle: () => void }) {
  const localize = useText();
  return (
    <div className="rv-more-wrap">
      <button
        type="button"
        className="rv-more"
        data-open={open ? 'true' : 'false'}
        aria-expanded={open}
        aria-controls="product-reviews-more"
        onClick={onToggle}
      >
        {open ? localize('Mostrar menos avaliações') : `${localize('Ver todas as avaliações')} (+${count})`}
        <ChevronDown className="rv-more-chevron" aria-hidden="true" />
      </button>
    </div>
  );
}
