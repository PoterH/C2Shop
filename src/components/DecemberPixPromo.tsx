import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, Volume2, VolumeX, X } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { playCoin, playGiftOpen, playTabChime, promoSoundMuted, setPromoSoundMuted } from '../utils/promoSound';
import './DecemberPixPromo.css';

/*
 * December promotion: 5% off any Pix purchase.
 * Nothing opens by itself: a gift tab waits on the left edge and rings once per visit (as soon as the
 * browser allows sound). Clicking it opens the pop-up.
 * Shown only in December, to visitors paying in reais, and never during payment.
 */

const SEEN_KEY = 'c2_dez_pix_seen';
const HIDDEN_ON = ['/checkout', '/pagamento-cartao', '/obrigado'];

const COPY = {
  pt: {
    eyebrow: 'Presente de dezembro',
    titleA: 'de desconto em',
    titleB: 'qualquer compra no Pix',
    body: 'Vale para todos os softwares da loja. Escolha Pix no pagamento e os 5% já saem do total, sem cupom.',
    facts: ['Todos os softwares', 'Desconto automático', 'Aprovação na hora'],
    cta: 'Escolher meu software',
    later: 'Agora não',
    close: 'Fechar',
    soundOn: 'Ligar o som',
    soundOff: 'Desligar o som',
    replay: 'Abrir o presente de novo',
    tab: 'Abrir o presente: 5% de desconto no Pix',
    tabTag: 'OFF',
    days: (n: number) => (n <= 1 ? 'Último dia' : `Faltam ${n} dias`),
  },
  en: {
    eyebrow: 'December gift',
    titleA: 'off',
    titleB: 'any purchase paid with Pix',
    body: 'Valid on every software in the store. Choose Pix at checkout and the 5% comes off the total, no coupon needed.',
    facts: ['Every software', 'Automatic discount', 'Instant approval'],
    cta: 'Choose my software',
    later: 'Not now',
    close: 'Close',
    soundOn: 'Turn sound on',
    soundOff: 'Turn sound off',
    replay: 'Open the gift again',
    tab: 'Open the gift: 5% off with Pix',
    tabTag: 'OFF',
    days: (n: number) => (n <= 1 ? 'Last day' : `${n} days left`),
  },
  es: {
    eyebrow: 'Regalo de diciembre',
    titleA: 'de descuento en',
    titleB: 'cualquier compra con Pix',
    body: 'Vale para todos los softwares de la tienda. Elige Pix al pagar y el 5% sale del total, sin cupón.',
    facts: ['Todos los softwares', 'Descuento automático', 'Aprobación al instante'],
    cta: 'Elegir mi software',
    later: 'Ahora no',
    close: 'Cerrar',
    soundOn: 'Activar sonido',
    soundOff: 'Desactivar sonido',
    replay: 'Abrir el regalo otra vez',
    tab: 'Abrir el regalo: 5% de descuento con Pix',
    tabTag: 'OFF',
    days: (n: number) => (n <= 1 ? 'Último día' : `Faltan ${n} días`),
  },
};

const daysLeft = (now: Date) => Math.max(1, Math.ceil((new Date(now.getFullYear(), 11, 31, 23, 59, 59).getTime() - now.getTime()) / 86_400_000));
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function readSeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}
function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* the tab still appears for this page */
  }
}

/** The gift box. The lid is its own group so it can lift. */
export function GiftBox({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-red`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff5a6a" />
          <stop offset=".45" stopColor="#e0213d" />
          <stop offset="1" stopColor="#8f0d25" />
        </linearGradient>
        <linearGradient id={`${id}-lid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff6b78" />
          <stop offset="1" stopColor="#c8152f" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff4c4" />
          <stop offset=".4" stopColor="#f6c84c" />
          <stop offset=".75" stopColor="#e0a21d" />
          <stop offset="1" stopColor="#a86a07" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff7d1" />
          <stop offset=".5" stopColor="#ffd45c" stopOpacity=".8" />
          <stop offset="1" stopColor="#ffb300" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="gift-glow" cx="60" cy="57" rx="40" ry="16" fill={`url(#${id}-glow)`} />
      <g className="gift-body">
        <rect x="22" y="56" width="76" height="56" rx="7" fill={`url(#${id}-red)`} />
        <rect x="22" y="56" width="76" height="9" fill="#000" opacity=".18" />
        <rect x="74" y="56" width="24" height="56" rx="7" fill="#000" opacity=".12" />
        <rect x="53" y="56" width="14" height="56" fill={`url(#${id}-gold)`} />
        <rect x="55" y="56" width="3" height="56" fill="#fff" opacity=".45" />
        <path d="M28 66v38" stroke="#fff" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g className="gift-lid">
        <path d="M60 41C51 26 34 21 31 30c-3 9 14 12 29 11Z" fill={`url(#${id}-gold)`} />
        <path d="M60 41c9-15 26-20 29-11 3 9-14 12-29 11Z" fill={`url(#${id}-gold)`} />
        <path d="M59 40C52 30 41 27 38 31c-2 4 9 8 21 9Z" fill="#9c6206" opacity=".35" />
        <path d="M61 40c7-10 18-13 21-9 2 4-9 8-21 9Z" fill="#9c6206" opacity=".35" />
        <rect x="14" y="40" width="92" height="20" rx="6" fill={`url(#${id}-lid)`} />
        <rect x="14" y="54" width="92" height="6" rx="3" fill="#000" opacity=".14" />
        <rect x="53" y="40" width="14" height="20" fill={`url(#${id}-gold)`} />
        <rect x="18" y="43" width="32" height="3" rx="1.5" fill="#fff" opacity=".45" />
        <rect x="53.5" y="34" width="13" height="10" rx="4" fill={`url(#${id}-gold)`} />
        <rect x="55.5" y="35.5" width="5" height="2.5" rx="1.2" fill="#fff" opacity=".7" />
      </g>
    </svg>
  );
}

function PixMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        fill="#32BCAD"
        d="M5.283 18.36a3.505 3.505 0 0 0 2.493-1.032l3.6-3.6a.684.684 0 0 1 .946 0l3.613 3.613a3.504 3.504 0 0 0 2.493 1.032h.71l-4.56 4.56a3.647 3.647 0 0 1-5.156 0L4.85 18.36ZM18.428 5.627a3.505 3.505 0 0 0-2.493 1.032l-3.613 3.614a.67.67 0 0 1-.946 0l-3.6-3.6A3.505 3.505 0 0 0 5.283 5.64h-.434l4.573-4.572a3.646 3.646 0 0 1 5.156 0l4.559 4.559ZM1.068 9.422 3.79 6.699h1.492a2.483 2.483 0 0 1 1.744.722l3.6 3.6a1.73 1.73 0 0 0 2.443 0l3.614-3.613a2.482 2.482 0 0 1 1.744-.723h1.767l2.737 2.737a3.646 3.646 0 0 1 0 5.156l-2.736 2.736h-1.768a2.482 2.482 0 0 1-1.744-.722l-3.613-3.613a1.77 1.77 0 0 0-2.444 0l-3.6 3.6a2.483 2.483 0 0 1-1.744.722H3.791l-2.723-2.723a3.646 3.646 0 0 1 0-5.156"
      />
    </svg>
  );
}

const CONFETTI = ['#ffd45c', '#fff3c2', '#ff4d63', '#2fd08a', '#32BCAD', '#ffffff', '#4f9bff'];

/** Throws confetti out of the box, falling with gravity. */
function burst(stage: HTMLElement | null) {
  if (!stage || reducedMotion()) return;
  const layer = document.createElement('div');
  layer.className = 'dez-confetti';
  stage.appendChild(layer);
  const pieces = 64;
  for (let i = 0; i < pieces; i++) {
    const piece = document.createElement('i');
    const shape = i % 3;
    piece.style.background = CONFETTI[i % CONFETTI.length];
    if (shape === 1) piece.style.borderRadius = '50%';
    if (shape === 2) {
      piece.style.width = '4px';
      piece.style.height = '14px';
    }
    layer.appendChild(piece);
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.25;
    const speed = 150 + Math.random() * 190;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed;
    const spin = (Math.random() - 0.5) * 1080;
    const fall = 260 + Math.random() * 160;
    const frames: Keyframe[] = [];
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      frames.push({
        transform: `translate(${dx * t}px, ${dy * t + fall * t * t}px) rotate(${spin * t}deg) scale(${1 - t * 0.35})`,
        opacity: t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25,
      });
    }
    piece.animate(frames, { duration: 1500 + Math.random() * 700, delay: Math.random() * 90, easing: 'cubic-bezier(.15,.6,.4,1)', fill: 'forwards' });
  }
  window.setTimeout(() => layer.remove(), 2600);
}

export function DecemberPixPromo() {
  const { currency } = useCurrency();
  const { language } = useLanguage();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const copy = COPY[language as keyof typeof COPY] ?? COPY.pt;

  const [now] = useState(() => new Date());
  const active = now.getMonth() === 11 && currency === 'BRL' && !HIDDEN_ON.some((path) => pathname.startsWith(path));

  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [opened, setOpened] = useState(false);
  const [ringing, setRinging] = useState(false);
  const rung = useRef(false);
  const [muted, setMuted] = useState(promoSoundMuted);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // The gift shakes, then the lid flies off with confetti and the sound.
  const reveal = useCallback(() => {
    setOpened(false);
    later(() => {
      setOpened(true);
      burst(stageRef.current);
      void playGiftOpen();
    }, reducedMotion() ? 0 : 720);
  }, []);

  const show = useCallback(() => {
    setClosing(false);
    setOpen(true);
    rung.current = true;
    markSeen();
    reveal();
  }, [reveal]);

  // The tab rings once per visit. Browsers mute a page until its first click or key,
  // so if the first try is refused it rings again on that first touch of the page.
  useEffect(() => {
    if (!active || readSeen()) return;
    let stopped = false;
    const ring = async (event?: Event) => {
      if (stopped || rung.current) return;
      // A first click on the gift itself opens the pop-up, which has its own sound.
      if (event?.target instanceof Element && event.target.closest('.dez-tab')) return;
      if (!(await playTabChime()) || stopped || rung.current) return;
      rung.current = true;
      markSeen();
      setRinging(true);
      window.setTimeout(() => setRinging(false), 1400);
    };
    const timer = window.setTimeout(ring, 1200);
    window.addEventListener('pointerdown', ring, true);
    window.addEventListener('keydown', ring, true);
    return () => {
      stopped = true;
      clearTimeout(timer);
      window.removeEventListener('pointerdown', ring, true);
      window.removeEventListener('keydown', ring, true);
    };
  }, [active]);

  const close = useCallback((after?: () => void) => {
    setClosing(true);
    later(() => {
      setOpen(false);
      setClosing(false);
      setOpened(false);
      after?.();
    }, reducedMotion() ? 0 : 260);
  }, []);

  // Keyboard: Escape closes, Tab stays inside, the page behind does not scroll.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    ctaRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const items = [...dialogRef.current.querySelectorAll<HTMLElement>('button, a[href]')].filter((el) => !el.hasAttribute('disabled'));
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      root.style.overflow = overflow;
      // Back to what had the focus before, else to the gift tab that has just appeared.
      requestAnimationFrame(() => (previous && previous !== document.body && previous.isConnected ? previous : document.querySelector<HTMLElement>('.dez-tab'))?.focus({ preventScroll: true }));
    };
  }, [open, close]);

  if (!active) return null;

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setPromoSoundMuted(next);
    if (!next) void playGiftOpen();
  };

  const choose = () => {
    void playCoin();
    close(() => navigate('/catalogo'));
  };

  const days = daysLeft(now);

  return createPortal(
    <>
      {!open && (
        <button type="button" className="dez-tab" data-ring={ringing || undefined} onClick={show} aria-label={copy.tab}>
          <span className="dez-tab-halo" aria-hidden="true" />
          <span className="dez-tab-gift" aria-hidden="true">
            <GiftBox className="dez-tab-svg" />
            <i className="dez-spark s1" />
            <i className="dez-spark s2" />
            <i className="dez-spark s3" />
          </span>
          <span className="dez-tab-label" aria-hidden="true">
            <strong>5%</strong>
            <span>{copy.tabTag}</span>
          </span>
        </button>
      )}

      {open && (
        <div className="dez-overlay" data-closing={closing || undefined} onMouseDown={(event) => event.target === event.currentTarget && close()}>
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="dez-title" aria-describedby="dez-body" className="dez-card">
            <div className="dez-snow" aria-hidden="true">
              {Array.from({ length: 18 }, (_, i) => (
                <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-i * 0.9}s`, animationDuration: `${7 + (i % 5)}s`, opacity: 0.25 + (i % 4) * 0.15 }} />
              ))}
            </div>

            <div className="dez-actions-top">
              <button type="button" className="dez-icon-btn" onClick={toggleSound} aria-label={muted ? copy.soundOn : copy.soundOff} aria-pressed={!muted}>
                {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <button type="button" className="dez-icon-btn" onClick={() => close()} aria-label={copy.close}>
                <X size={20} />
              </button>
            </div>

            <div ref={stageRef} className="dez-stage" data-open={opened || undefined}>
              <div className="dez-rays" aria-hidden="true" />
              <div className="dez-big" aria-hidden="true">
                <span className="dez-big-num">5</span>
                <span className="dez-big-pct">%</span>
                <span className="dez-big-off">OFF</span>
              </div>
              <button type="button" className="dez-gift-btn" onClick={reveal} aria-label={copy.replay}>
                <GiftBox className="dez-gift" />
              </button>
              <div className="dez-floor" aria-hidden="true" />
            </div>

            <div className="dez-content">
              <p className="dez-eyebrow">
                <PixMark className="h-4 w-4" />
                {copy.eyebrow}
                <span className="dez-days">{copy.days(days)}</span>
              </p>
              <h2 id="dez-title" className="dez-title">
                <span className="dez-gold">5%</span> {copy.titleA}
                <br />
                {copy.titleB}
              </h2>
              <p id="dez-body" className="dez-body">
                {copy.body}
              </p>
              <ul className="dez-facts">
                {copy.facts.map((fact) => (
                  <li key={fact}>
                    <Check size={14} strokeWidth={3} aria-hidden="true" />
                    {fact}
                  </li>
                ))}
              </ul>
              <div className="dez-buttons">
                <button ref={ctaRef} type="button" className="dez-cta" onClick={choose}>
                  <span>{copy.cta}</span>
                </button>
                <button type="button" className="dez-later" onClick={() => close()}>
                  {copy.later}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>,
    document.body,
  );
}
