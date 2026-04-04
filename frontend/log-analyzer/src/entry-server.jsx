import { renderToString } from 'react-dom/server'
import { StrictMode } from 'react'
import App from './App.jsx'

/**
 * @param {string} _url
 */
export function render(_url) {
  const html = renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  return { html }
}
