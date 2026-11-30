import { MobileNavigation } from './MobileNavigation';
import { WhatsAppIcon } from './WhatsAppIcon';
import { LearnMoreChevron } from './LearnMoreChevron';
import { useText } from '../hooks/useText';
import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { SearchSuggestions } from './SearchSuggestions';
import { useSearchSuggestions } from '../hooks/useSearchSuggestions';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Search,
  Home as HomeIcon,
  ChevronDown,
  CloudDownload,
  Lock,
  ShoppingCart,
  Compass,
  Video,
  BriefcaseBusiness,
  Ruler,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCurrency, CURRENCIES, type CurrencyCode } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { products } from '../data/products';
import { galleryImageSource } from '../data/galleryImages';
import { catalogLink } from '../data/catalogNavigation';

/* ============================================================================
 * INLINE SVG FLAGS (Brazil | Merged MX+AR+CL+PE | Merged PT+MZ)
 * ========================================================================== */
/** Flag USA for English */
const FlagUSA: React.FC<{ className?: string }> = ({ className = 'w-5 h-3.5' }) => (
  <svg
    viewBox="0 0 28 20"
    className={`inline-block rounded-[2px] shadow-2xs shrink-0 overflow-hidden ${className}`}
    aria-label="United States"
  >
    <rect width="28" height="20" fill="#b22234" />
    <rect y="1.54" width="28" height="1.54" fill="#ffffff" />
    <rect y="4.62" width="28" height="1.54" fill="#ffffff" />
    <rect y="7.7" width="28" height="1.54" fill="#ffffff" />
    <rect y="10.78" width="28" height="1.54" fill="#ffffff" />
    <rect y="13.86" width="28" height="1.54" fill="#ffffff" />
    <rect y="16.94" width="28" height="1.54" fill="#ffffff" />
    <rect width="11.2" height="10.8" fill="#3c3b6e" />
    <circle cx="2.8" cy="2.7" r="0.8" fill="#ffffff" />
    <circle cx="5.6" cy="2.7" r="0.8" fill="#ffffff" />
    <circle cx="8.4" cy="2.7" r="0.8" fill="#ffffff" />
    <circle cx="4.2" cy="5.4" r="0.8" fill="#ffffff" />
    <circle cx="7.0" cy="5.4" r="0.8" fill="#ffffff" />
    <circle cx="2.8" cy="8.1" r="0.8" fill="#ffffff" />
    <circle cx="5.6" cy="8.1" r="0.8" fill="#ffffff" />
    <circle cx="8.4" cy="8.1" r="0.8" fill="#ffffff" />
  </svg>
);

const FlagBrazil: React.FC<{ className?: string }> = ({ className = 'w-5 h-3.5' }) => (
  <svg
    viewBox="0 0 28 20"
    className={`inline-block rounded-[2px] shadow-2xs shrink-0 ${className}`}
    aria-label="Brasil"
  >
    <rect width="28" height="20" fill="#009b3a" />
    <polygon points="14,2.2 25.5,10 14,17.8 2.5,10" fill="#fedf00" />
    <circle cx="14" cy="10" r="4.2" fill="#002776" />
    <path
      d="M10.1,9.2 C12.4,8.2 15.6,8.6 17.9,10.5"
      stroke="#ffffff"
      strokeWidth="1"
      fill="none"
    />
  </svg>
);

/** Merged 4-Country Flag: Mexico (top-left), Argentina (top-right), Chile (bottom-left), Peru (bottom-right) */
const FlagLatamMerged: React.FC<{ className?: string }> = ({ className = 'w-5 h-3.5' }) => (
  <svg
    viewBox="0 0 28 20"
    className={`inline-block rounded-[2px] shadow-2xs shrink-0 overflow-hidden ${className}`}
    aria-label="México, Argentina, Chile e Peru"
  >
    {/* Top-Left: Mexico (Green, White, Red vertical) */}
    <g>
      <rect x="0" y="0" width="4.6" height="10" fill="#006847" />
      <rect x="4.6" y="0" width="4.7" height="10" fill="#ffffff" />
      <rect x="9.3" y="0" width="4.7" height="10" fill="#ce1126" />
      <circle cx="7" cy="5" r="1.1" fill="#8c6239" />
    </g>
    {/* Top-Right: Argentina (Sky blue, White with sun, Sky blue horizontal) */}
    <g>
      <rect x="14" y="0" width="14" height="3.3" fill="#74acdf" />
      <rect x="14" y="3.3" width="14" height="3.4" fill="#ffffff" />
      <rect x="14" y="6.7" width="14" height="3.3" fill="#74acdf" />
      <circle cx="21" cy="5" r="1.2" fill="#f6b40e" />
    </g>
    {/* Bottom-Left: Chile (Blue canton + White top, Red bottom) */}
    <g>
      <rect x="0" y="10" width="5" height="5" fill="#0039a6" />
      <rect x="5" y="10" width="9" height="5" fill="#ffffff" />
      <rect x="0" y="15" width="14" height="5" fill="#d52b1e" />
      <circle cx="2.5" cy="12.5" r="1" fill="#ffffff" />
    </g>
    {/* Bottom-Right: Peru (Red, White, Red vertical) */}
    <g>
      <rect x="14" y="10" width="4.6" height="10" fill="#d91023" />
      <rect x="18.6" y="10" width="4.8" height="10" fill="#ffffff" />
      <rect x="23.4" y="10" width="4.6" height="10" fill="#d91023" />
    </g>
    {/* Subtle dividing cross */}
    <line x1="14" y1="0" x2="14" y2="20" stroke="#0f172a" strokeWidth="0.6" />
    <line x1="0" y1="10" x2="28" y2="10" stroke="#0f172a" strokeWidth="0.6" />
  </svg>
);

/** Merged 2-Country Flag: Portugal (left half) + Mozambique (right half) */
const FlagPtMzMerged: React.FC<{ className?: string }> = ({ className = 'w-5 h-3.5' }) => (
  <svg
    viewBox="0 0 28 20"
    className={`inline-block rounded-[2px] shadow-2xs shrink-0 overflow-hidden ${className}`}
    aria-label="Portugal e Moçambique"
  >
    {/* Left half: Portugal (Green + Red + Gold sphere) */}
    <g>
      <rect x="0" y="0" width="5.5" height="20" fill="#006600" />
      <rect x="5.5" y="0" width="8.5" height="20" fill="#ff0000" />
      <circle cx="5.5" cy="10" r="2.3" fill="#ffcc00" />
    </g>
    {/* Right half: Mozambique (Teal, Black, Yellow stripes + Red triangle) */}
    <g>
      <rect x="14" y="0" width="14" height="6.2" fill="#007168" />
      <rect x="14" y="6.2" width="14" height="1" fill="#ffffff" />
      <rect x="14" y="7.2" width="14" height="5.6" fill="#000000" />
      <rect x="14" y="12.8" width="14" height="1" fill="#ffffff" />
      <rect x="14" y="13.8" width="14" height="6.2" fill="#fce100" />
      <polygon points="14,0 20.5,10 14,20" fill="#d21034" />
      <circle cx="16.2" cy="10" r="1.3" fill="#fce100" />
    </g>
    <line x1="14" y1="0" x2="14" y2="20" stroke="#0f172a" strokeWidth="0.7" />
  </svg>
);

interface MegaMenuCategory {
  id: string;
  label: string;
  icon: React.ReactNode;
  categoryFilter: string;
  columns: {
    title: string;
    seeAllLink: string;
    items: { name: string; slug: string }[];
  }[];
  featuredSlugs: string[];
}

// Each column lists at most this many software, most searched first.
const MEGA_MENU_MAX_ITEMS = 5;

const MEGA_MENU_CATEGORIES: MegaMenuCategory[] = [
  {
    id: 'microsoft-utilitarios',
    label: 'Produtividade & Utilitários',
    icon: <BriefcaseBusiness className="w-4 h-4 text-slate-700 shrink-0" />,
    categoryFilter: 'Produtividade & Utilitários',
    columns: [
      {
        title: 'Microsoft Office & Windows',
        seeAllLink: catalogLink('Microsoft Office & Windows'),
        items: [
          { name: 'Office 2024 LTSC (Windows)', slug: 'office-2024-professional-plus' },
          { name: 'Windows 11 Pro (Chave Original)', slug: 'windows-11-pro' },
          { name: 'Office 2024 LTSC (Mac)', slug: 'office-2024-professional-mac' },
          { name: 'Office 2021 (Windows)', slug: 'office-2021-professional-plus-windows' },
          { name: 'Windows 10 Pro (Chave Original)', slug: 'windows-10-pro' },
        ],
      },
      {
        title: 'PDF, Virtualização & Dados',
        seeAllLink: catalogLink('PDF, Virtualização & Dados'),
        items: [
          { name: 'Adobe Acrobat Pro DC 2026', slug: 'adobe-acrobat-pro-dc-2026' },
          { name: 'Combo Acrobat 2026 + Office 2024', slug: 'combo-acrobat-pro-2026-office-2024' },
          { name: 'Parallels Desktop 27 (macOS)', slug: 'parallels-desktop-27' },
          { name: 'Combo Windows 11 Pro + Office 2024', slug: 'combo-windows-11-pro-office-2024' },
          { name: 'Wondershare PDFelement 12', slug: 'pdfelement-12' },
        ],
      },
    ],
    featuredSlugs: ['office-2024-professional-plus', 'combo-acrobat-pro-2026-office-2024', 'windows-11-pro'],
  },
  {
    id: 'multimidia-design',
    label: 'Multimídia',
    icon: <Video className="w-4 h-4 text-slate-700 shrink-0" />,
    categoryFilter: 'Multimídia',
    columns: [
      {
        title: 'Design Gráfico & Vetor',
        seeAllLink: catalogLink('Design Gráfico & Vetor'),
        items: [
          { name: 'Adobe Photoshop 2026', slug: 'adobe-photoshop-2026' },
          { name: 'CorelDRAW Graphics Suite (X7 a 2026)', slug: 'coreldraw-graphics-suite-2026' },
          { name: 'Adobe Illustrator 2026', slug: 'adobe-illustrator-2026' },
          { name: 'Adobe Lightroom Classic 2026', slug: 'adobe-lightroom-classic-2026' },
          { name: 'Combo Photography 2026 (Photoshop + Lightroom)', slug: 'combo-photography-2026-windows' },
        ],
      },
      {
        title: 'Edição de Vídeo & Áudio',
        seeAllLink: catalogLink('Edição de Vídeo & Áudio'),
        items: [
          { name: 'Adobe Premiere Pro 2026', slug: 'adobe-premiere-pro-2026' },
          { name: 'Adobe After Effects 2026', slug: 'adobe-after-effects-2026' },
          { name: 'Wondershare Filmora 15', slug: 'filmora-15' },
          { name: 'TechSmith Camtasia 2026', slug: 'camtasia-2026' },
          { name: 'FL Studio Producer Edition 2025', slug: 'fl-studio-2025-producer-edition' },
        ],
      },
    ],
    featuredSlugs: [
      'coreldraw-graphics-suite-2026',
      'adobe-photoshop-2026',
      'adobe-illustrator-2026',
    ],
  },
  {
    id: 'marcenaria-especializados',
    label: 'Projetos Técnicos',
    icon: <Ruler className="w-4 h-4 text-slate-700 shrink-0" />,
    categoryFilter: 'Projetos Técnicos',
    columns: [
      {
        title: 'Marcenaria & Móveis Planejados',
        seeAllLink: catalogLink('Marcenaria & Móveis Planejados'),
        items: [
          { name: 'SketchUp Pro (2021 a 2027)', slug: 'sketchup-pro-2026-windows' },
          { name: 'Promob Plus 2026 Professional', slug: 'promob-plus-professional-2026' },
          { name: 'Promob Plus 2024 Enterprise', slug: 'promob-plus-enterprise-2024' },
          { name: 'Rhinoceros', slug: 'rhinoceros-9' },
          { name: 'Vectric Aspire Pro 12.5 (CNC Router)', slug: 'vectric-aspire-pro-12-5' },
        ],
      },
      {
        title: 'Elétrica, Odonto & Engenharia',
        seeAllLink: catalogLink('Elétrica, Odonto & Engenharia'),
        items: [
          { name: 'Autodesk Inventor Pro 2027', slug: 'inventor-professional-2027' },
          { name: 'Proteus 9 Professional Design Suite', slug: 'proteus-9-professional' },
          { name: 'ExoCAD DentalCAD 3.1 Rijeka', slug: 'exocad-dentalcad-31-rijeka' },
          { name: 'Autodesk Navisworks Manage 2027', slug: 'navisworks-manage-2027' },
          { name: 'GEO5 2024 (Geotecnia Completo)', slug: 'geo5-2024-windows' },
        ],
      },
    ],
    featuredSlugs: [
      'promob-plus-professional-2026',
      'rhinoceros-9',
      'proteus-9-professional',
    ],
  },
  {
    id: 'arquitetura-cad',
    label: 'Arquitetura - CAD 3D',
    icon: <Compass className="w-4 h-4 text-slate-700 shrink-0" />,
    categoryFilter: 'Arquitetura - CAD 3D',
    columns: [
      {
        title: 'Modelagem CAD & BIM',
        seeAllLink: catalogLink('Modelagem CAD & BIM'),
        items: [
          { name: 'Autodesk AutoCAD (2019 a 2027)', slug: 'autocad-2027-windows' },
          { name: 'SketchUp Pro (2021 a 2027)', slug: 'sketchup-pro-2026-windows' },
          { name: 'Autodesk Revit (2024 a 2027)', slug: 'revit-2027' },
          { name: 'Graphisoft ArchiCAD 30', slug: 'archicad-30-bra' },
          { name: 'Autodesk Civil 3D 2027', slug: 'civil-3d-2027' },
        ],
      },
      {
        title: 'Cálculo, Estruturas & Render',
        seeAllLink: catalogLink('Cálculo, Estruturas & Render'),
        items: [
          { name: 'V-Ray 7 para SketchUp/3ds Max', slug: 'vray-7-windows' },
          { name: 'SolidWorks 2026 Premium', slug: 'solidworks-2026' },
          { name: 'AltoQi Eberick + Builder (2024 a 2026)', slug: 'eberick-builder-2025' },
          { name: 'Chaos Enscape 3D Real-Time', slug: 'chaos-enscape-windows' },
          { name: 'CYPE Completo (2025.d e 2026.a)', slug: 'cypecad-2026' },
        ],
      },
    ],
    featuredSlugs: ['autocad-2027-windows', 'sketchup-pro-2026-windows', 'archicad-30-bra'],
  },
];

function getMegaCategoryLabel(id: string, label: string, lang: string): string {
  if (lang === 'en') {
    if (id === 'microsoft-utilitarios') return 'Productivity & Utilities';
    if (id === 'multimidia-design') return 'Multimedia';
    if (id === 'marcenaria-especializados') return 'Technical Projects';
    if (id === 'arquitetura-cad') return 'Architecture - CAD 3D';
  }
  if (lang === 'es') {
    if (id === 'microsoft-utilitarios') return 'Productividad y Utilidades';
    if (id === 'multimidia-design') return 'Multimedia';
    if (id === 'marcenaria-especializados') return 'Proyectos Técnicos';
    if (id === 'arquitetura-cad') return 'Arquitectura - CAD 3D';
  }
  return label;
}

function getMegaColumnTitle(title: string, lang: string): string {
  if (lang === 'en') {
    switch (title) {
      case 'Microsoft Office & Windows':
        return 'Microsoft Office & Windows';
      case 'PDF, Virtualização & Dados':
        return 'PDF, Virtualization & Data';
      case 'Design Gráfico & Vetor':
        return 'Graphic Design & Vector';
      case 'Edição de Vídeo & Áudio':
        return 'Video & Audio Editing';
      case 'Marcenaria & Móveis Planejados':
        return 'Woodworking & Custom Furniture';
      case 'Elétrica, Odonto & Engenharia':
        return 'Electrical, Dental & Engineering';
      case 'Modelagem CAD & BIM':
        return 'CAD & BIM Modeling';
      case 'Cálculo, Estruturas & Render':
        return 'Structural Analysis & Render';
      default:
        return title;
    }
  }
  if (lang === 'es') {
    switch (title) {
      case 'Microsoft Office & Windows':
        return 'Microsoft Office y Windows';
      case 'PDF, Virtualização & Dados':
        return 'PDF, Virtualización y Datos';
      case 'Design Gráfico & Vetor':
        return 'Diseño Gráfico y Vectorial';
      case 'Edição de Vídeo & Áudio':
        return 'Edición de Video y Audio';
      case 'Marcenaria & Móveis Planejados':
        return 'Carpintería y Muebles';
      case 'Elétrica, Odonto & Engenharia':
        return 'Eléctrica, Odonto e Ingeniería';
      case 'Modelagem CAD & BIM':
        return 'Modelado CAD y BIM';
      case 'Cálculo, Estruturas & Render':
        return 'Cálculo, Estructuras y Render';
      default:
        return title;
    }
  }
  return title;
}

const HeaderContent: React.FC = () => {
  const localize = useText();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDesktopSearchOpen, setIsDesktopSearchOpen] = useState(false);
  const [isMobileSearchActive, setIsMobileSearchActive] = useState(false);
  const desktopSearchRef = useRef<HTMLDivElement | null>(null);
  const desktopSearchInputRef = useRef<HTMLInputElement | null>(null);

  // Mega-menu active category ID
  const [activeMegaId, setActiveMegaId] = useState<string | null>(null);
  const [renderedMegaId, setRenderedMegaId] = useState<string | null>(null);
  const megaCloseTimeoutRef = useRef<number | null>(null);
  const megaNavRef = useRef<HTMLElement | null>(null);
  const megaNavItemsRef = useRef(new Map<string, HTMLAnchorElement>());
  const indicatorPositionedRef = useRef(false);
  const indicatorFrameRef = useRef<number | null>(null);
  const [tabsIndicator, setTabsIndicator] = useState({ x: 0, width: 0, visible: false });
  const [tabsIndicatorReady, setTabsIndicatorReady] = useState(false);

  // Top bar dropdowns
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [isFlagOpen, setIsFlagOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { cartItems, cartAddVersion, setIsCartOpen } = useCart();
  const { currency, setCurrency, currencyInfo, formatPrice } = useCurrency();
  const { language, setLanguage, t } = useLanguage();

  const whatsappNumber = '5581997349300';
  const whatsappMessage = encodeURIComponent(localize('Olá, tenho interesse em um software da C2Tech e gostaria de tirar uma dúvida.'));
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  const openSearchResults = () => {
    if (searchQuery.trim()) {
      navigate(`/catalogo?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setIsOpen(false);
      setIsMobileSearchActive(false);
      setIsDesktopSearchOpen(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    openSearchResults();
  };

  const suggestions = useSearchSuggestions(searchQuery, 6, () => {
    setSearchQuery('');
    setIsDesktopSearchOpen(false);
  });

  useEffect(() => () => {
    if (megaCloseTimeoutRef.current) window.clearTimeout(megaCloseTimeoutRef.current);
  }, []);

  useEffect(() => {
    if (!isDesktopSearchOpen) return;
    // After the panel starts to show: a hidden field cannot take the focus.
    const focusTimer = window.setTimeout(() => desktopSearchInputRef.current?.focus(), 60);
    const handlePointerDown = (event: MouseEvent) => {
      if (desktopSearchRef.current && !desktopSearchRef.current.contains(event.target as Node)) {
        setIsDesktopSearchOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsDesktopSearchOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDesktopSearchOpen]);

  const handleMegaEnter = (id: string) => {
    if (megaCloseTimeoutRef.current) {
      window.clearTimeout(megaCloseTimeoutRef.current);
      megaCloseTimeoutRef.current = null;
    }
    setActiveMegaId(id);
    setRenderedMegaId(id);
  };

  const handleMegaLeave = () => {
    megaCloseTimeoutRef.current = window.setTimeout(() => {
      setActiveMegaId(null);
    }, 160);
  };

  const activeCategoryData = MEGA_MENU_CATEGORIES.find((c) => c.id === activeMegaId);
  const renderedCategoryData = MEGA_MENU_CATEGORIES.find((c) => c.id === renderedMegaId);
  const activeRouteCategoryId = location.pathname === '/catalogo'
    ? MEGA_MENU_CATEGORIES.find((category) => category.categoryFilter === new URLSearchParams(location.search).get('categoria'))?.id
    : null;
  const selectedNavId = activeMegaId ?? activeRouteCategoryId ?? (location.pathname === '/' ? 'home' : null);

  useLayoutEffect(() => {
    const nav = megaNavRef.current;
    const selectedItem = selectedNavId ? megaNavItemsRef.current.get(selectedNavId) : null;

    if (!nav || !selectedItem) {
      setTabsIndicator((current) => current.visible ? { ...current, visible: false } : current);
      return;
    }

    const updateIndicator = () => {
      const navRect = nav.getBoundingClientRect();
      const itemRect = selectedItem.getBoundingClientRect();
      if (navRect.width === 0 || itemRect.width === 0) return;

      const nextPosition = {
        x: itemRect.left - navRect.left - nav.clientLeft,
        width: itemRect.width,
        visible: true,
      };

      if (!indicatorPositionedRef.current) {
        indicatorPositionedRef.current = true;
        setTabsIndicatorReady(false);
        setTabsIndicator(nextPosition);
        if (indicatorFrameRef.current !== null) cancelAnimationFrame(indicatorFrameRef.current);
        indicatorFrameRef.current = requestAnimationFrame(() => setTabsIndicatorReady(true));
      } else {
        setTabsIndicator(nextPosition);
      }
    };

    updateIndicator();
    const resizeObserver = new ResizeObserver(updateIndicator);
    resizeObserver.observe(nav);
    resizeObserver.observe(selectedItem);

    return () => {
      resizeObserver.disconnect();
      if (indicatorFrameRef.current !== null) cancelAnimationFrame(indicatorFrameRef.current);
    };
  }, [selectedNavId, language]);

  return (
    <header className="site-header fixed top-0 left-0 right-0 z-40 bg-white shadow-xs border-b border-slate-200/80">
      {/* ===================================================================== */}
      {/* 1. TOP DARK STRIP ("TARJA")                                           */}
      {/* ===================================================================== */}
      <div className="bg-[#0f172a] text-slate-200 text-[11px] sm:text-xs xl:text-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-8.5 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Sobre nós | Fale conosco */}
          <div className="flex items-center gap-2.5 font-medium whitespace-nowrap shrink-0">
            <Link to="/sobre-nos" className="hover:text-white transition-colors">
              {localize(t('top_about_us'))}
            </Link>
            <span className="text-slate-600">|</span>
            <Link to="/contato" className="hover:text-white transition-colors">
              {localize(t('top_contact'))}
            </Link>
          </div>

          {/* Center: WhatsApp + Entrega Imediata + Pagamento Seguro */}
          <div className="hidden lg:flex items-center gap-6 whitespace-nowrap shrink-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
            >
              <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
              <span>+55 81 99734-9300</span>
            </a>

            <Link
              to="/entrega-e-pagamento"
              className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
            >
              <CloudDownload className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{localize(t('top_instant_delivery'))}</span>
            </Link>

            <Link
              to="/entrega-e-pagamento"
              className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
            >
              <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{localize(t('top_secure_payment'))}</span>
            </Link>
          </div>

          {/* Right: Currency Converter + Flag / Region Switcher */}
          <div className="flex items-center gap-3.5 whitespace-nowrap shrink-0">
            {/* Currency Switcher */}
            <div
              className="relative"
              onPointerEnter={(event) => { if (event.pointerType === 'mouse') setIsCurrencyOpen(true); }}
              onPointerLeave={(event) => { if (event.pointerType === 'mouse') setIsCurrencyOpen(false); }}
            >
              <button
                type="button"
                onClick={() => setIsCurrencyOpen((v) => !v)}
                className="flex items-center gap-1 text-slate-200 hover:text-white font-bold py-1 cursor-pointer whitespace-nowrap"
                title={t('currency_switch_title')}
              >
                <span>{localize(currencyInfo.symbol)}</span>
                <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
              </button>

              <div
                className={`absolute right-0 top-full pt-1 w-56 z-50 transition-all duration-200 origin-top-right ${
                  isCurrencyOpen
                    ? 'visible opacity-100 translate-y-0 pointer-events-auto'
                    : 'invisible opacity-0 -translate-y-1 pointer-events-none'
                }`}
              >
                <div className="bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 py-1.5 overflow-hidden">
                  <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    {localize(t('real_time_conversion'))}
                  </div>
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
                    const info = CURRENCIES[code];
                    const isSelected = currency === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          setCurrency(code);
                          setIsCurrencyOpen(false);
                        }}
                        className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer ${
                          isSelected ? 'bg-blue-50/70 font-bold text-[#0b5ed7]' : 'text-slate-700'
                        }`}
                      >
                        <span>
                          {localize(info.country)} ({localize(info.code)})
                        </span>
                        <span className="font-extrabold text-slate-900">{localize(info.symbol)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Flag / Region Switcher */}
            <div
              className="relative"
              onPointerEnter={(event) => { if (event.pointerType === 'mouse') setIsFlagOpen(true); }}
              onPointerLeave={(event) => { if (event.pointerType === 'mouse') setIsFlagOpen(false); }}
            >
              <button
                type="button"
                onClick={() => setIsFlagOpen((v) => !v)}
                className="flex items-center gap-1.5 py-1 cursor-pointer"
                title={t('region_switch_title')}
              >
                {language === 'en' ? (
                  <FlagUSA className="w-5 h-3.5" />
                ) : language === 'es' ? (
                  <FlagLatamMerged className="w-5 h-3.5" />
                ) : language === 'pt-PT' ? (
                  <FlagPtMzMerged className="w-5 h-3.5" />
                ) : (
                  <FlagBrazil className="w-5 h-3.5" />
                )}
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              <div
                className={`absolute right-0 top-full pt-1 w-80 max-w-[calc(100vw-2rem)] z-50 transition-all duration-200 origin-top-right ${
                  isFlagOpen
                    ? 'visible opacity-100 translate-y-0 pointer-events-auto'
                    : 'invisible opacity-0 -translate-y-1 pointer-events-none'
                }`}
              >
                <div className="bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 py-1.5 overflow-hidden">
                  <div className="px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    {localize(language === 'es' ? 'Idioma y Región' : 'Idioma e Região')}
                  </div>

                  {/* 1. Brasil */}
                  <button
                    type="button"
                    onClick={() => {
                      setLanguage('pt-BR');
                      setIsFlagOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left border-b border-slate-100 transition-colors cursor-pointer ${
                      language === 'pt-BR' ? 'bg-blue-50/70 font-bold' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FlagBrazil className="w-6 h-4 shrink-0" />
                      <div>
                        <p className="text-xs font-extrabold text-slate-900 leading-none">
                          Português (Brasil)
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{localize("Brasil • Moeda R$ (Pix e Cartão)")}</p>
                      </div>
                    </div>
                    {language === 'pt-BR' && (
                      <span className="text-[10px] font-extrabold text-feedback-success-strong bg-emerald-100 px-2.5 py-0.5 rounded-full shrink-0">
                        {localize("Ativo")}</span>
                    )}
                  </button>


                  {/* 2. English (United States & Global) */}
                  <button
                    type="button"
                    onClick={() => {
                      setLanguage('en');
                      setIsFlagOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left border-b border-slate-100 transition-colors cursor-pointer ${
                      language === 'en' ? 'bg-blue-50/70 font-bold' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FlagUSA className="w-6 h-4 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-900 leading-none">
                          English
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          United States • Global ($ USD)
                        </p>
                      </div>
                    </div>
                    {language === 'en' ? (
                      <span className="text-[10px] font-extrabold text-feedback-success-strong bg-emerald-100 px-2.5 py-0.5 rounded-full shrink-0">
                        Active
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-sky-600 hover:underline shrink-0">
                        {localize(t('switch_badge'))}
                      </span>
                    )}
                  </button>

                  {/* 3. Español (Hispanoamérica & España) */}
                  <button
                    type="button"
                    onClick={() => {
                      setLanguage('es');
                      setIsFlagOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left border-b border-slate-100 transition-colors cursor-pointer ${
                      language === 'es' ? 'bg-blue-50/70 font-bold' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FlagLatamMerged className="w-6 h-4 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-900 leading-none">
                          Español
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          Hispanoamérica • España ($ USD)
                        </p>
                      </div>
                    </div>
                    {language === 'es' ? (
                      <span className="text-[10px] font-extrabold text-feedback-success-strong bg-emerald-100 px-2.5 py-0.5 rounded-full shrink-0">
                        {localize(t('active_badge'))}
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-sky-600 hover:underline shrink-0">
                        {localize(t('switch_badge'))}
                      </span>
                    )}
                  </button>

                  {/* 3. Português (Portugal & Europa) */}
                  <button
                    type="button"
                    onClick={() => {
                      setLanguage('pt-PT');
                      setIsFlagOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      language === 'pt-PT' ? 'bg-blue-50/70 font-bold' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FlagPtMzMerged className="w-6 h-4 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-900 leading-none">
                          Português (Portugal)
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          Portugal • Europa ($ USD)
                        </p>
                      </div>
                    </div>
                    {language === 'pt-PT' ? (
                      <span className="text-[10px] font-extrabold text-feedback-success-strong bg-emerald-100 px-2.5 py-0.5 rounded-full shrink-0">
                        {localize(t('active_badge'))}
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-sky-600 hover:underline shrink-0">
                        {localize(t('switch_badge'))}
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. MAIN HEADER BAR & MEGA-MENU POPUP                                  */}
      {/* ===================================================================== */}
      <div
        className="relative bg-white"
        onMouseLeave={handleMegaLeave}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) handleMegaLeave();
        }}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 xl:h-24 flex items-center justify-between gap-2 sm:gap-4">
          {isMobileSearchActive ? (
            /* Active Mobile Search Bar State */
            <div className="flex items-center w-full animate-fade-in">
              <form onSubmit={handleSearch} className="flex-1 relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="w-4 h-4 text-slate-400" />
                </div>
                <input
                  type="text"
                  autoFocus
                  placeholder={t('nav_search_short')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 border-none rounded-xl text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-action-primary/20"
                />
              </form>
              <button
                onClick={() => setIsMobileSearchActive(false)}
                className="ml-3 text-xs font-bold text-slate-600 hover:text-slate-900"
              >
                {localize(t('nav_search_cancel'))}
              </button>
            </div>
          ) : (
            <>
              {/* Left: Brand Logo + Name (Proportioned & aligned like PrimeLicense) */}
              <Link to="/" className="flex items-center gap-2.5 group shrink-0 whitespace-nowrap">
                <div className="brand-logo relative shrink-0">
                  <img
                    src="/images/logo.webp"
                    alt="Logo C2Tech"
                    className="relative z-10 w-9 h-9 xl:w-12 xl:h-12 rounded-xl object-cover shadow-2xs transition-transform duration-300 group-hover:scale-105 shrink-0"
                  />
                </div>
                <div className="flex flex-col justify-center">
                  <span className="font-display font-black text-[21px] xl:text-[30px] text-slate-900 tracking-tight leading-none">
                    C2Tech
                  </span>
                  <span className="text-[10.5px] xl:text-sm font-medium text-slate-500 tracking-tight leading-none mt-1">
                    {localize(t('brand_subtitle'))}
                  </span>
                </div>
              </Link>

              {/* Center: Pill Navigation Bar with Single-Line Items */}
              <nav
                ref={megaNavRef}
                data-indicator-ready={tabsIndicatorReady}
                className="header-main-nav t-tabs hidden xl:flex items-center bg-[#f4f6f8] rounded-2xl px-3.5 py-1.5 border border-slate-200/50 gap-1 shrink-0"
              >
                <span
                  className="t-tabs-pill"
                  aria-hidden="true"
                  style={{
                    '--tabs-x': `${tabsIndicator.x}px`,
                    '--tabs-width': `${tabsIndicator.visible ? tabsIndicator.width : 0}px`,
                    opacity: tabsIndicator.visible ? 1 : 0,
                  } as React.CSSProperties}
                />
                <Link
                  to="/"
                  ref={(element) => {
                    if (element) megaNavItemsRef.current.set('home', element);
                    else megaNavItemsRef.current.delete('home');
                  }}
                  onMouseEnter={() => setActiveMegaId(null)}
                  className={`relative z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-base min-[1440px]:text-lg font-medium whitespace-nowrap transition-colors ${
                    location.pathname === '/' && !activeMegaId
                      ? 'text-slate-900'
                      : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  <HomeIcon className="w-3.5 h-3.5 text-slate-800 shrink-0" />
                  <span>{localize(t('nav_home'))}</span>
                </Link>

                {MEGA_MENU_CATEGORIES.map((cat) => {
                  const isCatOpen = activeMegaId === cat.id;
                  return (
                    <div
                      key={cat.id}
                      onMouseEnter={() => handleMegaEnter(cat.id)}
                      className="relative z-10 shrink-0"
                    >
                      <Link
                        to={catalogLink(cat.categoryFilter)}
                        ref={(element) => {
                          if (element) megaNavItemsRef.current.set(cat.id, element);
                          else megaNavItemsRef.current.delete(cat.id);
                        }}
                        aria-haspopup="true"
                        aria-expanded={isCatOpen}
                        onFocus={() => handleMegaEnter(cat.id)}
                        className={`relative z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-base min-[1440px]:text-lg font-medium whitespace-nowrap transition-colors ${
                          'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {cat.icon}
                        <span>{localize(getMegaCategoryLabel(cat.id, cat.label, language))}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 text-slate-500 ${
                            isCatOpen ? 'rotate-0' : 'rotate-180'
                          }`}
                        />
                      </Link>
                    </div>
                  );
                })}
              </nav>

              {/* Right: Search, Contact Icon & Shopping Cart `( 0 )` */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 whitespace-nowrap">
                {/* Desktop Search Dropdown (opens downward without pushing cart icon) */}
                <div ref={desktopSearchRef} className="hidden md:flex items-center relative">
                  <button
                    type="button"
                    onClick={() => setIsDesktopSearchOpen((prev) => !prev)}
                    aria-expanded={isDesktopSearchOpen}
                    className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                      isDesktopSearchOpen
                        ? 'text-[#0b5ed7] bg-blue-50'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                    aria-label={localize("Pesquisar")}
                    title={localize("Pesquisar softwares")}
                  >
                    <Search className="w-4 h-4" />
                  </button>

                  <div
                    className={`absolute right-0 top-full mt-2.5 w-80 sm:w-[26rem] z-50 transition-all duration-200 origin-top-right ${
                      isDesktopSearchOpen
                        ? 'visible opacity-100 translate-y-0 scale-100 pointer-events-auto'
                        : 'invisible opacity-0 -translate-y-1.5 scale-95 pointer-events-none'
                    }`}
                  >
                    <div className="overflow-hidden bg-white rounded-2xl shadow-xl border border-slate-200/90">
                    <form
                      role="search"
                      onSubmit={handleSearch}
                      className="p-2 flex items-center gap-1.5"
                    >
                      <input
                        ref={desktopSearchInputRef}
                        type="text"
                        {...suggestions.inputProps}
                        aria-label={localize("Pesquisar softwares")}
                        placeholder={t('nav_search_short')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="flex-1 min-w-0 pl-3 pr-2 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#0b5ed7] focus:bg-white transition-all"
                      />
                      <button
                        type="submit"
                        className="p-2 bg-[#0b5ed7] hover:bg-blue-700 text-white rounded-xl transition-colors cursor-pointer shrink-0"
                        aria-label={localize("Pesquisar")}
                      >
                        <Search className="w-4 h-4" />
                      </button>
                    </form>
                    <SearchSuggestions state={suggestions} onViewAll={openSearchResults} className="border-t border-slate-100" />
                    </div>
                  </div>
                </div>

                {/* Mobile Search Button */}
                <button
                  type="button"
                  onClick={() => setIsMobileSearchActive(true)}
                  className="md:hidden p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors"
                  aria-label={localize("Pesquisar")}
                >
                  <Search className="w-5 h-5" />
                </button>

                {/* Cart Button `( 0 )` on a single unbroken line */}
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="flex items-center gap-1.5 px-2 py-1.5 text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  aria-label={`${localize("Carrinho de compras")} (${cartItems.length})`}
                >
                  <span className="relative inline-flex">
                    <ShoppingCart className="w-5 h-5 shrink-0" fill="currentColor" strokeWidth={1.6} />
                    {cartItems.length > 0 && (
                      <span key={cartAddVersion} className="t-badge" data-animate={cartAddVersion > 0} aria-hidden="true">
                        <span className="t-badge-dot">{cartItems.length}</span>
                      </span>
                    )}
                  </span>
                </button>

                {/* Mobile Hamburger Menu Button */}
                <button
                  type="button"
                  onClick={() => setIsOpen(!isOpen)}
                  className="xl:hidden p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  aria-label={localize("Menu principal")}
                >
                  {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </>
          )}
        </div>

        {/* =================================================================== */}
        {/* SMOOTH MEGA-MENU POPUP (Matching Screenshot 1)                      */}
        {/* =================================================================== */}
        <div
          data-origin="top-center"
          aria-hidden={!activeCategoryData}
          onMouseEnter={() => {
            if (megaCloseTimeoutRef.current) {
              window.clearTimeout(megaCloseTimeoutRef.current);
              megaCloseTimeoutRef.current = null;
            }
          }}
          onFocus={() => {
            if (megaCloseTimeoutRef.current) {
              window.clearTimeout(megaCloseTimeoutRef.current);
              megaCloseTimeoutRef.current = null;
            }
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) handleMegaLeave();
          }}
          onMouseLeave={handleMegaLeave}
          className={`t-dropdown hidden xl:block absolute left-0 right-0 top-full z-50 ${
            activeCategoryData
              ? 'is-open'
              : 'is-closing'
          }`}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-1 pb-4">
            {renderedCategoryData && (
              <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 p-7 grid grid-cols-12 gap-8 text-left">
                {/* Left 6 Columns: Subcategory Lists + "Ver todos >" */}
                <div className="col-span-6 grid grid-cols-2 gap-6 border-r border-slate-100 pr-6">
                  {renderedCategoryData.columns.map((col, idx) => (
                    <div key={idx} className="flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <h4 className="font-display font-extrabold text-sm text-slate-900">
                          {localize(getMegaColumnTitle(col.title, language))}
                        </h4>
                        <ul className="space-y-2">
                          {col.items.slice(0, MEGA_MENU_MAX_ITEMS).map((item, itemIdx) => (
                            <li key={item.slug}>
                              <Link
                                to={`/produto/${item.slug}`}
                                onClick={() => setActiveMegaId(null)}
                                className={`text-sm hover:text-[#0b5ed7] hover:translate-x-0.5 inline-flex flex-col items-start gap-1 transition-all ${
                                  itemIdx === 0 ? 'text-slate-900 font-bold' : 'text-slate-600 font-medium'
                                }`}
                              >
                                {itemIdx === 0 && (
                                  <span className="rounded-full bg-[#0b5ed7]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0b5ed7]">
                                    {localize(language === 'en' ? 'Top pick' : 'Mais procurado')}
                                  </span>
                                )}
                                <span>{localize(item.name)}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-1">
                        <Link
                          to={col.seeAllLink}
                          onClick={() => setActiveMegaId(null)}
                          className="t-learn inline-flex items-center gap-0.5 text-xs font-bold text-[#0b5ed7] hover:underline"
                        >
                          <span>{localize(language === 'en' ? 'View all' : 'Ver todos')}</span>
                          <LearnMoreChevron className="ml-0.5" size={14} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Right 6 Columns: 3 Featured Product Boxes with "Economize" badge */}
                <div className="col-span-6 grid grid-cols-3 gap-4 items-start">
                  {renderedCategoryData.featuredSlugs.map((slug) => {
                    const prod = products.find((p) => p.slug === slug);
                    if (!prod) return null;
                    const savings = Math.max(0, prod.originalPrice - prod.price);
                    return (
                      <Link
                        key={prod.id}
                        to={`/produto/${prod.slug}`}
                        onClick={() => setActiveMegaId(null)}
                        className="group flex flex-col items-center text-center p-3 rounded-xl hover:bg-slate-50 transition-all"
                      >
                        <div className="w-28 h-32 flex items-center justify-center mb-3 overflow-hidden rounded-lg">
                          {prod.imageUrl ? (
                            <img
                              src={galleryImageSource(prod.imageUrl)}
                              alt={prod.name}
                              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-20 h-28 bg-slate-900 text-white rounded-lg flex items-center justify-center font-bold text-xs p-2">
                              {localize(prod.name)}
                            </div>
                          )}
                        </div>

                        {savings > 0 && (
                          <span className="inline-block bg-[#d1f4e0] text-[#0f763c] text-[11px] font-extrabold px-2.5 py-1 rounded-md mb-1.5">
                            {localize(t('save'))} -{localize(formatPrice(savings))}
                          </span>
                        )}

                        <p className="text-xs font-bold text-slate-800 group-hover:text-[#0b5ed7] transition-colors line-clamp-2 leading-snug">
                          {localize(prod.name)}
                        </p>
                        <span className="text-[11px] font-extrabold text-[#0b5ed7] mt-0.5">
                          {localize(language === 'en' ? 'Starting at ' : language === 'es' ? 'Desde ' : 'A partir de ')}
                          {localize(formatPrice(prod.price))}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MOBILE DRAWER                                                         */}
      {/* ===================================================================== */}
      <div
        className={`fixed inset-0 top-[100px] z-30 xl:hidden bg-slate-900/30 backdrop-blur-xs transition-opacity duration-300 ${
          isOpen ? 'visible opacity-100 pointer-events-auto' : 'invisible opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
      >
        <div
          className={`absolute top-0 right-0 w-4/5 max-w-sm h-[calc(100dvh-100px)] bg-white shadow-2xl p-6 overflow-y-auto transition-transform duration-300 ease-out transform ${
            isOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <nav className="flex flex-col space-y-3 text-left">
            {/* Drawer Top Header with Logo and Close Button */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="brand-logo relative shrink-0">
                  <img src="/images/logo.webp" alt="C2Tech" className="relative z-10 w-7 h-7 rounded-lg object-cover" />
                </div>
                <span className="font-display font-black text-slate-900 text-lg">C2Tech</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                aria-label={localize("Fechar menu")}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <Link to="/" className="py-2 text-base font-bold text-slate-900 border-b border-slate-100">{localize(t('nav_home'))}</Link>
            <Link to="/catalogo" className="py-2 text-base font-bold text-[#0b5ed7] border-b border-slate-100">{localize(t('nav_all'))}</Link>

            <div className="pt-2 space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                {localize("Categorias")}</p>
              {MEGA_MENU_CATEGORIES.map((cat) => (
                <div key={cat.id}>
                <Link
                  to={catalogLink(cat.categoryFilter)}
                  className="t-learn flex items-center justify-between py-2 text-sm font-semibold text-slate-700 hover:text-[#0b5ed7] border-b border-slate-50"
                >
                  <span className="flex items-center gap-2">
                    {cat.icon}
                    {localize(getMegaCategoryLabel(cat.id, cat.label, language))}
                  </span>
                  <LearnMoreChevron className="text-slate-400" size={16} />
                </Link>
                {cat.columns.map(col => <Link key={col.title} to={col.seeAllLink} className="block py-2 pl-6 text-xs text-slate-600 hover:text-action-primary">{localize(getMegaColumnTitle(col.title, language))}</Link>)}
                </div>
              ))}
            </div>

            <div className="pt-3 space-y-2 border-t border-slate-100">
              <Link
                to="/entrega-e-pagamento"
                className="block py-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900"
              >
                {localize("Entrega Imediata & Pagamentos")}</Link>
              <Link to="/sobre-nos" className="block py-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900">{localize(t('top_about_us'))}</Link>
              <Link to="/contato" className="block py-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900">{localize(t('top_contact'))}</Link>
              <Link to="/faq" className="block py-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900">{localize(t('faq_title'))}</Link>
            </div>

            <div className="pt-4">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-full py-3 px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm shadow-sm"
              >
                <WhatsAppIcon className="w-4 h-4 mr-2" />
                WhatsApp: +55 81 99734-9300
              </a>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export const Header: React.FC = () => {
  const location = useLocation();
  return <><MobileNavigation /><HeaderContent key={location.pathname + location.search} /></>;
};
