import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { detectPreferredLanguage, isBot, savedLanguageChoice } from '../utils/locale';

const DISMISSED_KEY = 'c2tech_language_suggestion_dismissed';

/**
 * Quem abre uma subpágina em outro idioma (por exemplo um link /en compartilhado) mas parece ser
 * do Brasil (IP ou navegador) e não escolheu esse idioma de propósito vê um convite discreto para
 * voltar ao português com preços em R$. Não redireciona à força.
 */
export function LanguageSuggestion() {
  const { language, setLanguage } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (language === 'pt-BR' || isBot()) return;
    // Espera um pouco: o país (IP) pode chegar depois do primeiro desenho.
    const timer = window.setTimeout(() => {
      let dismissed = false;
      try { dismissed = sessionStorage.getItem(DISMISSED_KEY) === '1'; } catch { /* sem armazenamento */ }
      if (!dismissed && savedLanguageChoice() !== language && detectPreferredLanguage() === 'pt-BR') setVisible(true);
    }, 1500);
    return () => { window.clearTimeout(timer); setVisible(false); };
  }, [language]);

  if (!visible || language === 'pt-BR') return null;

  const stayLabel = language === 'es' ? 'Continuar em espanhol' : language === 'pt-PT' ? 'Continuar na versão de Portugal' : 'Continuar em inglês';

  const stay = () => {
    try {
      sessionStorage.setItem(DISMISSED_KEY, '1');
      localStorage.setItem('c2tech_language', language);
    } catch { /* sem armazenamento */ }
    setVisible(false);
  };

  return (
    <div className="language-suggestion" role="dialog" aria-label="Ver a loja em português" lang="pt-BR">
      <button type="button" className="language-suggestion-close" onClick={stay} aria-label="Fechar">
        <X size={16} />
      </button>
      <p className="language-suggestion-text">
        <strong>Está no Brasil?</strong> Veja a loja em português, com preços em R$ e pagamento por Pix.
      </p>
      <div className="language-suggestion-actions">
        <button type="button" className="language-suggestion-primary" onClick={() => setLanguage('pt-BR')}>
          Ver em português
        </button>
        <button type="button" className="language-suggestion-secondary" onClick={stay}>
          {stayLabel}
        </button>
      </div>
    </div>
  );
}
