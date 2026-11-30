import {useEffect, useState} from 'react'
import type {FormEvent, ReactNode} from 'react'
import {ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, ChevronDown, ExternalLink, LayoutGrid, LockKeyhole, LogOut, Plus, Search, Upload} from 'lucide-react'
import {capabilityIcons, defaultContent, illustrations} from './content'
import type {Content} from './content'
import './admin.css'

type Snapshot = {revision: string, content: Content}
type Path = (string | number)[]
type Editor = {draft: Content, set: (path: Path, value: unknown) => void}
type FieldProps = {label: string, value: string, change: (value: string) => void, multiline?: boolean, help?: string, options?: Record<string, string>}

const groups: {name: string, sections: [string, string][]}[] = [
  {name: 'Pages', sections: [['home', 'Homepage'], ['pages', 'Page introductions'], ['about', 'About company'], ['expertise', 'Expertise'], ['contact', 'Contact page']]},
  {name: 'Catalog', sections: [['categories', 'Categories'], ['products', 'Products'], ['brands', 'Brand names']]},
  {name: 'Shared content', sections: [['navigation', 'Navigation'], ['advantages', 'Advantages'], ['quote', 'Quote form'], ['support', 'Support menu'], ['dialogs', 'Product and quote dialogs'], ['pageActions', 'Page calls to action'], ['footer', 'Footer']]},
  {name: 'Site settings', sections: [['details', 'Contact details'], ['media', 'Site images'], ['seo', 'Search metadata']]},
]

class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    cache: 'no-store',
    headers: method === 'GET' ? undefined : {'Content-Type': 'application/json', 'X-Content-Editor': 'royal-apex'},
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) throw new ApiError(response.status, result?.error || 'The content server is unavailable. Check that npm start is running.')
  return result
}

function labelFor(key: string) {
  return key.charAt(0).toUpperCase() + key.slice(1).replaceAll('-', ' ')
}

function Field({label, value, change, multiline, help, options}: FieldProps) {
  return <label className="admin-field">
    <span>{label}</span>
    {options ? <select value={value} onChange={event => change(event.target.value)}>
      {Object.entries(options).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select> : multiline ? <textarea rows={3} value={value} onChange={event => change(event.target.value)}/>
      : <input value={value} onChange={event => change(event.target.value)}/>}
    {help && <small>{help}</small>}
  </label>
}

function getAt(content: Content, path: Path): unknown {
  return path.reduce<unknown>((value, key) => Reflect.get(value as object, key), content)
}

function BoundField({editor, path, ...props}: Omit<FieldProps, 'value' | 'change'> & {editor: Editor, path: Path}) {
  return <Field {...props} value={String(getAt(editor.draft, path))} change={value => editor.set(path, value)}/>
}

function Card({title, description, children}: {title: string, description?: string, children: ReactNode}) {
  return <section className="admin-card">
    <h2>{title}</h2>
    {description && <p>{description}</p>}
    {children}
  </section>
}

function CopyFields({editor, group, search = ''}: {editor: Editor, group: keyof Content['copy'], search?: string}) {
  const entries = Object.entries(defaultContent.copy[group]).filter(([key, original]) => {
    const current = String(getAt(editor.draft, ['copy', group, key]))
    return (original + ' ' + current + ' ' + labelFor(key)).toLowerCase().includes(search)
  })
  if (!entries.length) return null
  const title = groups.flatMap(item => item.sections).find(([key]) => key === group)?.[1] || labelFor(group)
  const labels: Record<string, string> = {
    everything: 'Headline — first line', 'your-build': 'Headline — second line',
    needs: 'Headline — third line', one: 'Headline — highlighted word', 'trusted-source': 'Headline — last line',
    'dubai-based-supplier-of-hardware-power-hand': 'Introduction — first line',
    'fasteners-cement-gypsum-blocks-hvac-and-paints': 'Introduction — second line',
    'a-40-000-item-range-across-4': 'Introduction — last line',
  }
  return <Card title={title}>
    <div className="admin-fields">{entries.map(([key, original]) =>
      <BoundField key={key} path={['copy', group, key]} editor={editor}
        label={(group === 'home' && labels[key]) || (original.length <= 65 ? original : labelFor(key))}
        multiline={original.length > 65} help={original.includes('{email}') ? 'Keep {email} where the visitor’s email should appear.' : original.includes('{item}') ? 'Keep {item} where the product name should appear.' : undefined}/>
    )}</div>
  </Card>
}

function Entries<T>({title, item, values, change, create, summary, children}: {
  title: string, item: string, values: T[], change: (values: T[]) => void,
  create: () => T, summary: (value: T) => string, children: (index: number) => ReactNode,
}) {
  const [expanded, setExpanded] = useState(-1)
  function move(index: number, offset: number) {
    const next = [...values]
    const target = index + offset
    const [entry] = next.splice(index, 1)
    next.splice(target, 0, entry)
    change(next)
    if (expanded === index) setExpanded(target)
    else if (expanded === target) setExpanded(index)
  }
  return <Card title={title}>
    <div className="admin-entries">
      {values.map((value, index) => <div className="admin-entry" key={index}>
        <button type="button" className="admin-entry-toggle" aria-expanded={index === expanded} onClick={() => setExpanded(index === expanded ? -1 : index)}>
          <span>{summary(value) || 'New ' + item}</span><ChevronDown size={17}/>
        </button>
        {index === expanded && <div className="admin-entry-body">
          <div className="admin-fields">{children(index)}</div>
          <div className="admin-entry-actions">
            <button type="button" className="admin-button" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={15}/> Move up</button>
            <button type="button" className="admin-button" disabled={index === values.length - 1} onClick={() => move(index, 1)}><ArrowDown size={15}/> Move down</button>
            <button type="button" className="admin-button admin-remove" onClick={() => {change(values.filter((_, i) => i !== index)); setExpanded(-1)}}>Remove {item}</button>
          </div>
        </div>}
      </div>)}
      <button className="admin-button" type="button" onClick={() => {change([...values, create()]); setExpanded(values.length)}}><Plus size={16}/> Add {item}</button>
    </div>
  </Card>
}

function ContentSection({section, editor}: {section: string, editor: Editor}) {
  const {draft, set} = editor
  function field(path: Path, label: string, props?: Partial<FieldProps>) {
    return <BoundField editor={editor} path={path} label={label} {...props}/>
  }
  if (section === 'pages') return <>{Object.keys(defaultContent.pages).map(key => {
    const intro = draft.pages[key as keyof Content['pages']]
    return <Card key={key} title={labelFor(key)}>
      <div className="admin-fields">
        {field(['pages', key, 'crumb'], 'Navigation and breadcrumb label')}
        {field(['pages', key, 'eyebrow'], 'Text above headline')}
        {field(['pages', key, 'heading'], 'Headline')}
        {field(['pages', key, 'emphasis'], 'Highlighted headline line')}
        {field(['pages', key, 'sub'], 'Introduction', {multiline: true})}
        <Field label="Highlights (one per line)" value={intro.meta.join('\n')} multiline change={value => set(['pages', key, 'meta'], value ? value.split('\n') : [])}/>
      </div>
    </Card>
  })}</>
  if (section === 'details') return <Card title="Phone numbers, email and links" description="These details feed the public contact directory, buttons and footer.">
    <div className="admin-fields">
      {Object.entries({sales: 'Sales phone', care: 'Customer care phone', purchase: 'Purchase phone', accounts: 'Accounts phone', delivery: 'Delivery phone'}).map(([key, label]) =>
        <BoundField key={key} editor={editor} path={['contact', key]} label={label} help="International format, starting with +."/>
      )}
      {field(['contact', 'whatsapp'], 'WhatsApp number', {help: 'International format, digits only.'})}
      {field(['contact', 'emails', 0], 'Primary email')}
      {field(['contact', 'emails', 1], 'Secondary email')}
      {field(['contact', 'shop'], 'Online shop URL')}
      {field(['contact', 'mapUrl'], 'Directions URL')}
      {field(['contact', 'mapEmbed'], 'Google Maps embed URL')}
    </div>
  </Card>
  if (section === 'media') return <Card title="Site images" description="Use an HTTPS image URL or the path to an image already hosted on this website.">
    <div className="admin-fields">
      {field(['media', 'logo'], 'Logo URL')}
      {field(['media', 'logoAlt'], 'Logo description')}
      {field(['media', 'favicon'], 'Browser icon URL')}
      {field(['media', 'hero'], 'Homepage hero image URL', {help: 'Leave blank to restore the default hero animation.'})}
      {field(['media', 'heroAlt'], 'Hero image description')}
    </div>
  </Card>
  if (section === 'seo') return <Card title="Page titles and search description">
    <div className="admin-fields">
      {Object.keys(defaultContent.seo.titles).map(page => <BoundField key={page} editor={editor} path={['seo', 'titles', page]} label={labelFor(page) + ' page title'}/>)}
      {field(['seo', 'description'], 'Site description', {multiline: true})}
    </div>
  </Card>
  if (section === 'categories') return <>
    <Entries title="Catalog categories" item="category" values={draft.categories} change={values => set(['categories'], values)}
      create={() => ({id: 'category-' + crypto.randomUUID(), name: '', filter: '', sub: '', count: String(draft.categories.length + 1).padStart(2, '0'), tag: '', image: '', type: 'hardware'})}
      summary={value => value.name}>
      {index => <>{field(['categories', index, 'name'], 'Category name')}
        {field(['categories', index, 'filter'], 'Product filter label')}
        {field(['categories', index, 'sub'], 'Description', {multiline: true})}
        {field(['categories', index, 'tag'], 'Card tagline')}
        {field(['categories', index, 'count'], 'Card number')}
        {field(['categories', index, 'type'], 'Illustration', {options: illustrations})}
        {field(['categories', index, 'image'], 'Optional image URL')}</>}
    </Entries>
    <CopyFields group="categories" editor={editor}/>
  </>
  if (section === 'products') return <>
    <Entries title="Product catalog" item="product" values={draft.products} change={values => set(['products'], values)}
      create={() => ({id: '', name: '', category: draft.categories[0]?.id || '', detail: '', image: '', type: 'hardware', specs: []})}
      summary={value => [value.id, value.name].filter(Boolean).join(' · ')}>
      {index => {
        const {category: categoryId, specs} = draft.products[index]
        const categoryOptions = Object.fromEntries(draft.categories.map(category => [category.id, category.name || 'New category']))
        if (categoryId && !Object.hasOwn(categoryOptions, categoryId)) categoryOptions[categoryId] = 'Removed category — pick a replacement'
        const update = (value: typeof specs) => set(['products', index, 'specs'], value)
        return <>
          {field(['products', index, 'id'], 'Product code')}
          {field(['products', index, 'name'], 'Product name')}
          {field(['products', index, 'category'], 'Category', {options: {'': 'Choose a category', ...categoryOptions}})}
          {field(['products', index, 'type'], 'Illustration', {options: illustrations})}
          {field(['products', index, 'image'], 'Optional image URL')}
          {field(['products', index, 'detail'], 'Description', {multiline: true})}
          <div className="admin-specs">
            <h3>Specifications</h3>
            {specs.map((_, position) => <div className="admin-spec" key={position}>
              {field(['products', index, 'specs', position, 'name'], 'Name')}
              {field(['products', index, 'specs', position, 'value'], 'Value')}
              <button type="button" className="admin-button admin-remove" onClick={() => update(specs.filter((_, i) => i !== position))}>Remove</button>
            </div>)}
            <button className="admin-button" type="button" onClick={() => update([...specs, {name: '', value: ''}])}><Plus size={16}/> Add specification</button>
          </div>
        </>
      }}
    </Entries>
    <CopyFields group="products" editor={editor}/>
  </>
  if (section === 'home') return <>
    <CopyFields group="home" editor={editor}/>
    <Entries title="Homepage and About statistics" item="statistic" values={draft.metrics} change={value => set(['metrics'], value)}
      create={() => ({number: '', suffix: '', label: ''})} summary={value => value.label}>
      {i => <>{field(['metrics', i, 'number'], 'Number')}{field(['metrics', i, 'suffix'], 'Suffix')}{field(['metrics', i, 'label'], 'Description')}</>}
    </Entries>
    <CopyFields group="metrics" editor={editor}/>
  </>
  if (section === 'expertise') return <>
    <CopyFields group="expertise" editor={editor}/>
    <Entries title="Capabilities" item="capability" values={draft.capabilities} change={values => set(['capabilities'], values)}
      create={() => ({icon: 'Package', title: '', text: ''})} summary={value => value.title}>
      {i => <>{field(['capabilities', i, 'title'], 'Title')}{field(['capabilities', i, 'icon'], 'Icon', {options: capabilityIcons})}
        {field(['capabilities', i, 'text'], 'Description', {multiline: true})}</>}
    </Entries>
  </>
  return <><CopyFields group={section as keyof Content['copy']} editor={editor}/>
    {section === 'contact' && <CopyFields group="directory" editor={editor}/>}
  </>
}

export default function Admin() {
  const [loading, setLoading] = useState(true)
  const [signedIn, setSignedIn] = useState(false)
  const [password, setPassword] = useState('')
  const [saved, setSaved] = useState<Snapshot>()
  const [draft, setDraft] = useState<Content>()
  const [section, setSection] = useState('home')
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [working, setWorking] = useState(false)
  const dirty = Boolean(draft && draft !== saved?.content)

  async function loadContent() {
    const snapshot = await request<Snapshot>('/api/content')
    setSaved(snapshot)
    setDraft(snapshot.content)
  }

  useEffect(() => {
    document.title = 'Website Admin | Royal Apex'
    request<{authenticated: boolean}>('/api/admin/session')
      .then(async session => {
        if (session.authenticated) await loadContent()
        setSignedIn(session.authenticated)
      })
      .catch(problem => setError(problem.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!dirty) return
    function warn(event: BeforeUnloadEvent) { event.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  async function login(event: FormEvent) {
    event.preventDefault()
    setWorking(true)
    setError('')
    try {
      await request('/api/admin/session', 'POST', {password})
      if (!draft) await loadContent()
      setPassword('')
      setSignedIn(true)
    } catch (problem) {setError((problem as Error).message)}
    finally {setWorking(false)}
  }

  async function logout() {
    if (dirty && !window.confirm('Sign out and discard your unpublished changes?')) return
    setWorking(true)
    try {
      await request('/api/admin/session', 'DELETE')
      setDraft(undefined)
      setSaved(undefined)
      setNotice('')
      setError('')
      setSignedIn(false)
    } catch (problem) {setError((problem as Error).message)}
    finally {setWorking(false)}
  }

  async function publish() {
    if (!saved || !draft) return
    setWorking(true)
    setNotice('')
    setError('')
    try {
      const result = await request<Snapshot>('/api/admin/content', 'PUT', {revision: saved.revision, content: draft})
      setSaved(result)
      setDraft(result.content)
      setNotice('Changes published to the website.')
    } catch (problem) {
      setError((problem as Error).message)
      if (problem instanceof ApiError && problem.status === 401) setSignedIn(false)
    } finally {setWorking(false)}
  }

  if (loading || !signedIn || !draft) return <main className="admin-login">
    <a className="admin-back" href="/"><ArrowLeft size={16}/> Back to website</a>
    <section className="admin-login-card">
      <div className="admin-login-icon"><LockKeyhole size={25}/></div>
      <h1>Website admin</h1>
      <p>{loading ? 'Checking your session…' : 'Sign in to edit and publish Royal Apex website content.'}</p>
      {error && <div className="admin-alert" role="alert">{error}</div>}
      {!loading && <form onSubmit={login}>
        <label className="admin-field"><span>Admin password</span><input type="password" required autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)}/></label>
        <button className="admin-button admin-primary" disabled={working}>{working ? 'Signing in…' : 'Sign in'}<ArrowRight size={17}/></button>
      </form>}
    </section>
  </main>

  const editor: Editor = {draft, set: (path, value) => {
    setDraft(current => {
      if (!current) return current
      const next = structuredClone(current)
      Reflect.set(getAt(next, path.slice(0, -1)) as object, path[path.length - 1], value)
      return next
    })
    setNotice('')
  }}
  const search = query.trim().toLowerCase()
  const title = groups.flatMap(group => group.sections).find(([key]) => key === section)?.[1]
  return <div className="admin-shell">
    <header className="admin-header">
      <div className="admin-identity"><LayoutGrid size={20}/><div><strong>Royal Apex</strong><span>Website admin</span></div></div>
      <div className="admin-toolbar">
        <a className="admin-button admin-view" href="/" target="_blank" rel="noreferrer">View website <ExternalLink size={15}/></a>
        <button className="admin-button admin-logout" type="button" onClick={logout} disabled={working}><LogOut size={16}/> Sign out</button>
        <button className="admin-button admin-primary" type="button" onClick={publish} disabled={!dirty || working}><Upload size={16}/>{working ? 'Please wait…' : 'Publish changes'}</button>
      </div>
    </header>
    <div className="admin-layout">
      <nav className="admin-sidebar" aria-label="Content sections">
        {groups.map(group => <div key={group.name} className="admin-nav-group"><h2>{group.name}</h2>
          {group.sections.map(([key, name]) => <button key={key} type="button" aria-current={!search && key === section ? 'page' : undefined}
            onClick={() => {setSection(key); setQuery('')}}>{name}</button>)}
        </div>)}
      </nav>
      <main className="admin-main">
        <div className="admin-page-head"><div><h1>{search ? 'Search website copy' : title}</h1><p>{dirty ? 'Unpublished changes' : 'All changes are published'}</p></div>
          <label className="admin-search"><Search size={17}/><input type="search" aria-label="Search website copy" placeholder="Search website copy" value={query} onChange={event => setQuery(event.target.value)}/></label>
        </div>
        {error && <div className="admin-alert" role="alert">{error}</div>}
        {notice && <div className="admin-notice" role="status"><Check size={16}/>{notice}</div>}
        <fieldset className="admin-fields-container" disabled={working}>
          {search ? <>
            {Object.keys(defaultContent.copy).map(key => <CopyFields key={key} group={key as keyof Content['copy']} editor={editor} search={search}/>)}
            <p className="admin-empty">No matching website copy.</p>
          </> : <ContentSection key={section} section={section} editor={editor}/>}
        </fieldset>
      </main>
    </div>
  </div>
}
