import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { prepareLocale } from './utils/locale'

// Descobre o país (IP) antes de desenhar, quando isso pode mudar o idioma/moeda padrão.
prepareLocale().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
