import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts.css'
import './index.css'
import App from './App.tsx'
import { startSmoothScroll } from './lib/smooth-scroll'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

startSmoothScroll()

// WebMCP (browser tools for AI agents): only fetched when the browser offers the API, so nobody else downloads it
if ('modelContext' in navigator || 'modelContext' in document) {
  void import('./lib/webmcp').then((m) => m.registerWebMcpTools())
}
