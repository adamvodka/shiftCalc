import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './app/App'
import { registerSW } from 'virtual:pwa-register'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

const updateSW = registerSW({
  onNeedRefresh() {
    window.dispatchEvent(
      new CustomEvent('shiftcalc:app-update', { detail: { update: updateSW } }),
    )
  },
})
