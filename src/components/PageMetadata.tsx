import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGE_PREFIX, SITE_ORIGIN, localizedPath, type LanguageCode } from '../utils/locale';

const HREFLANG: Record<LanguageCode, string> = { 'pt-BR': 'pt-BR', en: 'en', es: 'es', 'pt-PT': 'pt-PT' };
// Páginas que não devem ir para o Google (carrinho, pagamento, busca).
const PRIVATE_PATHS = ['/carrinho', '/checkout', '/pagamento-cartao', '/obrigado', '/buscar'];

function setHeadLink(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector<HTMLLinkElement | HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement(selector.startsWith('meta') ? 'meta' : 'link');
    element.setAttribute('data-locale-seo', '');
    document.head.appendChild(element);
  }
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
}

/** canonical, hreflang (pt-BR, en, es, pt-PT, x-default), og:url/og:locale e robots de cada página. */
function useLocaleSeo(pathname: string, language: LanguageCode) {
  useEffect(() => {
    const url = (lang: LanguageCode) => SITE_ORIGIN + localizedPath(pathname, lang);
    const isPrivate = PRIVATE_PATHS.some(path => pathname === path || pathname.startsWith(`${path}/`));
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(element => element.remove());
    if (!isPrivate) {
      for (const lang of Object.keys(LANGUAGE_PREFIX) as LanguageCode[]) {
        setHeadLink(`link[rel="alternate"][hreflang="${HREFLANG[lang]}"]`, { rel: 'alternate', hreflang: HREFLANG[lang], href: url(lang) });
      }
      setHeadLink('link[rel="alternate"][hreflang="x-default"]', { rel: 'alternate', hreflang: 'x-default', href: url('pt-BR') });
    }
    setHeadLink('link[rel="canonical"]', { rel: 'canonical', href: url(language) });
    setHeadLink('meta[property="og:url"]', { property: 'og:url', content: url(language) });
    setHeadLink('meta[property="og:locale"]', { property: 'og:locale', content: language === 'pt-BR' ? 'pt_BR' : language === 'pt-PT' ? 'pt_PT' : language === 'es' ? 'es_LA' : 'en_US' });
    setHeadLink('meta[name="robots"]', { name: 'robots', content: isPrivate ? 'noindex, follow' : 'index, follow' });
  }, [pathname, language]);
}
const titles: Record<string, [string, string, string]> = {
  '/': ['Softwares Profissionais com Acesso Vitalício', 'Professional Software with Lifetime Access', 'Software Profesional con Acceso de por Vida'],
  '/catalogo': ['Catálogo de Softwares', 'Software Catalog', 'Catálogo de Software'],
  '/sobre-nos': ['Sobre Nós', 'About Us', 'Sobre Nosotros'],
  '/contato': ['Fale Conosco', 'Contact Us', 'Contáctanos'],
  '/suporte': ['Suporte Técnico', 'Technical Support', 'Soporte Técnico'],
  '/faq': ['Perguntas Frequentes', 'Frequently Asked Questions', 'Preguntas Frecuentes'],
  '/entrega-e-pagamento': ['Entrega e Pagamento', 'Delivery and Payment', 'Entrega y Pago'],
  '/como-funciona': ['Como Funciona', 'How It Works', 'Cómo Funciona'],
  '/termos': ['Termos de Uso', 'Terms of Use', 'Términos de Uso'],
  '/privacidade': ['Política de Privacidade', 'Privacy Policy', 'Política de Privacidad'],
  '/obrigado': ['Pedido Confirmado', 'Order Confirmed', 'Pedido Confirmado'],
};
export function PageMetadata() {
  const {pathname} = useLocation();
  const {language} = useLanguage();
  useLocaleSeo(pathname, language);
  useEffect(() => {
    if (pathname.startsWith('/produto/')) return;
    const title = titles[pathname] || titles['/'];
    document.title = `${title[language === 'en' ? 1 : language === 'es' ? 2 : 0]} | C2Tech`;
    const description = language === 'en'
      ? 'Professional software with digital delivery and assisted installation support at C2Tech.'
      : language === 'es' ? 'Software profesional con entrega digital y soporte de instalación asistida en C2Tech.'
      : 'Softwares profissionais com entrega digital e suporte de instalação assistida na C2Tech.';
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [pathname, language]);
  return null;
}
