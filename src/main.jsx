import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/patients.css'
import './styles/forms.css'
import './styles/details.css'
import './styles/theme.css'

// Restaura o tema escolhido antes da primeira renderização.
try {
  document.documentElement.dataset.theme = localStorage.getItem('pulmoscan-theme') === 'dark' ? 'dark' : 'light'
} catch {}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
