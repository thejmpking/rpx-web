import http from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import nodemailer from 'nodemailer'
import { createContentServer } from './content-server.mjs'

try { process.loadEnvFile('.env') } catch { /* no env file: mail stays disabled */ }

const PORT = Number(process.env.PORT || 3000)
const ROOT = path.resolve('dist')
const MAIL_TO = (process.env.MAIL_TO || '').split(',').map(value => value.trim()).filter(Boolean)
const MAIL_FROM = process.env.MAIL_FROM || process.env.SMTP_USER || ''
const mailReady = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && MAIL_FROM && MAIL_TO.length)

const transporter = mailReady ? nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 465),
  secure: String(process.env.SMTP_SECURE || 'true') !== 'false',
  auth: {user: process.env.SMTP_USER, pass: process.env.SMTP_PASS},
  connectionTimeout: 12000,
  greetingTimeout: 12000,
  socketTimeout: 20000,
}) : null

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

const hits = new Map()
function allowed(ip) {
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter(at => now - at < 10 * 60 * 1000)
  if (recent.length >= 5) return false
  recent.push(now)
  hits.set(ip, recent)
  return true
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, {'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', ...headers})
  res.end(body)
}
function json(res, status, data) {
  send(res, status, JSON.stringify(data), {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'})
}
function text(value, max = 300) {
  return typeof value === 'string' ? value.replace(/[\r\n]+/g, ' ').trim().slice(0, max) : ''
}
function notes(value) {
  return typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim().slice(0, 2000) : ''
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]))
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', chunk => {
      size += chunk.length
      if (size > 32 * 1024) {reject(new Error('Request is too large')); req.destroy(); return}
      chunks.push(chunk)
    })
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')) }
      catch { reject(new Error('Invalid request')) }
    })
    req.on('error', reject)
  })
}

function validate(data) {
  const name = text(data?.name, 120)
  const company = text(data?.company, 160)
  const email = text(data?.email, 200)
  if (!name) return 'Your name is required.'
  if (!company) return 'Company name is required.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'A valid work email is required.'
  if (!text(data?.category, 160)) return 'Product category is required.'
  if (!text(data?.quantity, 200)) return 'Quantity or requirement is required.'
  return ''
}

function buildMail(data) {
  const request = {
    name: text(data.name, 120),
    company: text(data.company, 160),
    email: text(data.email, 200),
    category: text(data.category, 160),
    quantity: text(data.quantity, 200),
    notes: notes(data.notes),
    items: Array.isArray(data.items) ? data.items.filter(item => typeof item === 'string').map(item => text(item, 120)).filter(Boolean).slice(0, 30) : [],
  }
  const rows = [
    ['Name', request.name],
    ['Company', request.company],
    ['Work email', request.email],
    ['Category', request.category],
    ['Quantity / requirement', request.quantity],
    ['Selected items', request.items.join(', ') || 'General enquiry'],
    ['Notes', request.notes || '—'],
  ]
  const plain = ['Royal Apex website quote request', '', ...rows.map(([label, value]) => `${label}: ${value}`), '', `Submitted: ${new Date().toISOString()}`].join('\n')
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#11152E;max-width:640px">
    <h2 style="margin:0 0 4px;font-size:20px">Royal Apex quote request</h2>
    <p style="color:#5F6988;font-size:12px;margin:0 0 18px">Submitted from the website contact form.</p>
    <table style="border-collapse:collapse;width:100%;font-size:13px">${rows.map(([label, value]) => `<tr><th style="text-align:left;padding:9px 12px;border-bottom:1px solid #E3E7F1;color:#5F6988;font-weight:400;width:34%">${escapeHtml(label)}</th><td style="padding:9px 12px;border-bottom:1px solid #E3E7F1">${escapeHtml(value).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>
    <p style="color:#8A93AD;font-size:11px;margin:18px 0 0">Reply directly to this email to reach ${escapeHtml(request.email)}.</p>
  </div>`
  return {request, plain, html}
}

function serveFile(req, res, file, status = 200) {
  const ext = path.extname(file).toLowerCase()
  const immutable = file.includes(`${path.sep}assets${path.sep}`)
  res.writeHead(status, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  })
  if (req.method === 'HEAD') { res.end(); return }
  createReadStream(file).pipe(res)
}

const contentServer = await createContentServer(json)
const pageKeys = {'/': 'home', '/products': 'products', '/about': 'about', '/expertise': 'expertise', '/contact': 'contact'}

async function servePage(req, res, file, pathname) {
  const {seo, media} = contentServer.current()
  const route = pathname.replace(/\/+$/, '') || '/'
  const admin = route === '/admin'
  const page = Object.hasOwn(pageKeys, route) ? pageKeys[route] : 'home'
  try {
    const source = await readFile(file, 'utf8')
    const html = source
      .replace(/<title>[^<]*<\/title>/, () => '<title>' + escapeHtml(admin ? 'Website Admin | Royal Apex' : seo.titles[page]) + '</title>')
      .replace(/(<meta name="description" content=")[^"]*/, (_, start) => start + escapeHtml(seo.description))
      .replace(/(<link rel="icon" type="image\/svg\+xml" href=")[^"]*/, () => '<link rel="icon" href="' + escapeHtml(media.favicon))
      .replace('</head>', admin ? '<meta name="robots" content="noindex" /></head>' : '</head>')
    return send(res, 200, req.method === 'HEAD' ? '' : html, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
      ...(admin ? {'X-Robots-Tag': 'noindex', 'X-Frame-Options': 'DENY'} : {}),
    })
  } catch (error) {
    console.error('Could not serve website HTML:', error)
    return send(res, 500, 'The website could not be loaded.')
  }
}

const server = http.createServer(async (req, res) => {
  let pathname
  try { pathname = decodeURIComponent(new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname) }
  catch { return send(res, 400, 'Bad request', {'Content-Type': 'text/plain; charset=utf-8'}) }

  if (pathname === '/api/health') {
    return json(res, 200, {ok: true, mail: mailReady})
  }

  if (pathname === '/api/content' || pathname.startsWith('/api/admin/')) return contentServer.handle(req, res, pathname)

  if (pathname === '/api/enquiry') {
    if (req.method !== 'POST') return json(res, 405, {ok: false, error: 'Method not allowed'})
    if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) return json(res, 415, {ok: false, error: 'Content-Type must be application/json'})
    if (!transporter) return json(res, 503, {ok: false, error: 'Email sending is not configured on this server.'})
    const ip = req.socket.remoteAddress || 'unknown'
    if (!allowed(ip)) return json(res, 429, {ok: false, error: 'Too many requests. Please try again in a few minutes.'})
    let data
    try { data = await readBody(req) }
    catch (error) { return json(res, 400, {ok: false, error: error.message}) }
    const problem = validate(data)
    if (problem) return json(res, 400, {ok: false, error: problem})
    const mail = buildMail(data)
    try {
      await transporter.sendMail({
        from: MAIL_FROM,
        to: MAIL_TO,
        replyTo: mail.request.email,
        subject: `Quote request — ${mail.request.company} (${mail.request.category})`,
        text: mail.plain,
        html: mail.html,
      })
      return json(res, 200, {ok: true})
    } catch (error) {
      console.error(`[mail] send failed: ${error.message}`)
      return json(res, 502, {ok: false, error: 'We could not send your request right now. Please email or call us instead.'})
    }
  }

  if (pathname.startsWith('/api/')) return json(res, 404, {ok: false, error: 'Not found'})
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed', {'Content-Type': 'text/plain; charset=utf-8'})

  const candidate = path.join(ROOT, pathname)
  if (!(candidate === ROOT || candidate.startsWith(ROOT + path.sep))) return send(res, 403, 'Forbidden', {'Content-Type': 'text/plain; charset=utf-8'})
  if (existsSync(candidate) && statSync(candidate).isFile()) return serveFile(req, res, candidate)
  if (path.extname(pathname)) return send(res, 404, 'Not found', {'Content-Type': 'text/plain; charset=utf-8'})
  const index = path.join(ROOT, 'index.html')
  if (existsSync(index)) return servePage(req, res, index, pathname)
  return send(res, 404, 'Not found', {'Content-Type': 'text/plain; charset=utf-8'})
})

server.listen(PORT, () => {
  console.log(`Royal Apex server listening on http://localhost:${PORT}`)
  console.log(`Email delivery: ${mailReady ? `configured for ${MAIL_TO.join(', ')}` : 'not configured (set SMTP_* and MAIL_TO)'}`)
  if (transporter) transporter.verify()
    .then(() => console.log('SMTP connection verified.'))
    .catch(error => console.error(`SMTP verification failed: ${error.message}`))
})
