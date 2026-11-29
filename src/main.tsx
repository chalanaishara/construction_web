
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App.tsx'
import { PreferencesProvider } from './context/PreferencesContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PreferencesProvider>
      <App />
        <Toaster position="top-right" />
    </PreferencesProvider>
  </StrictMode>,
)
