import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { prepareLocale, redirectToPreferredLanguage } from './utils/locale'

// Descobre o país (IP) antes de desenhar, quando isso pode mudar o idioma/moeda padrão,
// e leva quem prefere outro idioma para a subpágina dele (/en, /es, /pt-pt).
prepareLocale().finally(() => {
  redirectToPreferredLanguage()
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
