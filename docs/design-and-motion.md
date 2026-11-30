# Royal Apex: design and motion guide

Date: 2026-10-26  
POC: Royal Apex website team  
TL;DR: A responsive React experience with an interactive steel assembly, catalog browsing and a local RFQ builder. Confirm company content and connect sales destinations before launch.

## Run the project

```sh
npm install
npm run dev
npm run build
npm run preview
npm run start   # production server + enquiry API on :3000
```

For local form delivery, run `npm run dev` and `npm run start` together: Vite proxies `/api` to the server on port 3000. `npm run start` serves `dist`, so build before using it.

## Email delivery

`server.mjs` owns the SMTP connection and exposes `POST /api/enquiry` (rate limited, JSON only, validated and HTML-escaped). It serves the built SPA with history fallback, so the same process handles pages and mail. Copy `.env.example` to `.env` and set the Hostinger mailbox credentials and recipients locally or in the host's secret manager. Never expose the SMTP password through a `VITE_` variable; `.env` is ignored by git. `GET /api/health` reports whether mail is configured without revealing settings.

## Plus popup (products/categories)

On product/category cards, clicking the `+` button reveals a modal with three options:
- **Call Now** – opens `https://wa.me/971552221642` (WhatsApp)
- **Shop Online** – opens `https://www.binacart.com` in a new tab
- **Get Callback** – opens the quote form with a pre‑filled notes field for "Callback request"

The popup is state‑managed via `plusOpen`/`hidePlusPopup` and appears fixed‑centered above the page content.

The project uses React 19, TypeScript, Vite, Tailwind CSS 4, Framer Motion, Lenis, Three.js and React Three Fiber. It is a client-rendered app, not a Next.js deployment. GSAP is unnecessary for the current interactions because Framer Motion handles viewport reveals and layout transitions.

Routing is client-side with the History API: `/` (home), `/products`, `/about`, `/expertise` and `/contact`. Shared sections are hidden per route, with page-specific intros, story, capabilities and CTA blocks. Configure the host to rewrite unknown paths to `index.html` so direct visits and refreshes resolve correctly. The 3D scene mounts only on the home route.

## Layout and visual system

- Background: light `#F5F6FB`; panels: `#FFFFFF` and `#F5F7FD`.
- Text: ink `#11152E`; supporting copy: muted slate `#5F6988`.
- Accent: royal indigo `#2A347D`; hover `#3B4796`, soft tint `#EDEFFA`. Primary controls use the solid accent with white text.
- Typography: Manrope for headlines, DM Sans for body and UI. Fonts load from Google Fonts; local sans-serif fallbacks remain available.
- Content width: 1,320px including 58px desktop side padding. At mobile widths, use 22px gutters.
- Sections: compact utility strip, sticky navigation, split hero, metrics strip, nine-category grid (hardware, power tools, hand tools, fasteners, cement, gypsum and blocks, measuring, HVAC, paints), brand marquee, advantage bento, filtered catalog, contact/RFQ, footer.
- Cards use 18–22px corners, soft `--shadow` elevation, thin `#E3E7F1` borders and subdued indigo radial lighting. Indigo marks actions rather than covering large backgrounds, apart from the contact band.
- Desktop category grid: three columns. Mobile: two columns. Advantage cards collapse from two columns to one. Product grid moves from four columns to two.

## Hero component structure

```tsx
<section className="hero wrap">
  <div className="hero-grid" />
  <motion.div className="hero-copy">
    <div className="eyebrow">Brand statement</div>
    <h1>Engineering the foundation of modern infrastructure.</h1>
    <p>Brand introduction</p>
    <div className="hero-actions">
      <Magnetic href="#categories">Explore digital catalog</Magnetic>
      <Magnetic href="#contact">Request a quote</Magnetic>
    </div>
  </motion.div>
  <div className="hero-visual">
    <SceneBoundary>
      <Suspense fallback={<LoadingState />}><Scene /></Suspense>
    </SceneBoundary>
    <div className="material-tag">Precision engineered</div>
  </div>
</section>
```

`src/Scene.tsx` constructs the assembly from reusable I-beam meshes, metallic materials, an indigo accent crossbeam and loose hardware. A generated light environment avoids external HDR requests. Pointer movement changes the group rotation with damped interpolation. The scene is lazy loaded and its pixel ratio is capped at 1.6. A boundary displays a vector product illustration if the scene fails.

## Framer Motion patterns

### Viewport reveal

```tsx
const reduced = useReducedMotion()
<motion.div
  initial={reduced ? false : { opacity: 0, y: 24 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.12 }}
  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
>
  {children}
</motion.div>
```

### Magnetic buttons

```tsx
const x = useMotionValue(0)
const y = useMotionValue(0)
const sx = useSpring(x, { stiffness: 220, damping: 18 })
const sy = useSpring(y, { stiffness: 220, damping: 18 })

function move(event: React.PointerEvent<HTMLElement>) {
  if (reduced || event.pointerType === 'touch') return
  const rect = event.currentTarget.getBoundingClientRect()
  x.set((event.clientX - rect.left - rect.width / 2) * 0.12)
  y.set((event.clientY - rect.top - rect.height / 2) * 0.18)
}

<motion.a
  href="#contact"
  style={{ x: sx, y: sy }}
  onPointerMove={move}
  onPointerLeave={() => { x.set(0); y.set(0) }}
>
  Request a quote
</motion.a>
```

### Filtered product layout

```tsx
<motion.div layout className="products-grid">
  <AnimatePresence mode="popLayout">
    {visibleProducts.map(product => (
      <motion.article
        layout
        key={product.id}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
      >
        {/* Product preview and RFQ action */}
      </motion.article>
    ))}
  </AnimatePresence>
</motion.div>
```

### Product modal

Use an opacity transition on the backdrop and a 20px upward reveal with scale 0.97 to 1 on the dialog. The implementation supports Escape, focus restoration, a focus loop and an accessible dialog title. The background is scroll locked while details are open.

## Interaction behavior

Category cards filter the representative product collection. The plus control adds a category to the RFQ list without duplicating it. Product cards open specification dialogs with downloadable, generated PDF summaries. RFQ selections can be removed from the second form step.

The quantity slider carries an order size into the form. It deliberately does not invent a discount rate. Three form steps collect contact details, material requirements and a review. The final action downloads a text request. Email and WhatsApp options explain the intended handoff; they do not send messages or imply a successful submission.

## Accessibility and performance

Honor reduced-motion preferences for smooth scrolling, viewport reveals, magnetic movement and CSS loops. Use native form validation, visible focus rings, semantic labels and keyboard-accessible controls. The 3D scene uses a limited device pixel ratio. Test on actual low-end mobile hardware before claiming 60fps; no frame-rate guarantee has been measured.

## Before production

1. Contact destinations live in the `CONTACT` constant in `src/App.tsx`: sales, customer care, purchase, accounts, delivery, WhatsApp, shop URL and both email addresses. Quote requests currently hand off through the user's email app or a downloaded file. Automatic SMTP delivery (smtp.hostinger.com:465, from noreply@royalapexuae.com) needs a server-side or serverless endpoint with credentials stored in server environment variables — never in a `VITE_` variable or the client bundle. Add privacy and consent details before collecting leads remotely.
2. Replace representative SVG product art and sample specifications with approved product photographs, SKUs and manufacturer datasheets.
3. Verify the supplied 40,000+ item, 4,000+ variety, 13+ year and million-customer figures, delivery scope and all brand relationships. The marquee is explicitly illustrative; it is not an authorised partner claim.
4. Confirm company certification and product compliance documentation. The current design does not claim ISO certification.
5. Replace the Al Quoz area map with a verified company location. Exact business coordinates have not been provided.
6. Add verified support hours. The page accepts local request preparation at any time but does not claim that a person is online.
7. Review colour contrast and touch-target sizing across devices. Expand compact secondary labels and controls if the audience needs larger text.
8. Self-host fonts if required, configure hosting cache/security headers and measure real mobile performance. The Three.js chunk is large and loaded separately.
