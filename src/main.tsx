import React from 'react'
import ReactDOM from 'react-dom/client'
import {defaultContent} from './content'

const root = ReactDOM.createRoot(document.getElementById('root')!)

async function start() {
  if (/^\/admin\/?$/.test(window.location.pathname)) {
    const {default: Admin} = await import('./Admin')
    root.render(<React.StrictMode><Admin/></React.StrictMode>)
    return
  }
  const [{default: App}, content] = await Promise.all([
    import('./App'),
    fetch('/api/content').then(async response => response.ok ? (await response.json()).content ?? defaultContent : defaultContent)
      .catch(() => defaultContent),
  ])
  document.querySelector('meta[name="description"]')?.setAttribute('content', content.seo.description)
  document.querySelector('link[rel="icon"]')?.setAttribute('href', content.media.favicon)
  root.render(<React.StrictMode><App content={content}/></React.StrictMode>)
}

void start()
