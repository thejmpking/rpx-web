import { useEffect, useRef, useState } from 'react'
import type { ReactNode, PointerEvent, MouseEvent as ReactMouseEvent } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import Lenis from 'lenis'
import './styles.css'
import { ArrowUpRight, ArrowRight, Plus, X, Check, ChevronRight, ChevronLeft, Menu, MapPin, ShieldCheck, Truck, Headphones, Layers3, Drill, Hammer, Bolt, Boxes, Blocks, Ruler, Thermometer, PaintBucket, Package, Download, Minus, MessageCircle, MoveUpRight, Box, Pause, Play, Phone, ShoppingCart, ReceiptText, Navigation, TriangleAlert, LifeBuoy } from 'lucide-react'

import { defaultContent } from './content'
import type { Content, Page, Product } from './content'

const PAGE_PATHS: Record<Page, string> = {home: '/', products: '/products', about: '/about', expertise: '/expertise', contact: '/contact'}
function pageFromLocation(): Page {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  return (Object.keys(PAGE_PATHS) as Page[]).find(key => PAGE_PATHS[key] === path) ?? 'home'
}
function HeroMedia({media}: {media: Content['media']}) {
  const [paused, setPaused] = useState(false)
  const hero = media.hero || defaultContent.media.hero
  const alt = media.hero ? media.heroAlt : defaultContent.media.heroAlt
  const builtIn = hero === defaultContent.media.hero
  const still = '/hero-materials.webp'

  return <>
    <picture className="hero-media">
      {builtIn && <source media="(prefers-reduced-motion: reduce)" srcSet={still}/>}
      <img className="hero-image" src={builtIn && paused ? still : hero} alt={alt} width={500} height={500}/>
    </picture>
    {builtIn && <button className="hero-animation-toggle" type="button"
      aria-label={paused ? 'Play hero animation' : 'Pause hero animation'} onClick={() => setPaused(value => !value)}>
      {paused ? <Play size={15}/> : <Pause size={15}/>}
    </button>}
  </>
}
function displayPhone(number: string) {
  return number.replace(/^\+?971(\d{1,2})(\d{3})(\d{4})$/, '0$1 $2 $3')
}

const icons: Record<string, typeof Package> = {
  hardware: Package, tools: Drill, hand: Hammer, fasteners: Bolt, cement: Boxes,
  boards: Blocks, measuring: Ruler, hvac: Thermometer, paints: PaintBucket,
  Package, ShieldCheck, Boxes, Truck, Thermometer, Headphones,
}

function ContentIcon({name, size}: {name: string, size: number}) {
  const Icon = icons[name] || Package
  return <Icon size={size}/>
}

function CatalogArt({item}: {item: {type: string, image: string}}) {
  return item.image
    ? <img className="catalog-image" src={item.image} alt="" loading="lazy"/>
    : <ProductArt type={item.type}/>
}

function Logo({media, onHome}: {media: Content["media"], onHome?: (e: ReactMouseEvent<HTMLAnchorElement>) => void}) {
  return <a className="brand" href="/" onClick={onHome}><img className="brand-logo" src={media.logo} alt={media.logoAlt} width={1444} height={259}/></a>
}
function Magnetic({children, className = '', onClick, href}: {children: ReactNode, className?: string, onClick?: () => void, href?: string}) {
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, {stiffness: 220, damping: 18}), sy = useSpring(y, {stiffness: 220, damping: 18})
  const reduced = useReducedMotion()
  function move(e: PointerEvent<HTMLElement>) { if (reduced || e.pointerType === 'touch') return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * .12); y.set((e.clientY - r.top - r.height / 2) * .18) }
  const props = {className: `button ${className}`, style: {x: sx, y: sy}, onPointerMove: move, onPointerLeave: () => {x.set(0); y.set(0)}}
  return href ? <motion.a {...props} href={href}>{children}</motion.a> : <motion.button {...props} onClick={onClick}>{children}</motion.button>
}
function Reveal({children, className = ''}: {children: ReactNode, className?: string}) {
  const reduced = useReducedMotion()
  return <motion.div className={className} initial={reduced ? false : {opacity: 0, y: 24}} whileInView={{opacity: 1, y: 0}} viewport={{once: true, amount: .12}} transition={{duration: .65, ease: [.22, 1, .36, 1]}}>{children}</motion.div>
}
function ProductArt({type}: {type: string}) {
  const id = `steel-${type}`
  return <svg className={`product-art art-${type}`} viewBox="0 0 300 200" fill="none" aria-hidden="true">
    <defs><linearGradient id={id} x1="70" y1="40" x2="240" y2="170" gradientUnits="userSpaceOnUse"><stop stopColor="#eef1f6"/><stop offset=".32" stopColor="#a7b1c2"/><stop offset=".55" stopColor="#545f74"/><stop offset=".7" stopColor="#b3bdcb"/><stop offset="1" stopColor="#3d4657"/></linearGradient><linearGradient id={`${id}-orange`} x1="90" y1="50" x2="200" y2="160"><stop stopColor="#6C7BD0"/><stop offset="1" stopColor="#2A347D"/></linearGradient><filter id={`${id}-shadow`}><feGaussianBlur stdDeviation="9"/></filter></defs>
    <ellipse cx="155" cy="174" rx="83" ry="9" fill="#2A347D" opacity=".18" filter={`url(#${id}-shadow)`}/>
    {type === 'hardware' && <g transform="rotate(-14 150 100)"><rect x="86" y="46" width="62" height="108" rx="10" fill={`url(#${id})`}/><rect x="152" y="46" width="62" height="108" rx="10" fill={`url(#${id})`}/><rect x="140" y="40" width="20" height="120" rx="9" fill="#C6CDD8"/><path d="M140 62h20m-20 76h20" stroke="#8A93AD" strokeWidth="3"/>{[[108,66],[108,100],[108,134],[192,66],[192,100],[192,134]].map(([x,y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="6" fill="#4B5578"/><path d={`M${x-3} ${y}h6`} stroke="#C6CDD8" strokeWidth="1.5"/></g>)}<path d="M96 54h42M162 54h42" stroke="#fff" strokeWidth="3" opacity=".4"/></g>}
    {type === 'hand' && <g><g transform="rotate(38 150 104)"><rect x="56" y="98" width="114" height="9" rx="4" fill="#AEB8C9"/><path d="M170 94h28l16 8-16 8h-28z" fill="#C6CDD8"/><rect x="34" y="86" width="40" height="33" rx="13" fill={`url(#${id}-orange)`}/><path d="M46 94v17M56 94v17" stroke="#2A347D" strokeWidth="2" opacity=".35"/></g><g transform="rotate(-26 150 108)"><rect x="88" y="96" width="124" height="24" rx="12" fill={`url(#${id})`}/><circle cx="92" cy="108" r="32" fill={`url(#${id})`}/><circle cx="92" cy="108" r="16" fill="#3D4657"/><circle cx="212" cy="108" r="28" fill={`url(#${id})`}/><circle cx="212" cy="108" r="13" fill="#3D4657"/><path d="M78 88a22 22 0 0 1 16 5" stroke="#fff" strokeWidth="3" opacity=".5"/></g></g>}
    {type === 'tools' && <g transform="rotate(-17 150 110)"><path d="M84 54h92l22 17-4 54h-55l-10-26H84V54Z" fill={`url(#${id}-orange)`}/><path d="M58 61h37v31H58z" fill={`url(#${id})`}/><path d="M41 69h20v16H41z" fill="#858d95"/><path d="M30 74h18v6H30z" fill="#c4ccd1"/><path d="m148 117 39 4-8 49-35-3 4-50Z" fill="#292e33"/><path d="m138 163 48 4 8 22h-64l8-26Z" fill="#373c41"/><path d="m139 165 44 3" stroke="#6C7BD0" strokeWidth="5"/><path d="M176 67h17v34h-17z" fill="#262a2e"/><path d="M110 63h42m-42 8h42m-42 8h42" stroke="#2A347D" strokeWidth="3"/></g>}
    {type === 'fasteners' && <g transform="rotate(-31 150 100)"><path d="m100 90 16-27 33 1 16 27-16 27h-33l-16-28Z" fill={`url(#${id})`}/><path d="m114 91 10-14h17l9 14-9 14h-17l-10-14Z" fill="#303840"/><path d="M155 83h92v24h-92z" fill={`url(#${id})`}/>{[169,179,189,199,209,219,229,239].map(x => <path key={x} d={`m${x} 83-6 24`} stroke="#3b4550" strokeWidth="2"/>)}<path d="m72 135 12-20h25l13 20-13 21H84l-12-21Z" fill={`url(#${id})`}/><circle cx="97" cy="135" r="10" fill="#282e35"/><path d="m137 143 12-20h25l13 20-13 21h-25l-12-21Z" fill={`url(#${id})`}/><circle cx="162" cy="143" r="10" fill="#282e35"/></g>}
    {type === 'cement' && <g transform="rotate(-6 150 110)"><path d="M92 78h112l14 20v52c0 9-7 16-16 16H94c-9 0-16-7-16-16V98l14-20Z" fill="#F4F6FB" stroke="#D5DAE8"/><path d="M92 78h112l10 14H82l10-14Z" fill="#E3E7F1" stroke="#D5DAE8"/><path d="M78 116h140v26H78z" fill={`url(#${id}-orange)`}/><path d="M96 124h42M96 132h26" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".9"/><path d="M96 152h96" stroke="#D5DAE8" strokeWidth="2"/><path d="M70 168h160" stroke="#C3CADD" strokeWidth="2"/></g>}
    {type === 'boards' && <g><g transform="translate(-4,6)"><path d="m58 118 84-34 82 30-86 38-80-34Z" fill="#EFF2F8" stroke="#D5DAE8"/><path d="m58 118 80 34v14l-80-34v-14Z" fill="#C6CDD8"/><path d="m138 152 86-38v14l-86 38v-14Z" fill="#AAB4C4"/><path d="m70 110 74-30 72 26" stroke="#fff" strokeWidth="3" opacity=".8"/></g><g transform="rotate(-4 220 148)"><rect x="176" y="126" width="94" height="46" rx="5" fill="#E6EAF2" stroke="#C3CADD"/><rect x="189" y="138" width="28" height="22" rx="3" fill="#8A93AD"/><rect x="227" y="138" width="28" height="22" rx="3" fill="#8A93AD"/><path d="M176 130h94" stroke="#fff" strokeWidth="3" opacity=".7"/></g></g>}
    {type === 'measuring' && <g transform="rotate(-8 150 108)"><rect x="94" y="52" width="108" height="98" rx="20" fill={`url(#${id})`}/><circle cx="148" cy="101" r="30" fill="#EDEFFA" stroke="#C9CFEA" strokeWidth="5"/><circle cx="148" cy="101" r="9" fill="#2A347D"/><path d="M148 71v-6M148 131v-6M118 101h-6M178 101h-6" stroke="#C9CFEA" strokeWidth="3"/><rect x="110" y="62" width="36" height="9" rx="4" fill="#fff" opacity=".55"/><path d="M198 130h70v26h-70z" fill="#F7F8FD" stroke="#C3CADD"/><path d="M192 130h6v26h-6z" fill="#2A347D"/>{[206,224,242,260].map(x => <path key={x} d={`M${x} 130v12`} stroke="#8A93AD" strokeWidth="2"/>)}<path d="M215 130v7M233 130v7M251 130v7" stroke="#B4BECC" strokeWidth="2"/></g>}
    {type === 'hvac' && <g><rect x="92" y="42" width="116" height="122" rx="22" fill="#F7F8FD" stroke="#D5DAE8"/><rect x="106" y="58" width="88" height="56" rx="10" fill={`url(#${id}-orange)`}/><path d="M122 88h10l7-14 10 28 7-14h16" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/><circle cx="150" cy="138" r="13" fill="#EDEFFA" stroke="#C9CFEA"/><path d="M150 138v-8M150 138l6 4" stroke="#2A347D" strokeWidth="2.5" strokeLinecap="round"/><path d="M122 158h56" stroke="#C3CADD" strokeWidth="4" strokeLinecap="round"/><path d="M110 58h36" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".5"/></g>}
    {type === 'paints' && <g><g transform="rotate(-6 150 110)"><path d="M98 80h104l-9 78c-1 8-8 14-16 14h-54c-8 0-15-6-16-14l-9-78Z" fill="#F1F3FA" stroke="#D5DAE8"/><ellipse cx="150" cy="80" rx="52" ry="13" fill="#F7F8FD" stroke="#D5DAE8"/><path d="M88 84c6-22 118-22 124 0" fill="none" stroke="#8A93AD" strokeWidth="4"/><rect x="106" y="104" width="88" height="34" rx="8" fill={`url(#${id}-orange)`}/><path d="M120 114h34M120 123h22" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".9"/></g><g transform="rotate(14 240 122)"><rect x="212" y="62" width="60" height="24" rx="9" fill="#C9CFEA"/><rect x="238" y="86" width="8" height="50" fill="#8A93AD"/><rect x="228" y="136" width="28" height="12" rx="5" fill="#2A347D"/></g></g>}
  </svg>
}
function downloadSpec(product: Product, copy: Content["copy"]["dialogs"]) {
  const lines = [copy["specification-heading"], product.name, product.id, ...product.specs.map(({name: k, value: v}) => `${k}: ${v}`), copy["specification-note"]]
  const escaped = lines.map(line => line.replace(/[^\x20-\x7E]/g, '-').replace(/([\\()])/g, '\\$1'))
  const stream = `BT /F1 14 Tf 50 780 Td ${escaped.map((s,i) => `${i ? '0 -30 Td ' : ''}(${s}) Tj`).join('\n')} ET`
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`]
  let pdf = '%PDF-1.4\n'; const offsets = [0]
  objects.forEach((o,i) => {offsets.push(pdf.length); pdf += `${i+1} 0 obj\n${o}\nendobj\n`})
  const xref = pdf.length; pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map(n => `${String(n).padStart(10,'0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  const url = URL.createObjectURL(new Blob([pdf], {type:'application/pdf'})); const a = document.createElement('a'); a.href = url; a.download = `${product.id}-specification.pdf`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function PlusPopup({
  content,
  open,
  onClose,
  onCallNow,
  onShopOnline,
  onCallback,
}: {
  content: Content
  open: boolean
  onClose: () => void
  onCallNow: () => void
  onShopOnline: () => void
  onCallback: () => void
}) {
  if (!open) return null
  const {copy, contact: CONTACT} = content
  return (
    <div className="plus-popup show" onClick={onClose}>
      <div className="plus-popup-box" onClick={e => e.stopPropagation()}>
        <div className="button-group"><span className="plus-popup-title">{copy.dialogs["choose-an-action"]}</span></div>
        <div className="button-group">
          <button className="button primary" onClick={onCallNow}>{copy.dialogs["call-now"]}{' '}<span style={{fontSize:'12px',opacity:.9}}>{copy.directory["whatsapp"]} {displayPhone(CONTACT.whatsapp)}</span></button>
          <button className="button secondary" onClick={onShopOnline}>{copy.dialogs["shop-online"]}{' '}<span style={{fontSize:'12px',opacity:.9}}>{new URL(CONTACT.shop).hostname.replace(/^www\./, '')}</span></button>
          <button className="button secondary" onClick={onCallback}>{copy.dialogs["get-callback"]}</button>
        </div>
        <p className="plus-popup-hint">{copy.dialogs["or"]}{' '}<a href={`https://wa.me/${CONTACT.whatsapp}`}>{copy.dialogs["message-on-whatsapp"]}</a>{' '}{copy.dialogs["directly"]}</p>
      </div>
    </div>
  )
}

export default function App({content}: {content: Content}) {
  const {copy, contact: CONTACT, categories, products, media, pages, metrics, capabilities, seo} = content
  const categoryLabels = new Map(categories.map(category => [category.id, category.filter]))
  const quoteCategories = [...categories.map(category => category.name), copy.quote['general-category']]
  const allProducts = ''
  const [menu, setMenu] = useState(false), [filter, setFilter] = useState(allProducts), [active, setActive] = useState<Product | null>(null), [contactOpen, setContactOpen] = useState(false), [page, setPage] = useState<Page>(pageFromLocation), [plusOpen, setPlusOpen] = useState(false)
  const [quote, setQuote] = useState<string[]>([]), [toast, setToast] = useState(''), [step, setStep] = useState(1)
  const [form, setForm] = useState({name:'', company:'', email:'', category:'', quantity:'', notes:''})
  const selectedCategory = quoteCategories.includes(form.category) ? form.category : quoteCategories[0]
  const [bulk, setBulk] = useState(250), [ready, setReady] = useState(false), [sending, setSending] = useState(false), [sent, setSent] = useState(false), [sendError, setSendError] = useState('')
  const reduced = useReducedMotion()
  const dialogRef = useRef<HTMLDivElement>(null)
  const dockRef = useRef<HTMLDivElement>(null)
  const contactToggleRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {if (reduced) return; const lenis = new Lenis({duration:1.15, smoothWheel:true, anchors:true}); let id = 0; const raf = (time: number) => {lenis.raf(time); id = requestAnimationFrame(raf)}; id = requestAnimationFrame(raf); return () => {cancelAnimationFrame(id);lenis.destroy()}}, [reduced])
  useEffect(() => {if (!toast) return; const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t)}, [toast])
  useEffect(() => {
    const onPop = () => setPage(pageFromLocation())
    window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop)
  }, [])
  useEffect(() => {document.title = seo.titles[page]; window.scrollTo({top:0, left:0, behavior:'instant'})}, [page, seo])
  useEffect(() => {
    if (!contactOpen) return
    const close = (e: Event) => {if (!dockRef.current?.contains(e.target as Node)) setContactOpen(false)}
    const key = (e: KeyboardEvent) => {if (e.key === 'Escape') {setContactOpen(false); contactToggleRef.current?.focus()}}
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', key)
    return () => {document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', key)}
  }, [contactOpen])
  useEffect(() => {
    if (!active) return
    const previous = document.activeElement as HTMLElement
    document.body.style.overflow = 'hidden'; dialogRef.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null)
      if (e.key === 'Tab') {const els = dialogRef.current?.querySelectorAll<HTMLElement>('button, a[href]'); if (!els?.length) return; const first = els[0], last = els[els.length - 1]; if (e.shiftKey && document.activeElement === first) {e.preventDefault();last.focus()} else if (!e.shiftKey && document.activeElement === last) {e.preventDefault(); first.focus()}}
    }
    document.addEventListener('keydown',key); return () => {document.body.style.overflow='';document.removeEventListener('keydown',key);previous?.focus()}
  }, [active])
  function add(name: string) {setQuote(q => q.includes(name) ? q : [...q, name]);setToast(copy.dialogs["added-item-notice"].replace("{item}", () => name))}
  function browse(catFilter: string) {setFilter(catFilter); document.getElementById('products')?.scrollIntoView({behavior:reduced?'instant':'smooth'})}
  function go(path: string) {
    setMenu(false)
    if (window.location.pathname === path) {window.scrollTo({top:0, behavior: reduced ? 'instant' : 'smooth'}); return}
    window.history.pushState({}, '', path); setPage(pageFromLocation())
  }
  function linkTo(path: string) {return {href: path, onClick: (e: ReactMouseEvent<HTMLAnchorElement>) => {e.preventDefault(); go(path)}}}
  function openQuote() {
    if (page === 'home' || page === 'contact') document.getElementById('contact')?.scrollIntoView({behavior: reduced ? 'instant' : 'smooth'})
    else {go('/contact'); window.setTimeout(() => document.getElementById('contact')?.scrollIntoView({behavior: reduced ? 'instant' : 'smooth'}), 140)}
  }
  function startEnquiry(topic: string) {
    setContactOpen(false)
    setForm(f => f.notes ? f : {...f, notes: `${topic} — `})
    openQuote()
  }
  function openWhatsApp() {
    window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(copy.support["whatsapp-message"])}`, '_blank', 'noopener,noreferrer'); setContactOpen(false)
  }
  function dial(number: string) {window.location.href = `tel:${number}`; setContactOpen(false)}
  const summary = `ROYAL APEX QUOTE REQUEST\nName: ${form.name}\nCompany: ${form.company}\nEmail: ${form.email}\nCategory: ${selectedCategory}\nQuantity: ${form.quantity}\nSelected items: ${quote.join(', ') || copy.quote["general-enquiry"]}\nNotes: ${form.notes}`
  function downloadRequest() {const url = URL.createObjectURL(new Blob([summary], {type:'text/plain'}));const a = document.createElement('a');a.href=url;a.download='royal-apex-quote-request.txt';a.click();setTimeout(() => URL.revokeObjectURL(url),1000);setReady(true)}
  function emailRequest() {
    const subject = encodeURIComponent(`Quote request — ${form.company || form.name || 'Royal Apex'}`)
    window.location.href = `mailto:${CONTACT.emails.join(',')}?subject=${subject}&body=${encodeURIComponent(summary)}`
    setReady(true)
  }
  async function sendRequest() {
    setSending(true); setSendError('')
    try {
      const response = await fetch('/api/enquiry', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({name: form.name, company: form.company, email: form.email, category: selectedCategory, quantity: form.quantity, notes: form.notes, items: quote})})
      let data: {ok?: boolean, error?: string} = {}
      try {data = await response.json()} catch { /* non-JSON server response */ }
      if (!response.ok || !data.ok) throw new Error(data.error || copy.quote["send-error"])
      setSent(true)
    } catch (error) {
      setSendError(error instanceof Error ? error.message : copy.quote["send-error"])
    } finally {setSending(false)}
  }
  return <>
    <div className="topline"><span>{copy.navigation["your-vision-our-foundation"]}</span><span><i className="live-dot"/>{' '}{copy.navigation["based-in-dubai-supplying-across-the-uae"]}{' '}<span className="uae-flag">▰</span></span></div>
    <header className="header"><div className="nav-shell"><Logo media={media} onHome={e => {e.preventDefault(); go('/')}}/><nav className={menu ? 'nav-links open' : 'nav-links'} aria-label={copy.navigation["main-navigation"]}>{Object.entries(pages).map(([key, intro]) => [intro.crumb, PAGE_PATHS[key as Exclude<Page, 'home'>]]).map(([label,href]) => <a key={href} {...linkTo(href)} aria-current={PAGE_PATHS[page] === href ? 'page' : undefined}>{label}</a>)}</nav><a className="nav-quote" {...linkTo('/contact')}>{copy.navigation["lets-build-together"]}{' '}<ArrowUpRight size={17}/>{quote.length > 0 && <span className="quote-count">{quote.length}</span>}</a><button className="menu-toggle" aria-label={menu?copy.navigation["close-navigation"]:copy.navigation["open-navigation"]} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></div></header>
    <main id="home">
      {page !== 'home' && <section className="page-intro wrap">
        <div className="page-crumbs"><a {...linkTo('/')}>{copy.navigation["home"]}</a><span>/</span><span>{pages[page].crumb}</span></div>
        <div className="eyebrow"><span className="tiny-line"/>{pages[page].eyebrow}</div>
        <h1>{pages[page].heading}<br/><span>{pages[page].emphasis}</span></h1>
        <p>{pages[page].sub}</p>
        <div className="page-meta">{pages[page].meta.map((item, i) => <span key={i}>{i > 0 && <i/>}{item}</span>)}</div>
      </section>}
      {page === 'contact' && <section className="directory wrap">
        <div className="directory-head"><div><div className="eyebrow"><span className="section-index">01 /</span>{' '}{copy.directory["direct-lines"]}</div><h2>{copy.directory["talk-to-the-right-desk"]}</h2></div><p className="heading-aside">{copy.directory["call-the-team-directly-or-send-a"]}</p></div>
        <div className="directory-grid">
          <a className="directory-card" href={`tel:${CONTACT.sales}`}><Phone size={18}/><span>{copy.directory["sales"]}</span><strong>{displayPhone(CONTACT.sales)}</strong></a>
          <a className="directory-card" href={`tel:${CONTACT.care}`}><Headphones size={18}/><span>{copy.directory["customer-care"]}</span><strong>{displayPhone(CONTACT.care)}</strong></a>
          <a className="directory-card" href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noreferrer"><MessageCircle size={18}/><span>{copy.directory["whatsapp"]}</span><strong>{displayPhone(CONTACT.whatsapp)}</strong></a>
          <a className="directory-card" href={`tel:${CONTACT.purchase}`}><ShoppingCart size={18}/><span>{copy.directory["purchase"]}</span><strong>{displayPhone(CONTACT.purchase)}</strong></a>
          <a className="directory-card" href={`tel:${CONTACT.accounts}`}><ReceiptText size={18}/><span>{copy.directory["accounts"]}</span><strong>{displayPhone(CONTACT.accounts)}</strong></a>
          <a className="directory-card" href={`tel:${CONTACT.delivery}`}><Truck size={18}/><span>{copy.directory["delivery"]}</span><strong>{displayPhone(CONTACT.delivery)}</strong></a>
        </div>
        <div className="directory-meta"><span>{copy.directory["email"]}{' '}<a href={`mailto:${CONTACT.emails[0]}`}>{CONTACT.emails[0]}</a><a href={`mailto:${CONTACT.emails[1]}`}>{CONTACT.emails[1]}</a></span><a href={CONTACT.shop} target="_blank" rel="noreferrer">{copy.directory["shop-online-at-binacart-com"]} {new URL(CONTACT.shop).hostname.replace(/^www\./, "")}{' '}<ArrowUpRight size={13}/></a></div>
      </section>}
      <section className="hero wrap" hidden={page !== 'home'}>
        <div className="hero-grid"/><span className="hero-cross cross-one">+</span><span className="hero-cross cross-two">+</span>
        <motion.div className="hero-copy" initial={reduced?false:{opacity:0,y:25}} animate={{opacity:1,y:0}} transition={{duration:.85}}>
          <div className="eyebrow"><span className="tiny-line"/>{' '}{copy.home["40-000-items-4-000-varieties-supplied"]}</div>
          <h1>{copy.home["everything"]}<br/>{copy.home["your-build"]}<br/>{copy.home["needs"]}{' '}<span>{copy.home["one"]}</span><br/><span>{copy.home["trusted-source"]}</span></h1>
          <p>{copy.home["dubai-based-supplier-of-hardware-power-hand"]}<br className="desktop-break"/>{' '}{copy.home["fasteners-cement-gypsum-blocks-hvac-and-paints"]}<br className="desktop-break"/>{' '}{copy.home["a-40-000-item-range-across-4"]}</p>
          <div className="hero-actions"><Magnetic className="primary" href="#categories">{copy.home["explore-digital-catalog"]}{' '}<ArrowUpRight size={19}/></Magnetic><Magnetic className="secondary" href="#contact">{copy.home["request-a-quote"]}{' '}<ArrowRight size={18}/></Magnetic></div>
          <div className="hero-trust"><span className="trust-icon"><ShieldCheck size={17}/></span><span>{copy.home["world-class-brands"]}</span><span className="small-divider"/><span>{copy.home["a-million-satisfied-customers"]}</span><span className="small-divider"/><span>{copy.home["partnerships-that-last"]}</span></div>
        </motion.div>
        <div className="hero-visual">
          <div className="orbital orbital-one"/><div className="orbital orbital-two"/>
          <div className="visual-label"><span className="live-dot"/>{' '}{copy.home["stocked-specified-delivered"]}</div>
          {page === 'home' && <HeroMedia media={media}/>}
          <motion.div className="material-tag tag-one" initial={{opacity:0,x:15}} animate={{opacity:1,x:0}} transition={{delay:1}}><span className="tag-square"><Layers3 size={17}/></span><div>{copy.home["trade-grade-products"]}<small>{copy.home["sourced-for-the-job-at-hand"]}</small></div><span className="tag-dot"/></motion.div>
          <div className="material-tag tag-two"><span className="tag-square orange"><ShieldCheck size={17}/></span><div>{copy.home["quality-without-compromise"]}<small>{copy.home["built-to-meet-your-standards"]}</small></div></div>
          <div className="visual-coordinate">{copy.home["ra-trade-supply-series-001"]}</div>
        </div>
        <div className="hero-bottom"><a href="#categories" className="scroll-hint"><span>↓</span>{' '}{copy.home["scroll-to-discover"]}</a><span>{copy.home["supplying-ambition-delivering-possibility"]}</span><span>{copy.home["25-1384-n-55-2356-e"]}</span></div>
      </section>
      <section className="metrics wrap" aria-label={copy.metrics["royal-apex-at-a-glance"]} hidden={page !== 'home' && page !== 'about'}>{metrics.map(({number,suffix,label}, i) => <Reveal className="metric" key={i}><h2>{number}<span>{suffix}</span></h2><p>{label}</p></Reveal>)}<div className="metric-mark"><svg viewBox="0 0 80 80"><path d="M12 65 40 15l28 50H12Zm14-8h28L40 32 26 57Z" fill="none" stroke="currentColor"/></svg><span>{copy.metrics["the-standard"]}<br/>{copy.metrics["is-royal-apex"]}</span></div></section>
      {page === 'about' && <section className="story wrap">
        <Reveal className="story-grid">
          <div className="story-copy">
            <div className="eyebrow"><span className="section-index">02 /</span>{' '}{copy.about["thirteen-years-of-supply"]}</div>
            <h2>{copy.about["range-is-the-start"]}<br/><span>{copy.about["reliability-is-the-difference"]}</span></h2>
            <p>{copy.about["royal-apex-has-grown-with-the-uaes"]}</p>
            <p>{copy.about["today-that-means-40-000-items-and"]}</p>
            <a className="text-link" {...linkTo('/contact')}>{copy.about["talk-to-our-team"]}{' '}<ArrowUpRight size={17}/></a>
          </div>
          <div className="story-cards">
            <div className="story-card"><Boxes size={20}/><div><strong>{copy.about["40-000-items"]}</strong><span>{copy.about["across-tools-hardware-building-materials-and-hvac"]}</span></div></div>
            <div className="story-card"><Ruler size={20}/><div><strong>{copy.about["4-000-varieties"]}</strong><span>{copy.about["specified-sourced-and-stocked-around-real-project"]}</span></div></div>
            <div className="story-card"><ShieldCheck size={20}/><div><strong>{copy.about["a-million-customers"]}</strong><span>{copy.about["contractors-fit-out-teams-and-facilities-managers"]}</span></div></div>
            <div className="story-card"><Truck size={20}/><div><strong>{copy.about["13-years-in-the-uae"]}</strong><span>{copy.about["experience-that-shortens-the-path-from-enquiry"]}</span></div></div>
          </div>
        </Reveal>
      </section>}
      <section className="categories-section wrap" id="categories" hidden={page !== 'home' && page !== 'products'}>
        <Reveal className="section-heading"><div><div className="eyebrow"><span className="section-index">01 /</span>{' '}{copy.categories["40-000-items-one-source"]}</div><h2>{copy.categories["every-great-build"]}<br/><span>{copy.categories["starts-here"]}</span></h2></div><div className="heading-aside"><p>{copy.categories["from-cement-and-blocks-to-tools-and"]}<br/>{copy.categories["everything-your-project-needs-in-one-place"]}</p><a className="text-link" href="#products">{copy.categories["explore-all-products"]}{' '}<ArrowUpRight size={17}/></a></div></Reveal>
        <div className="category-grid">{categories.map(cat => <Reveal key={cat.id}><motion.article className="category-card" whileHover={reduced?{}:{y:-7}} transition={{duration:.25}}><div className="card-top"><span>{cat.count} /</span><ContentIcon name={cat.type} size={17}/></div><button className="art-button" aria-label={`Explore ${cat.name}`} onClick={() => browse(cat.id)}><CatalogArt item={cat}/></button><div className="category-info"><button className="category-name" onClick={() => browse(cat.id)}>{cat.name}<ArrowUpRight size={19}/></button><p>{cat.sub}</p></div><div className="category-footer"><span>{cat.tag}</span>        <button aria-label={`Add ${cat.name} to quote`} onClick={() => setPlusOpen(true)}>{quote.includes(cat.name)?<Check size={16}/>:<Plus size={16}/>}</button></div></motion.article></Reveal>)}</div>
        <div className="catalog-note"><span><Box size={15}/>{' '}{copy.categories["one-trusted-source-40-000-items"]}</span><a {...linkTo('/contact')}>{copy.categories["cant-find-what-you-need-lets-source"]}{' '}<ArrowRight size={15}/></a></div>
      </section>
      <section className="partners" aria-label={copy.brands["world-class-brand-landscape"]} hidden={page !== 'home' && page !== 'about'}><div className="wrap"><p>{copy.brands["world-class-brands-specified-with-confidence"]}</p><div className="marquee"><div className="marquee-track">{[0,1].map(n => <div className="brand-group" key={n} aria-hidden={n===1}><span className="partner-bosch">{copy.brands["bosch"]}</span><span className="partner-makita">{copy.brands["makita"]}</span><span className="partner-dewalt">{copy.brands["dewalt"]}</span><span className="partner-3m">{copy.brands["3m"]}</span><span className="partner-stanley">{copy.brands["stanley"]}</span><span className="partner-hilti">{copy.brands["hilti"]}</span><span className="partner-schneider">{copy.brands["schneider"]}{' '}<small>{copy.brands["electric"]}</small></span></div>)}</div></div><small className="partner-disclaimer">{copy.brands["illustrative-brand-selection-brand-availability-and-authorised"]}</small></div></section>
      <section className="advantage wrap" id="advantage" hidden={page !== 'home' && page !== 'about' && page !== 'expertise'}>
        <Reveal className="section-heading"><div><div className="eyebrow"><span className="section-index">02 /</span>{' '}{copy.advantages["the-royal-apex-advantage"]}</div><h2>{copy.advantages["built-around"]}<br/><span>{copy.advantages["your-ambition"]}</span></h2></div><p className="heading-aside">{copy.advantages["supply-is-just-the-beginning"]}<br/>{copy.advantages["its-how-we-deliver-that-makes-the"]}</p></Reveal>
        <div className="bento-grid">
          <Reveal className="bento delivery"><div className="bento-icon"><Truck size={21}/><span>01</span></div><h3>{copy.advantages["your-timeline"]}<br/>{copy.advantages["our-priority"]}</h3><p>{copy.advantages["express-delivery-across-the-uae"]}<br/>{copy.advantages["from-our-warehouse-to-your-worksite"]}</p><div className="uae-map"><svg viewBox="0 0 400 190"><defs><pattern id="mapgrid" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#B9C2E0"/></pattern></defs><path d="m55 133 43-21 28-36 32 7 40-31 49-14 32 16 28-13 16 28 34 10-18 51-45 19-59-8-40 24-57-10-37 13-46-35Z" fill="url(#mapgrid)" stroke="#C3CADD" strokeWidth=".8"/><path className="map-route" d="M105 129Q148 78 222 86T284 60M222 86Q239 128 295 134" stroke="#2A347D" fill="none" strokeWidth="1.5" strokeDasharray="4 5"/><circle cx="222" cy="86" r="14" fill="#2A347D" opacity=".12"/>{[[105,129],[222,86],[284,60],[295,134]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="4" fill="#2A347D"/>)}<text x="69" y="153">{copy.advantages["abu-dhabi"]}</text><text x="211" y="72">{copy.advantages["dubai"]}</text><text x="282" y="48">{copy.advantages["sharjah"]}</text><text x="290" y="158">{copy.advantages["fujairah"]}</text></svg><span className="map-status"><i className="live-dot"/>{' '}{copy.advantages["connecting-your-next-build"]}</span></div></Reveal>
          <Reveal className="bento quality"><div className="bento-icon"><ShieldCheck size={21}/><span>02</span></div><div className="compliance-seal"><div><ShieldCheck size={38}/><span>{copy.advantages["quality"]}<br/>{copy.advantages["by-design"]}</span></div></div><h3>{copy.advantages["no-shortcuts"]}<br/>{copy.advantages["just-standards"]}</h3><p>{copy.advantages["quality-focused-sourcing-product-compliance-documentation-available"]}</p><span className="bento-label">{copy.advantages["specified-to-your-project"]}</span></Reveal>
          <Reveal className="bento wholesale"><div className="bento-icon"><Layers3 size={21}/><span>03</span></div><h3>{copy.advantages["big-projects"]}<br/>{copy.advantages["smarter-procurement"]}</h3><p>{copy.advantages["wholesale-sourcing-scaled-around-your-needs"]}</p><div className="calculator"><div><span>{copy.advantages["explore-your-order-size"]}</span><strong>{bulk.toLocaleString()} <small>{copy.advantages["units"]}</small></strong></div><input aria-label={copy.advantages["bulk-order-quantity"]} type="range" min="50" max="1000" step="50" value={bulk} onChange={e => setBulk(+e.target.value)}/><div className="range-labels"><span>{copy.advantages["50-units"]}</span><span>{copy.advantages["1-000-units"]}</span></div><p>{copy.advantages["volume-pricing-tailored-to-your-order"]}</p></div><button className="text-link" onClick={() => {setForm({...form,quantity:String(bulk)});openQuote()}}>{copy.advantages["get-my-volume-quote"]}{' '}<ArrowUpRight size={16}/></button></Reveal>
          <Reveal className="bento support"><div className="bento-icon"><Headphones size={21}/><span>04</span></div><div className="support-orbit"><MessageCircle size={42}/><span/><span/></div><h3>{copy.advantages["real-people"]}<br/>{copy.advantages["ready-to-help"]}</h3><p>{copy.advantages["send-your-requirements-any-time"]}<br/>{copy.advantages["our-team-will-follow-up-with-the"]}</p><a className="support-link" {...linkTo('/contact')}><i className="live-dot"/>{' '}{copy.advantages["start-a-conversation"]}{' '}<ArrowUpRight size={16}/></a></Reveal>
        </div>
      </section>
      {page === 'expertise' && <section className="capabilities wrap">
        <Reveal className="section-heading">
          <div><div className="eyebrow"><span className="section-index">02 /</span>{' '}{copy.expertise["what-we-do-beyond-supply"]}</div><h2>{copy.expertise["support-at-every-stage"]}<br/><span>{copy.expertise["from-enquiry-to-site"]}</span></h2></div>
          <p className="heading-aside">{copy.expertise["sourcing-is-only-useful-when-it-is"]}</p>
        </Reveal>
        <div className="capability-grid">{capabilities.map(item => <Reveal key={item.title} className="capability"><ContentIcon name={item.icon} size={21}/><h3>{item.title}</h3><p>{item.text}</p></Reveal>)}</div>
      </section>}
      <section className="products-section wrap" id="products" hidden={page !== 'home' && page !== 'products'}><Reveal className="section-heading"><div><div className="eyebrow"><span className="section-index">03 /</span>{' '}{copy.products["trade-grade-site-ready"]}</div><h2>{copy.products["made-for-the-job"]}<br/><span>{copy.products["ready-for-your-project"]}</span></h2></div><a className="text-link" {...linkTo('/contact')}>{copy.products["build-your-procurement-list"]}{' '}<ArrowUpRight size={17}/></a></Reveal><div className="filters" role="group" aria-label={copy.products["filter-products"]}>{[{id: allProducts, filter: copy.products["all-products"]}, ...categories].map(({id: f, filter: label}) => <button key={f} className={filter===f?'selected':''} onClick={() => setFilter(f)} aria-pressed={filter===f}>{label}{filter===f && <span>↗</span>}</button>)}</div><motion.div layout className="products-grid"><AnimatePresence mode="popLayout">{products.filter(p => filter===allProducts||filter===p.category).map(p => <motion.article layout key={p.id} className="product-card" initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.96}}><button className="product-open" onClick={() => setActive(p)} aria-label={`View ${p.name} specifications`}><span className="product-id">{p.id}<MoveUpRight size={16}/></span><CatalogArt item={p}/><span className="product-category">{categoryLabels.get(p.category)}</span><h3>{p.name}</h3></button><button className="product-add" onClick={() => setPlusOpen(true)}>{quote.includes(p.name)?copy.products["added-to-quote"]:copy.products["add-to-rfq"]}{quote.includes(p.name)?<Check size={15}/>:<Plus size={15}/>}</button></motion.article>)}</AnimatePresence></motion.div><p className="catalog-disclaimer">{copy.products["representative-products-from-our-40-000-item"]}</p></section>
      <section className="contact-section" id="contact" hidden={page !== 'home' && page !== 'contact'}><div className="wrap contact-grid"><Reveal className="contact-copy"><div className="eyebrow"><span className="section-index">04 /</span>{' '}{copy.contact["lets-build-something-that-lasts"]}</div><h2>{copy.contact["your-next-project"]}<br/><span>{copy.contact["our-next-commitment"]}</span></h2><p>{copy.contact["tell-us-what-youre-building"]}<br/>{copy.contact["well-help-you-find-what-it-takes"]}</p><div className="location"><MapPin size={21}/><div><strong>{copy.contact["rooted-in-dubai-ready-for-the-uae"]}</strong><span>{copy.contact["al-quoz-industrial-area-03-dubai-uae"]}</span><a href={CONTACT.mapUrl} target="_blank" rel="noreferrer">{copy.contact["find-the-area"]}{' '}<ArrowUpRight size={14}/></a></div></div><div className="contact-lines"><a href={`tel:${CONTACT.sales}`}>{copy.directory["sales"] + " " + displayPhone(CONTACT.sales)}</a><a href={`tel:${CONTACT.care}`}>{copy.directory["customer-care"] + " " + displayPhone(CONTACT.care)}</a><a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noreferrer">{copy.directory["whatsapp"] + " " + displayPhone(CONTACT.whatsapp)}</a><a href={CONTACT.shop} target="_blank" rel="noreferrer">{copy.contact["shop-online"]}{' '}<ArrowUpRight size={12}/></a></div><details className="map-details"><summary>{copy.contact["explore-our-location"]}{' '}<Plus size={15}/></summary><iframe title={copy.contact["al-quoz-industrial-area-3-map"]} loading="lazy" src={CONTACT.mapEmbed} sandbox="allow-scripts allow-same-origin" referrerPolicy="no-referrer-when-downgrade"/></details></Reveal>
      <Reveal className="quote-panel"><div className="form-heading"><span>{copy.quote["your-project-starts-here"]}</span><span>0{step} / 03</span></div><div className="step-track">{[1,2,3].map(n => <span key={n} className={step>=n?'filled':''}/>)}</div>
        {step<3 ? <form onSubmit={e => {e.preventDefault();setStep(step+1)}}>
          {step===1 ? <><h3>{copy.quote["first-a-little-about-you"]}</h3><p>{copy.quote["lets-put-a-name-to-your-next"]}</p><label>{copy.quote["your-name"]}<input required autoComplete="name" placeholder={copy.quote["e-g-ahmed-hassan"]} value={form.name} onChange={e => setForm({...form,name:e.target.value})}/></label><label>{copy.quote["company-name"]}<input required autoComplete="organization" placeholder={copy.quote["your-organisation"]} value={form.company} onChange={e => setForm({...form,company:e.target.value})}/></label><label>{copy.quote["work-email"]}<input required type="email" autoComplete="email" placeholder={copy.quote["you-company-com"]} value={form.email} onChange={e => setForm({...form,email:e.target.value})}/></label></> : <><h3>{copy.quote["whats-on-your-build-list"]}</h3><p>{copy.quote["share-the-essentials-well-take-it-from"]}</p><label>{copy.quote["product-category"]}<select value={selectedCategory} onChange={e => setForm({...form,category:e.target.value})}>{quoteCategories.map(c=><option key={c}>{c}</option>)}</select></label><label>{copy.quote["quantity-requirement"]}<input required placeholder={copy.quote["e-g-250-units-or-your-project"]} value={form.quantity} onChange={e => setForm({...form,quantity:e.target.value})}/></label><label>{copy.quote["project-notes"]}{' '}<small>{copy.quote["optional"]}</small><textarea placeholder={copy.quote["sizes-delivery-location-project-timelines"]} value={form.notes} onChange={e => setForm({...form,notes:e.target.value})}/></label>{quote.length>0&&<div className="quote-items">{quote.map(name=><span key={name}>{name}<button type="button" aria-label={`Remove ${name}`} onClick={()=>setQuote(quote.filter(q=>q!==name))}><X size={12}/></button></span>)}</div>}</>}
          <div className="form-actions">{step===2 && <button type="button" className="back-button" onClick={()=>setStep(1)}><ChevronLeft size={16}/>{' '}{copy.quote["back"]}</button>}<button className="button primary" type="submit">{step===1?copy.quote["continue-step"]:copy.quote["review-request"]}<ArrowRight size={17}/></button></div>
        </form> : <div className="review"><h3>{sent?copy.quote["sent-heading"]:ready?copy.quote["ready-heading"]:copy.quote["review-heading"]}</h3><p>{sent?copy.quote["sent-message"].replace("{email}", () => form.email):ready?copy.quote["ready-message"]:copy.quote["review-message"]}</p><dl><div><dt>{copy.quote["contact"]}</dt><dd>{form.name} · {form.company}</dd></div><div><dt>{copy.quote["email"]}</dt><dd>{form.email}</dd></div><div><dt>{copy.quote["category"]}</dt><dd>{selectedCategory}</dd></div><div><dt>{copy.quote["quantity"]}</dt><dd>{form.quantity}</dd></div><div><dt>{copy.quote["selected-items"]}</dt><dd>{quote.join(', ')||copy.quote["general-enquiry"]}</dd></div></dl>{sendError && <p className="form-error" role="alert">{sendError}</p>}<div className="form-actions"><button className="back-button" onClick={()=>{setStep(2);setReady(false);setSent(false);setSendError('')}}><ChevronLeft size={16}/>{' '}{copy.quote["edit"]}</button><button className="button primary" onClick={sendRequest} disabled={sending || sent}>{sent?<><Check size={16}/>{' '}{copy.quote["request-sent"]}</>:sending?copy.quote["sending"]:<>{copy.quote["send-request"]}{' '}<ArrowRight size={17}/></>}</button></div><p className="review-fallback">{copy.quote["or"]}{' '}<button onClick={emailRequest}>{copy.quote["email-it-yourself"]}</button>{' '}{copy.quote["or-2"]}{' '}<button onClick={downloadRequest}>{copy.quote["download-the-request"]}</button>.</p></div>}
        <div className="form-security"><ShieldCheck size={13}/>{' '}{copy.quote["your-details-are-sent-only-when-you"]}</div></Reveal></div></section>
      {page !== 'home' && page !== 'contact' && <section className="page-cta wrap"><div className="page-cta-inner"><div><h2>{copy.pageActions["need-a-price-or-a-specification"]}</h2><p>{copy.pageActions["send-your-requirement-and-well-confirm-availability"]}</p></div><div className="page-cta-actions"><a className="button primary" {...linkTo('/contact')}>{copy.pageActions["request-a-quote"]}{' '}<ArrowUpRight size={17}/></a>{page !== 'products' && <a className="button secondary" {...linkTo('/products')}>{copy.pageActions["browse-the-catalog"]}{' '}<ArrowRight size={17}/></a>}</div></div></section>}
    </main>
    <footer className="footer wrap"><div className="footer-top"><Logo media={media} onHome={e => {e.preventDefault(); go('/')}}/><p>{copy.footer["materials-tools-and-systems"]}<br/>{copy.footer["supplied-with-certainty"]}</p><a className="back-top" {...linkTo('/')}>{copy.footer["back-to-top"]}{' '}<span>↑</span></a></div><div className="footer-bottom"><span>© {new Date().getFullYear()}{' '}{copy.footer["royal-apex-building-materials-trading-llc"]}</span><span>{copy.footer["dubai-uae"]}{' '}<span className="footer-dot">•</span> <a className="footer-link" href={`tel:${CONTACT.sales}`}>{copy.directory["sales"] + " " + displayPhone(CONTACT.sales)}</a> <span className="footer-dot">•</span> <a className="footer-link" href={`mailto:${CONTACT.emails[0]}`}>{CONTACT.emails[0]}</a></span></div></footer>
    <div className="contact-dock" ref={dockRef}>
      <AnimatePresence>{contactOpen && <motion.div id="contact-menu" className="contact-menu" initial={reduced?false:{opacity:0,y:14,scale:.97}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:10,scale:.98}} transition={{duration:.18}}>
        <div className="contact-menu-head"><strong>{copy.support["how-can-we-help"]}</strong><span>{copy.support["royal-apex-support"]}</span></div>
        <div className="contact-menu-grid">
          <button onClick={openWhatsApp}><MessageCircle size={16}/>{' '}{copy.support["whatsapp"]}</button>
          <button onClick={() => dial(CONTACT.sales)}><Phone size={16}/>{' '}{copy.support["call-sales"]}</button>
          <button onClick={() => dial(CONTACT.care)}><Headphones size={16}/>{' '}{copy.support["customer-care"]}</button>
          <button onClick={() => dial(CONTACT.purchase)}><ShoppingCart size={16}/>{' '}{copy.support["purchase"]}</button>
          <button onClick={() => dial(CONTACT.accounts)}><ReceiptText size={16}/>{' '}{copy.support["accounts"]}</button>
          <button onClick={() => dial(CONTACT.delivery)}><Truck size={16}/>{' '}{copy.support["delivery"]}</button>
          <button onClick={() => startEnquiry(copy.support["technical-support"])}><LifeBuoy size={16}/>{' '}{copy.support["technical-support"]}</button>
          <button onClick={() => {setContactOpen(false); window.open(CONTACT.shop, '_blank', 'noopener,noreferrer')}}><ArrowUpRight size={16}/>{' '}{copy.support["shop-online"]}</button>
          <button onClick={() => {setContactOpen(false); window.open(CONTACT.mapUrl, '_blank', 'noopener,noreferrer')}}><Navigation size={16}/>{' '}{copy.support["get-direction"]}</button>
          <button onClick={() => startEnquiry(copy.support["report-an-issue"])}><TriangleAlert size={16}/>{' '}{copy.support["report-an-issue"]}</button>
        </div>
      </motion.div>}</AnimatePresence>
      <button ref={contactToggleRef} className="floating-contact" onClick={() => setContactOpen(open => !open)} aria-label={contactOpen ? copy.support["close-contact-menu"] : copy.support["open-contact-menu"]} aria-expanded={contactOpen} aria-controls="contact-menu">
        {contactOpen ? <X size={22}/> : <MessageCircle size={22}/>}
        {quote.length>0?<span>{quote.length}</span>:<i/>}
      </button>
    </div>

    <PlusPopup
      content={content}
      open={plusOpen}
      onClose={() => setPlusOpen(false)}
      onCallNow={() => {window.location.href = `https://wa.me/${CONTACT.whatsapp}`; setPlusOpen(false)}}
      onShopOnline={() => {window.open(CONTACT.shop, '_blank'); setPlusOpen(false)}}
      onCallback={() => {setContactOpen(true); setForm(f => f.notes ? f : {...f, notes: copy.dialogs["callback-note"] + " — "}); openQuote(); setPlusOpen(false)}}
    />

    <AnimatePresence>{toast&&<motion.div className="toast" role="status" initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} exit={{opacity:0,y:15}}><Check size={17}/>{toast}<a {...linkTo('/contact')}>{copy.dialogs["view-quote"]}{' '}<ArrowRight size={14}/></a></motion.div>}</AnimatePresence>
    <AnimatePresence>{active&&<motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setActive(null)}><motion.div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="product-title" className="product-modal" initial={{y:20,scale:.97}} animate={{y:0,scale:1}} onClick={e=>e.stopPropagation()}><button className="modal-close" aria-label={copy.dialogs["close-product-details"]} onClick={()=>setActive(null)}><X size={22}/></button><div className="modal-art"><CatalogArt item={active}/></div><span className="eyebrow">{active.id} / {categoryLabels.get(active.category)}</span><h2 id="product-title">{active.name}</h2><p>{active.detail}</p><table><tbody>{active.specs.map(({name: k, value: v}, i)=><tr key={i}><th>{k}</th><td>{v}</td></tr>)}</tbody></table><p className="catalog-disclaimer">{copy.dialogs["illustrative-specifications-confirm-exact-requirements-and-product"]}</p><div className="modal-actions"><button className="button primary" onClick={()=>add(active.name)}>{quote.includes(active.name)?copy.products["added-to-quote"]:copy.dialogs["add-to-quote"]}<Plus size={16}/></button><button className="button secondary" onClick={()=>downloadSpec(active, copy.dialogs)}><Download size={16}/>{' '}{copy.dialogs["pdf-specification"]}</button></div></motion.div></motion.div>}</AnimatePresence>
  </>
}
