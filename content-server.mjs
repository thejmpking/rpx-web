import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { readFile, mkdir, rename, writeFile, unlink } from 'node:fs/promises'
import path from 'node:path'
import defaults from './src/content-defaults.json' with { type: 'json' }

const MAX_BODY = 2 * 1024 * 1024
const SESSION_AGE = 8 * 60 * 60
const MIN_PASSWORD_LENGTH = 12
const COOKIE = 'royal_apex_admin'
const ART = new Set(defaults.categories.map(item => item.type))
const ICONS = new Set(defaults.capabilities.map(item => item.icon))
const URL_PATH = /^\/(?!\/)[^\s\\]*$/
const sha = input => createHash('sha256').update(input).digest()

class InputError extends Error {}

function record(shape, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new InputError('Invalid content structure.')
  return Object.fromEntries(Object.entries(shape).map(([key, parse]) => [key, parse(input[key])]))
}

function list(input, parse, limit, min = 0) {
  if (!Array.isArray(input) || input.length > limit || input.length < min) throw new InputError('Invalid number of entries in a content list.')
  return input.map(parse)
}

function string(input, max = 4000) {
  if (typeof input !== 'string' || input.length > max) throw new InputError('A content field is invalid or too long.')
  return input
}

function required(input, label, max = 200) {
  const value = string(input, max).trim()
  if (!value) throw new InputError(label + ' is required.')
  return value
}

function url(input, label, {local, optional, map} = {}) {
  const value = string(input, 2000).trim()
  if ((optional && !value) || (local && URL_PATH.test(value))) return value
  try {
    const parsed = new URL(value)
    const googleMap = ['maps.google.com', 'www.google.com'].includes(parsed.hostname) && parsed.pathname.startsWith('/maps')
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password && (!map || googleMap)) return parsed.href
  } catch { /* Report validation error below. */ }
  throw new InputError(label + (map ? ' must be a Google Maps HTTPS embed URL.' : ' must be an HTTPS URL' + (local ? ' or a site-relative path.' : '.')))
}

function phone(input, label, whatsapp = false) {
  const value = string(input, 30).trim()
  if (!(whatsapp ? /^\d{7,15}$/ : /^\+\d{7,15}$/).test(value)) {
    throw new InputError(label + ' needs an international phone number ' + (whatsapp ? 'using digits only.' : 'starting with +.'))
  }
  return value
}

function plain(shape, input) {
  return record(Object.fromEntries(Object.keys(shape).map(key => [key, value => string(value)])), input)
}

function normalizeContent(input) {
  const img = value => url(value, 'Image', {local: true, optional: true})
  const choice = (value, options, label) => {
    if (!options.has(value)) throw new InputError('Choose a valid ' + label + '.')
    return value
  }
  const named = (value, label) => required(value, label, 150)
  const content = record({
    media: value => record({
      logo: item => url(item, 'Logo', {local: true}),
      logoAlt: item => required(item, 'Logo description'),
      favicon: item => url(item, 'Favicon', {local: true}),
      hero: img, heroAlt: string,
    }, value),
    contact: value => record({
      whatsapp: item => phone(item, 'WhatsApp', true),
      ...Object.fromEntries(['sales', 'care', 'purchase', 'accounts', 'delivery'].map(key => [key, item => phone(item, key)])),
      shop: item => url(item, 'Shop URL'),
      emails: items => list(items, item => {
        const email = required(item, 'Email')
        if (!/^[^\s@<>,;:?&#%]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) throw new InputError('Enter valid contact email addresses.')
        return email
      }, 2, 2),
      mapUrl: item => url(item, 'Directions URL'),
      mapEmbed: item => url(item, 'Map embed URL', {map: true}),
    }, value),
    seo: value => record({
      titles: item => record(Object.fromEntries(Object.keys(defaults.seo.titles).map(page => [page, title => required(title, page + ' page title')])), item),
      description: item => required(item, 'Search description', 1000),
    }, value),
    pages: value => record(Object.fromEntries(Object.keys(defaults.pages).map(page => [page, item => record({
      crumb: entry => required(entry, 'Navigation label'), eyebrow: string, heading: string,
      emphasis: string, sub: string, meta: entries => list(entries, entry => string(entry, 200), 20),
    }, item)])), value),
    copy: value => record(Object.fromEntries(Object.entries(defaults.copy).map(([group, shape]) => [group, item => plain(shape, item)])), value),
    metrics: value => list(value, item => plain({number: '', suffix: '', label: ''}, item), 30),
    capabilities: value => list(value, item => record({
      icon: entry => choice(entry, ICONS, 'capability icon'),
      title: entry => named(entry, 'Capability title'), text: string,
    }, item), 100),
    categories: value => list(value, item => record({
      id: entry => {
        if (typeof entry !== 'string' || !/^[a-z0-9-]{1,80}$/.test(entry)) throw new InputError('Invalid category ID.')
        return entry
      },
      name: entry => named(entry, 'Category name'), filter: entry => named(entry, 'Filter label'),
      sub: string, count: entry => string(entry, 30), tag: string, image: img,
      type: entry => choice(entry, ART, 'category illustration'),
    }, item), 200),
    products: value => list(value, item => record({
      id: entry => named(entry, 'Product code'), name: entry => named(entry, 'Product name'),
      category: entry => required(entry, 'Product category', 80), detail: string, image: img,
      type: entry => choice(entry, ART, 'product illustration'),
      specs: entries => list(entries, entry => record({
        name: label => named(label, 'Specification name'), value: string,
      }, entry), 100),
    }, item), 2000),
  }, input)
  const identifiers = new Set(content.categories.map(category => category.id))
  if (identifiers.size !== content.categories.length) throw new InputError('Category IDs must be unique.')
  if (new Set(content.categories.map(category => category.name.toLowerCase())).size !== content.categories.length) throw new InputError('Category names must be unique.')
  if (new Set(content.products.map(product => product.id.toLowerCase())).size !== content.products.length) throw new InputError('Product codes must be unique.')
  const unassigned = content.products.find(product => !identifiers.has(product.category))
  if (unassigned) throw new InputError('Choose an existing category for ' + unassigned.name + '.')
  return content
}

async function readJson(req, max = MAX_BODY) {
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new InputError('Send a JSON request.')
  }
  let bytes = 0
  const chunks = []
  for await (const chunk of req.iterator({destroyOnReturn: false})) {
    bytes += chunk.length
    if (bytes > max) {
      req.resume()
      throw new InputError('This request is too large.')
    }
    chunks.push(chunk)
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) }
  catch { throw new InputError('Invalid JSON request.') }
}

export async function createContentServer(json) {
  const file = path.resolve(process.env.CONTENT_FILE || 'data/site-content.json')
  const password = process.env.ADMIN_PASSWORD || ''
  const passwordHash = password.length >= MIN_PASSWORD_LENGTH ? sha(password) : null
  const sessions = new Map()
  let failedLogins = []
  let published = {revision: 'initial', content: defaults}
  try {
    const saved = JSON.parse(await readFile(file, 'utf8'))
    if (typeof saved.revision !== 'string') throw new Error('Missing content revision.')
    published = {revision: saved.revision, content: normalizeContent(saved.content)}
  } catch (error) {
    if (error.code !== 'ENOENT') throw new Error('Could not load published content from ' + file, {cause: error})
  }
  let writes = Promise.resolve()

  function publish(revision, content) {
    const write = writes.then(async () => {
      if (revision !== published.revision) return null
      const next = {revision: randomBytes(16).toString('hex'), content}
      const temporary = file + '.' + next.revision + '.tmp'
      await mkdir(path.dirname(file), {recursive: true})
      try {
        await writeFile(temporary, JSON.stringify(next, null, 2) + '\n', {flag: 'wx', mode: 0o600})
        await rename(temporary, file)
      } finally {
        await unlink(temporary).catch(() => {})
      }
      published = next
      return next
    })
    writes = write.catch(() => {})
    return write
  }

  function cookie(res, token, age) {
    const secure = process.env.ADMIN_SECURE_COOKIE === 'false' ? '' : '; Secure'
    res.setHeader('Set-Cookie', COOKIE + '=' + token + '; Max-Age=' + age + '; Path=/api/admin; HttpOnly; SameSite=Strict' + secure)
  }

  async function handle(req, res, route) {
    const method = req.method
    if (route === '/api/content') {
      if (method !== 'GET') return json(res, 405, {error: 'Method not allowed.'})
      return json(res, 200, published)
    }
    const sessionRoute = route === '/api/admin/session'
    const publishing = route === '/api/admin/content' && method === 'PUT'
    if (!sessionRoute && !publishing) return json(res, 404, {error: 'Not found.'})
    if (!passwordHash) return json(res, 503, {error: 'Set ADMIN_PASSWORD to at least ' + MIN_PASSWORD_LENGTH + ' characters on the server, then restart it.'})
    if (method !== 'GET' && (req.headers['x-content-editor'] !== 'royal-apex' || req.headers['sec-fetch-site'] === 'cross-site')) {
      return json(res, 403, {error: 'This request must come from the content editor.'})
    }
    const now = Date.now()
    for (const [token, expires] of sessions) if (expires <= now) sessions.delete(token)
    const token = req.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1)
    try {
      if (sessionRoute && method === 'GET') return json(res, 200, {authenticated: sessions.has(token)})
      if (sessionRoute && method === 'POST') {
        const credentials = await readJson(req, 4096)
        failedLogins = failedLogins.filter(at => now - at < 60_000)
        if (failedLogins.length >= 10) return json(res, 429, {error: 'Too many sign-in attempts. Try again in a minute.'})
        if (typeof credentials?.password !== 'string' || !timingSafeEqual(sha(credentials.password), passwordHash)) {
          failedLogins.push(now)
          return json(res, 401, {error: 'Incorrect password.'})
        }
        sessions.delete(token)
        if (sessions.size >= 100) sessions.delete(sessions.keys().next().value)
        const nextToken = randomBytes(32).toString('hex')
        sessions.set(nextToken, now + SESSION_AGE * 1000)
        cookie(res, nextToken, SESSION_AGE)
        return json(res, 200, {authenticated: true})
      }
      if (sessionRoute && method === 'DELETE') {
        sessions.delete(token)
        cookie(res, '', 0)
        return json(res, 200, {authenticated: false})
      }
      if (!publishing) return json(res, 405, {error: 'Method not allowed.'})
      if (!sessions.has(token)) return json(res, 401, {error: 'Your session has expired. Sign in again to publish.'})
      const draft = await readJson(req)
      const next = await publish(draft?.revision, normalizeContent(draft?.content))
      if (!next) return json(res, 409, {error: 'Someone published a newer version. Reload the editor before publishing again.'})
      return json(res, 200, next)
    } catch (error) {
      if (error instanceof InputError) return json(res, 400, {error: error.message})
      console.error('Content API failed:', error)
      return json(res, 500, {error: 'The server could not save or load content.'})
    }
  }

  return {handle, current: () => published.content}
}
