const P="## APP CLASS: GAME\n\nThis app is a game. Build it with Kaboom.js (v3000, preloaded global `kaboom`).\n\n- Init ONCE, with `knd.game`, never `kaboom()` directly: `const k = knd.game({ width: 640, height: 400, background: [24, 26, 36] })`. `width`/`height` are the game's COORDINATES — the canvas itself fits a phone and is capped and centred on a desktop. A bare `kaboom({ width, height })` builds a canvas fixed at that many screen pixels and runs off the side of every phone.\n- **Everything you `k.add()` outside a scene is destroyed by the first `k.go()`.** Either use no scenes at all, or put every `k.add()` inside its `k.scene()` callback. A player added at the top level plus `k.go('play')` is an empty screen.\n- Use k.* methods: `k.add([k.rect(w,h), k.pos(x,y), k.color(r,g,b), k.area(), 'tag'])`, `k.onKeyDown`, `k.onUpdate`, `k.onCollide`, `k.destroy`, `k.rand`, `k.text`.\n- Game loop = `k.onUpdate(...)` callbacks. NEVER `while(true)` or busy-wait loops — they freeze the sandbox and the run times out.\n- Sprites: no external images (no network for assets). Draw with primitives: `k.rect`, `k.circle`, `k.text`, `k.color`. Emoji inside `k.text(...)` make good characters.\n- Canvas colors are literal RGB — that is fine INSIDE the game canvas. Any HTML around the canvas (menus, score screens) must use --knd-* tokens, never hardcoded colors.\n- Phones have no keyboard, so keys alone make the game unplayable in the mobile app. Put on-screen controls in `k.overlay` (already stacked over the canvas; appending them to `#app` puts them below the game) with `class=\"knd-pad\"` and `pointerdown`/`pointerup` handlers, and drive movement from held flags that the keys set too. A game-over screen must restart on `k.onClick` as well as `k.onKeyPress`.\n- Keep player state (score, level) in plain variables; save the high score with `knd.store` (getdocs: storage) so it survives a reload.\n\nPitfalls: forgetting `k.area()` on both colliders (onCollide silently never fires); moving objects without `k.onUpdate`/`move` (teleporting); spawning unbounded objects without `k.destroy` (slowdown).\n",I='## APP CLASS: TOOL / TRACKER\n\nThis app is a practical tool (tracker, list, counter, calculator, planner).\n\n- UI: semantic HTML styled by Pico (preloaded) — `<main class="container">`, `<article>` for cards, `<button>`, `<form role="group">`, `<summary>`. Bare Pico elements are already themed; add custom colors only via --knd-* tokens.\n- Rendering: keep ONE `render()` function that rebuilds the UI from a single state object, then re-attaches listeners. Call it after every state change. Render immediately on load — never leave #app empty while waiting on async data.\n- ALWAYS escape user text before putting it in innerHTML (`escapeHtml` helper — the scaffold has one). Unescaped input is the top tool-app bug.\n- Persistence: `kindredly.refState` (no prompts, per-app local). Save the whole state object under one key after each change; load it once at startup in the background, then re-render. Wrap host calls in try/catch — the app must still work if a call fails. Details: getdocs refstate. For data shared across family members use sharedRefState (prompts the user; getdocs: sharedrefstate).\n- Forms: handle `submit` with `e.preventDefault()`; trim input; ignore empty submissions.\n- Looks: `knd-card` rows, a `knd-stat` tile for the headline number, `knd-icon-btn` + `<knd-icon>` for row actions (delete, edit, done) instead of text buttons, and a `knd-empty` block for the nothing-yet state. Getting these four right is most of the difference between a sketch and a finished tool (getdocs: ui-kit, icons).\n- Dates/times: `new Date().toISOString()` for stored timestamps, `toLocaleDateString()` for display.\n- Phones matter: one column at 320px, ~44px rows and buttons, 16px inputs, and row actions as icon buttons that are always visible — not revealed on hover.\n\nPitfalls: re-attaching listeners to stale elements after innerHTML replacement (attach INSIDE render, after setting innerHTML); storing DOM nodes in state (store plain data only); saving on every keystroke (save on submit/change instead).\n',N='## APP CLASS: CONTENT VIEWER\n\nThis app fetches and displays content (lookups, feeds, dashboards, quizzes over data).\n\n- Network: plain `await fetch(url)` works — the host performs it and returns a real Response. https only, 2MB cap. The FIRST call to a new hostname shows the user a permission prompt, and reading vs sending prompt separately, so keep all requests on as few hostnames as possible. Details: getdocs net.\n- Every fetch renders three states: loading (`<p aria-busy="true">Loading…</p>`), error (friendly message with the status — check `res.ok` / catch), and empty ("no results"). Never leave stale or blank UI after a failed fetch.\n- Escape ALL fetched text before innerHTML (`escapeHtml` helper — the scaffold has one). Remote data is untrusted.\n- Cache responses that rarely change in `kindredly.refState` (store `{ data, fetchedAt }`, refetch when stale) so the app opens instantly and works offline-ish. Details: getdocs refstate.\n- UI: Pico semantic HTML — `<article>` per result card, `<main class="container">`. Custom colors only via --knd-* tokens.\n- Looks: `knd-grid` of `knd-card`s for results, `knd-chip` for tags/metadata, and `knd-empty` with a large `<knd-icon>` for the no-results and error states — those two screens are seen more often than you expect (getdocs: ui-kit, icons).\n- Phones matter: results stack in one column at 320px (`knd-grid` handles it), long titles wrap rather than overflow, and the search field is reachable without scrolling.\n- Good public JSON APIs need no keys: Wikipedia REST (`en.wikipedia.org/api/rest_v1/page/summary/<topic>`), Open-Meteo weather (`api.open-meteo.com`). Avoid APIs requiring auth keys — there is no way to store secrets safely.\n\nPitfalls: rendering `res.json` fields without checking they exist (guard with fallbacks); firing a fetch per keystroke (fetch on submit); assuming cookies/auth are sent (they are not — credentials omitted).\n',R="## APP CLASS: CREATIVE / CANVAS\n\nThis app is a creative tool (drawing, patterns, generative art, simple animation).\n\n- Use a 2D canvas: fixed logical size (e.g. 640×400) with `max-width:100%` CSS so it scales; map pointer coords through `getBoundingClientRect()` scaled by `canvas.width / rect.width` (the scaffold shows this — keep that pattern or coordinates drift when scaled).\n- Pointer events, not mouse events: `pointerdown` / `pointermove` / `pointerup` / `pointercancel` + `canvas.setPointerCapture(e.pointerId)` and CSS `touch-action:none` — this makes drawing work with touch and stylus too.\n- Animation: `requestAnimationFrame` loop with a stop condition — NEVER `while(true)`/busy-wait (freezes the sandbox; run times out).\n- Colors drawn ONTO the canvas (strokeStyle/fillStyle, palettes) are literal values — that is fine; they are content, not UI. The HTML around the canvas (toolbars, buttons) must use Pico + --knd-* tokens only. Give the canvas an explicit background (`background: var(--knd-surface)` CSS, or paint it) so art is visible in both light and dark themes.\n- Toolbar patterns: swatch buttons setting a `strokeColor` variable, range input for brush size, Clear button (`ctx.clearRect`).\n- Phones matter: use pointer events (never mouse-only), `touch-action:none` on the canvas so drawing does not scroll the page, `max-width:100%` so it fits a narrow pane, and ~44px swatch buttons.\n- Persistence is optional; canvases as data-URLs are big. If saving, prefer storing the STROKES (arrays of points/colors) in `kindredly.refState` and replaying them — not the bitmap. Details: getdocs refstate.\n\nPitfalls: resizing the canvas element via width/height attributes mid-session (wipes the drawing); forgetting `ctx.beginPath()` on pointerdown (lines connect across strokes); drawing in CSS pixels instead of canvas pixels (offset strokes).\n",D='## APP GUIDANCE (GENERAL)\n\nNo app class is set for this project. General best practices:\n\n- UI: semantic HTML styled by Pico (preloaded) — `<main class="container">`, `<article>` for cards, `<button>`, `<form role="group">`. Bare Pico elements are already themed for light and dark; add custom colors only via --knd-* tokens (getdocs: theming).\n- Keep ONE `render()` function that rebuilds the UI from a single state object and re-attaches listeners after setting innerHTML. Render immediately on load — never leave #app blank while waiting on async work.\n- ALWAYS escape user or fetched text before putting it in innerHTML.\n- Looks: a `knd-*` CSS kit (cards, layout, buttons, chips, stat tiles, empty states) and a 146-icon SVG set (`<knd-icon name="star-fill">`) ship with the sandbox and follow the theme. Use icons rather than emoji for actions and status (getdocs: ui-kit, icons).\n- Persistence: `kindredly.refState` (no prompts; getdocs: refstate). Network: plain `fetch` (getdocs: net). Wrap host API calls in try/catch — the app must still work when a call fails.\n- Games/animation: Kaboom.js is preloaded (getdocs: kaboom-patterns). Reactive forms: Alpine.js is preloaded (getdocs: alpine-patterns).\n- NEVER use blocking loops (`while(true)`, busy-wait) — the sandbox run times out.\n\nIf the user\'s request clearly fits a class (game, tool/tracker, content viewer, creative/canvas), you may suggest they set the app type via "Change app type" for better guidance — but proceed with the request either way.\n',O="## APP CLASS: GAME\n\nThis app is a game. Build it with Kaboom through `knd.game` — a game is canvas, not React.\n\n- Start: `const k = knd.game({ root: page, width: 640, height: 400, background: [24, 26, 36] })`, where `page` is a `<main className=\"mx-auto w-full max-w-3xl p-4 sm:p-6\">` you append to #app (the starter does). width/height are the game's COORDINATES; the canvas fits a phone and is centred on a computer. Never `kaboom()` directly. No import is needed — `knd` is a global.\n- **Everything you `k.add()` outside a scene is destroyed by the first `k.go()`.** Use no scenes, or put every `k.add()` inside its `k.scene()`.\n- Objects: `k.add([k.rect(w, h), k.pos(x, y), k.color(r, g, b), k.area(), 'tag'])`; `k.onUpdate`, `k.onKeyDown`, `k.onCollide`, `k.destroy`, `k.rand`, `k.text`. Both colliders need `k.area()`.\n- No images from the internet: draw with `k.rect`, `k.circle`, `k.text` (emoji make good characters).\n- Phones have no keys. Put on-screen controls in `k.overlay` as `<button class=\"knd-pad\">` with `pointerdown`/`pointerup`, driving the same held flags the keys set. A game-over screen restarts on `k.onClick` too.\n- Keep the high score with `knd.store('game', { best: 0 })` — `store.data.best`, `store.set({ best })`.\n- getdocs kaboom-patterns before anything beyond the starter.\n\nPitfalls: `while (true)` (freezes the app); spawning without `k.destroy` (slows to a crawl); keys only (unplayable on a phone).\n",M='## APP CLASS: TOOL / TRACKER\n\nThis app is a practical tool (tracker, list, counter, calculator, planner).\n\n- Shape: `<Page>` → the main action at the top (a form with an `<Input>` and one `<Button type="submit">`) → the list or the numbers. Settings, filters and rare actions go in a `<Sheet>` behind an `IconButton`, or a second `<Tabs>` view — never on the first screen.\n- Data the person adds is kept: `const [data, setData, { loaded }] = useStore(\'name\', { items: [] })`. Change it with `setData((d) => ({ items: [...d.items, item] }))` — new arrays, never `push`. Give each row an `id` from `uid()`.\n- `!loaded` → `<Loading />`; loaded and empty → `<EmptyState>` with the first action; otherwise the list. Never the empty state before `loaded`.\n- Rows: `<List>` of `<ListItem title description leading trailing />`. Row actions are `IconButton`s with a `label` (trash, pencil), always visible — a phone has no hover.\n- The headline number is a `<Stat>`; several sit in a `<Grid min="10rem">`.\n- Forms: `onSubmit` with `e.preventDefault()`; trim; ignore an empty submit; clear the field after.\n- Dates: store `new Date().toISOString()`, show `toLocaleDateString()`. Today is in the context block.\n\nPitfalls: mutating `data` in place (nothing re-renders, nothing saves); `alert`/`confirm` (blocked — ask in a Sheet); a filled button on every row (one per screen).\n',_="## APP CLASS: CONTENT VIEWER\n\nThis app looks things up and shows them (articles, facts, words, pictures from a public API).\n\n- Network: plain `await fetch(url)`, routed through Kindredly, which asks the person the first time an app reaches a website. Read with `res.ok` / `await res.json()`. getdocs net before writing it.\n- Four states, one variable: `type View = { kind: 'idle' } | { kind: 'loading' } | { kind: 'error'; message } | { kind: 'done'; … }`. Idle and error are `<EmptyState>`s that say what to do next; loading is `<Loading label=\"…\" />` and the button's `loading` prop.\n- Show results in `<Card>`s: `<CardHeader><CardTitle>` then the text in `text-sm leading-relaxed`. A picture: `<img className=\"aspect-video w-full rounded-lg object-cover\" alt=\"\" />`.\n- Text from an API is shown as `{text}` — JSX escapes it. Never `dangerouslySetInnerHTML`.\n- Long lists of results: `<List>` with `<ListItem onClick>` opening the detail in a `<Sheet>`.\n- Keep what is worth keeping (favourites, recent searches) with `useStore`.\n\nPitfalls: a fetch with no error state (a blank pane when offline); hardcoding an API key (anything in the app is visible); one request per keystroke (search on submit).\n",B='## APP CLASS: CREATIVE / CANVAS\n\nThis app makes something: drawing, painting, stickers, music pads, pixel art.\n\n- A drawing surface is a `<canvas ref={…} className="aspect-[4/3] max-h-[70dvh] w-full touch-none rounded-xl border border-border bg-white" />` inside `<Page width="wide">`. Set it up in one `useEffect(() => { … return cleanup }, [])`.\n- Size the buffer from the element: `canvas.width = box.width * devicePixelRatio`, then `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` — and again from a `ResizeObserver`. A fixed 640×400 buffer blurs and draws away from the finger.\n- Pointer events only (`pointerdown/move/up/cancel` + `setPointerCapture`), and `touch-none` on the canvas so a stroke does not scroll the page.\n- Read the current colour or tool from a ref inside handlers (`colorRef.current`); state read inside a once-only effect is stale.\n- Tools sit in a `<Row>` above the canvas: colour swatches as round buttons with `aria-label`, a `<SegmentedControl>` for tool or size, `<Button variant="outline">` for Clear. Colours drawn ON the canvas are content and may be literal.\n- Save the work with `useStore` (a list of strokes, or `canvas.toDataURL(\'image/png\')` when small).\n\nPitfalls: listeners added on every render (add them in the effect, remove them in its cleanup); `mousedown` instead of pointer events (dead on a phone).\n',j='## APP GUIDANCE (GENERAL)\n\nNo app class is set. Build with React and the @kindredly/ui kit:\n\n- Shape: one `<Page>`; the thing the app is FOR at the top; settings and rare actions behind an `IconButton` in a `<Sheet>` or in a second `<Tabs>` view.\n- Pieces: `Card`, `List`/`ListItem`, `Button` (one filled per screen), `IconButton` (with `label`), `Field` + `Input`/`Select`/`Textarea`, `Switch`, `SegmentedControl`, `Stat`, `Badge`, `EmptyState`, `Loading`, `Sheet`, `Tabs`, `Icon` (getdocs ui).\n- Colours are the theme classes — `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `border-border` — so the app follows the family\'s light or dark theme (getdocs tailwind).\n- Kept data: `useStore` (getdocs ui-patterns). Network: plain `fetch` (getdocs net). Games: `knd.game` (getdocs kaboom-patterns).\n- NEVER `while (true)`, `alert`/`confirm`/`prompt`, or `localStorage` for data.\n\nIf the request clearly fits a class (game, tool/tracker, content viewer, creative/canvas), you may suggest "Change app type" for better guidance — and carry on with the request either way.\n',H=`**Before reading this: most apps want \`knd.store\` instead** — it wraps this API with the load-render-save behaviour every app needs, and never throws. See getdocs: storage. Read on when you need several independent keys, a key list, or a delete.

# Ref State API (local persistence, no prompts)

\`\`\`js
await kindredly.refState.get(key, { scope: 'user'|'account', namespace })
await kindredly.refState.set(key, value, { scope, namespace })
await kindredly.refState.delete(key, { scope, namespace })
const { entries } = await kindredly.refState.list({ scope, namespace, limit })
\`\`\`

- No permission prompts. Data is stored locally on this device, scoped to this app + namespace. It does NOT sync across devices.
- \`scope: 'user'\` = per-user, \`scope: 'account'\` = shared by users on this device. Both are local namespaces only.
- Values must be JSON-serializable (objects/arrays/primitives). Primitives and arrays are fine — the host wraps/unwraps them.
- Keep values compact JSON; no huge blobs (images/data-URLs).
- Pick ONE short namespace string for the whole app (e.g. \`'tracker'\`) and reuse it everywhere.

Pattern — single state key, load-then-render:

\`\`\`js
let state = { items: [] }
const save = async () => {
  try { await kindredly.refState.set('state', state, { scope: 'user', namespace: 'myapp' }) }
  catch (e) { console.warn('save failed', e) }
}
// at startup, render defaults first, then hydrate:
try {
  const stored = await kindredly.refState.get('state', { scope: 'user', namespace: 'myapp' })
  if (stored && typeof stored === 'object') { state = stored; render() }
} catch (e) { console.warn('load failed', e) }
\`\`\`

Always try/catch host calls: the app must keep working (unsaved) when a call fails.
`,U=`# Shared Ref State API (server-backed persistence, permissioned)

\`\`\`js
await kindredly.sharedRefState.get(key, { scope: 'user'|'account', namespace })
await kindredly.sharedRefState.set(key, value, { scope, namespace })
await kindredly.sharedRefState.delete(key, { scope, namespace })
const { entries } = await kindredly.sharedRefState.list({ scope, namespace, limit })
const stop = kindredly.sharedRefState.onChange(({ namespace, key }) => { /* read it again with get */ })
\`\`\`

- Server-backed: syncs across the user's devices. \`scope: 'account'\` is shared across ALL users in the family account (leaderboards, shared lists); \`scope: 'user'\` is private to the current user.
- The FIRST call shows the user a permission prompt (separate read/write grants per scope). Wrap calls in try/catch and degrade gracefully if the user declines — e.g. fall back to local \`refState\`.
- Values must be JSON-serializable. Keep them compact; this hits the server.
- \`onChange\` hears when the family's copy (\`scope: 'account'\`) changes on any member's device, this one included, while the app is open. It carries the namespace and key only: call \`get\` to read the new value. Never poll instead.
- Requires the user to be signed in; calls fail cleanly otherwise.

When to use which storage:
- Device-local, silent → \`refState\` (default choice)
- Sync across devices / share within the family → \`sharedRefState\`
- Resets each run and nobody minds → a plain in-memory variable

Pattern — shared family counter with local fallback:

\`\`\`js
async function loadCount() {
  try {
    const v = await kindredly.sharedRefState.get('count', { scope: 'account', namespace: 'jar' })
    return typeof v === 'number' ? v : 0
  } catch (e) {
    console.warn('shared read failed, using local', e)
    const local = await kindredly.refState.get('count', { scope: 'user', namespace: 'jar' })
    return typeof local === 'number' ? local : 0
  }
}
\`\`\`
`,K=`# Network API (permissioned fetch)

Plain \`fetch()\` works: \`connect-src 'none'\` blocks the real fetch/XHR/WebSocket, and \`window.fetch\`
is a shim that asks the host to make the call. You get a real \`Response\` back (\`.ok .status
.headers .json() .text() .blob()\`). \`kindredly.net.fetchJson(url, { timeoutMs })\` →
\`{ ok, status, url, json }\` also works.

**Weather: usually no prompt, adult or child, no key.** Use Open-Meteo for any weather app:
- \`https://api.open-meteo.com/v1/forecast?latitude=…&longitude=…&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto\`
- Place search: \`https://geocoding-api.open-meteo.com/v1/search?name=Paris&count=5\` → \`results[]\`
  (\`name\`, \`country\`, \`latitude\`, \`longitude\`)
- GET, those two paths only. Show "Weather data by Open-Meteo.com" (its licence requires it).
- On some Kindredly servers weather asks like any other site (below): handle \`E_GUARDIAN_PENDING\` for it too.

**Any other site:** an adult answers a prompt on the first request to each host. A child's app
waits for a guardian to allow that site; meanwhile the call throws \`E_GUARDIAN_PENDING\` — show
"Waiting for a guardian to allow this" and a Try again button, never a retry loop. Reading and
sending are allowed separately. Use as few hosts as possible.

**Location apps have no network**, weather included: an app that reads coordinates must not be
able to send them. A child's call throws \`E_LOCATION_NET_BLOCKED\`; an adult gets one extra prompt —
never rely on it. Remote images are blocked too; draw visuals yourself.

Rules:
- https:// only (http:// for localhost). GET/HEAD/POST/PUT/PATCH/DELETE. No cookies. No APIs that
  need a secret key — there is nowhere safe to keep one.
- Bodies: string, URLSearchParams or bytes, max 100KB; **no FormData**. Responses max 2MB (250KB
  via fetchJson). \`timeoutMs\` 1000–20000, default 12000. No \`XMLHttpRequest\` — use fetch.

\`\`\`js
show('<p aria-busy="true">Loading…</p>')
try {
  const res = await fetch(url)
  if (!res.ok) { show('<p>Request failed (HTTP ' + res.status + ').</p>'); return }
  const data = await res.json()
  if (!data?.items?.length) { show('<p>No results.</p>'); return }
  render(data)
} catch (e) {
  show('<p>Could not load: ' + escapeHtml(e?.message || e) + '</p>')
}
\`\`\`

Escape ALL fetched text before innerHTML. Guard every field you render.
`,F=`# Files API (read this app's attachments)

\`\`\`js
const { files } = await kindredly.files.list({ prefix })       // [{filename, fileId, fileType, namespace}]
const text = await kindredly.files.readText('data.json')
const json = await kindredly.files.readJson('data.json')
const dataUrl = await kindredly.files.readDataUrl('image.png') // for <img src>
const { bytes, fileType } = await kindredly.files.readBytes('archive.zip') // Uint8Array
const { entries } = await kindredly.files.zipList('archive.zip')
const entryText = await kindredly.files.zipReadText('archive.zip', 'path/in/zip.txt')
const { bytes: b } = await kindredly.files.zipReadBytes('archive.zip', 'path/in/zip.bin')
\`\`\`

- READ-ONLY, and only files attached to THIS app item (the user attaches them in the editor). No prompts.
- \`readText\`/\`readJson\` are decoded by the host — do not base64-decode yourself.
- Use \`readDataUrl\` for images: \`img.src = await kindredly.files.readDataUrl('photo.png')\`.
- Reads are size-capped; keep data files reasonably small.
- Your own source files (run.js) are attachments too — ignore them when listing data files (filter by extension or use a \`prefix\`).

Pattern — optional data file with fallback:

\`\`\`js
let config = { title: 'My App' }
try {
  const parsed = await kindredly.files.readJson('config.json')
  if (parsed && typeof parsed === 'object') config = parsed
} catch (e) {
  console.warn('config.json missing/invalid, using defaults', e)
}
\`\`\`
`,V="# Theming (light/dark safety)\n\nThe sandbox runs inside Kindredly with light AND dark themes. Pico's `data-theme` and the design tokens are set for you — do not fight them.\n\nTheme-adaptive tokens (they flip with the host theme):\n\n```\nvar(--knd-bg)          page background\nvar(--knd-surface)     card / panel background\nvar(--knd-surface-2)   subtle raised background\nvar(--knd-text)        primary text\nvar(--knd-muted)       secondary / helper text\nvar(--knd-border)      borders / dividers\nvar(--knd-accent)      brand / primary accent\nvar(--knd-accent-text) text ON an accent background\n```\n\nRules:\n- NEVER hardcode UI colors (`#fff`, `color: black`, `rgba(0,0,0,…)`) and never `!important` on colors. A hardcoded light surface plus Pico's themed text is the classic invisible-text-in-dark-mode bug.\n- PREFER bare Pico: semantic HTML (`<article>`, `<button>`, `<h1>`, `<summary>`) with no color overrides is readable in every theme.\n- When you need custom colors, use ONLY the tokens: `background: var(--knd-surface); color: var(--knd-text); border: 1px solid var(--knd-border);`\n- A custom-colored surface MUST set both background AND color from tokens — never one without the other.\n- Exception: colors drawn INSIDE a canvas (games, drawing apps) are content, not UI — literals are fine there. Give the canvas itself a token background so the art shows in both themes.\n- Inject app CSS with a `<style>` tag created in JS (`document.createElement('style')`); scope selectors under `#app`.\n\nMentally test every screen in BOTH light and dark before finishing.\n",z=`Built-in SVG icon set. Prefer it over emoji for UI affordances: icons inherit \`currentColor\`
and font size, so they stay legible in both themes.

- Markup: \`<knd-icon name="star-fill" size="24"></knd-icon>\` — fine inside innerHTML, template
  literals and Alpine templates.
- String: \`kindredly.icons.svg('star-fill', { size: 24, class: 'knd-accent', label: 'Save' })\`.
  \`.element(name, opts)\` returns a DOM node instead.

Colour with CSS, not a fill attribute. Pass \`label\` when the icon carries meaning alone; without it
it is \`aria-hidden\`. Unknown names render nothing and warn. Complete set:

**actions** — plus-lg, dash-lg, x-lg, check-lg, arrow-left, arrow-right, arrow-up, arrow-down, chevron-left, chevron-right, chevron-up, chevron-down, arrow-clockwise, arrow-counterclockwise, arrow-repeat, three-dots, three-dots-vertical, list, grid-3x3-gap-fill, search, funnel, gear, sliders, pencil, trash, copy, clipboard, download, upload, share, link-45deg, paperclip, printer, eye, eye-slash, filter-circle

**media** — play-fill, pause-fill, stop-fill, skip-start-fill, skip-end-fill, volume-up-fill, volume-mute-fill, mic-fill, camera-fill, image, music-note-beamed, headphones, film, camera-video-fill, soundwave

**status** — check-circle-fill, x-circle-fill, exclamation-triangle-fill, info-circle-fill, question-circle, bell-fill, flag-fill, hourglass-split, shield-check

**objects** — star, star-fill, heart, heart-fill, bookmark-fill, trophy-fill, gift-fill, lightbulb-fill, fire, magic, palette-fill, brush-fill, eraser-fill, scissors, key-fill, lock-fill, unlock-fill, balloon-fill

**content** — file-earmark-text, folder-fill, journal-text, book-fill, card-text, chat-dots-fill, envelope-fill, calendar-event, clock-fill, alarm-fill, stopwatch-fill, sticky-fill, newspaper

**data** — bar-chart-fill, pie-chart-fill, graph-up, table, list-check, check2-square, square, circle-fill, dice-5-fill, calculator-fill, percent, sort-down

**people** — person-fill, people-fill, emoji-smile-fill, emoji-laughing-fill, emoji-neutral-fill, emoji-frown-fill, hand-thumbs-up-fill, hand-thumbs-down-fill

**world** — sun-fill, moon-stars-fill, cloud-fill, cloud-rain-fill, snow, tree-fill, flower1, globe-americas, map-fill, geo-alt-fill, thermometer-half, droplet-fill, lightning-charge-fill, wind

**life** — house-fill, rocket-takeoff-fill, airplane-fill, car-front-fill, bicycle, controller, puzzle-fill, basket-fill, cart-fill, coin, piggy-bank-fill, cup-hot-fill, egg-fried, heart-pulse-fill, bandaid-fill, backpack-fill, mortarboard-fill, pencil-square, wifi, battery-half, activity
`,G='A small CSS component layer (sandbox-ui.css) sits on top of Pico. Pico already styles raw elements\n— `<button>`, `<input>`, `<article>` — so reach for these classes only for the pieces Pico has no\nopinion about. Every class is built on the `--knd-*` tokens, so it follows the host theme; never\nhardcode a colour.\n\n**Layout** — `knd-stack` (vertical, gap) · `knd-stack-sm` · `knd-row` (horizontal, wraps) ·\n`knd-row-tight` · `knd-spread` (space-between) · `knd-center` · `knd-grow` (fill remaining) ·\n`knd-wrap` (centred 42rem column) · `knd-grid` (auto-fit, min 10rem) · `knd-grid-2` · `knd-grid-3`\n\n**Surfaces** — `knd-card` (bordered, padded, subtle shadow) · `knd-card-flat` · `knd-card-action`\n(adds hover lift; use when the card is clickable) · `knd-panel` (tinted, no border) ·\n`knd-toolbar` (pill bar for controls) · `knd-divider`\n\n**Text** — `knd-title` · `knd-subtitle` · `knd-eyebrow` (small caps label) · `knd-muted` ·\n`knd-small` · `knd-accent` · `knd-good` · `knd-warn` · `knd-bad` · `knd-nowrap`\n\n**Stat tile** — `knd-stat` wrapping `knd-stat-value` (large, tabular numerals) and\n`knd-stat-label`. This is the standard score / streak / total block.\n\n**Controls** — `knd-btn` (accent fill) with `knd-btn-ghost` (outlined), `knd-btn-quiet` (no fill,\nno border), and sizes `knd-btn-sm` / `knd-btn-lg` / `knd-btn-pill` / `knd-btn-block`.\n`knd-icon-btn` is a square icon-only button — pair it with `<knd-icon>`. `knd-chip` is a pill\nbadge, with `knd-chip-accent` / `knd-chip-good` / `knd-chip-warn` / `knd-chip-bad`.\n\n**Lists** — `knd-list` on the `<ul>`, `knd-list-item` on each row (flex, divider between).\n\n**Feedback** — `knd-empty` (centred empty state; put a large `<knd-icon>` inside) ·\n`knd-progress` wrapping `knd-progress-bar` (set its width in a style rule or via `style.width`).\n\n**Motion** — `knd-fade-in`, `knd-pop`. Both respect prefers-reduced-motion.\n\nDesign defaults worth following: one accent colour, generous whitespace, a single `knd-title` per\nscreen, and an empty state for every list that can be empty. Buttons carry a verb, not "OK".\n',$=`How a finished app looks. These are the rules generated apps break most often.

**Don't rebuild chrome the host already provides.**

- No app title, logo, byline or version in the app body. Kindredly shows the app's name around it;
  repeating it wastes the top of a small pane. Start with the content.
- No "welcome to…" paragraph. If a user needs one sentence to start, it belongs in the empty
  state, not above a UI they can already see.
- No fake window bars, tab strips, footers or back buttons for a single-screen app.
- No credits, no "built with", no instructions block. One line of hint text at most.

**Put the main thing first.**

- The primary content or action is at the top and needs no scrolling.
- Settings, options, filters and resets do NOT belong on the main screen. Hide them behind a gear
  icon button, a \`<details>\` block, or a second view. A first-time user should see the app doing
  its job, not a form for configuring it.
- One primary (filled) button per screen; everything else quiet or an icon button. Rare actions go
  in a menu.

**Show state, don't explain it.**

- Every list that can be empty needs an empty state, and it carries the first action ("Add your
  first task"), not an apology.
- Loading, empty and error are three different screens. Never leave a blank pane.
- After an action the UI must visibly change. Don't narrate what the screen already shows.

**Both ends of the size range. Not optional.**

- Apps run in the Kindredly mobile app, in a narrow side pane, and in a wide desktop window.
  Design for 320px first, then cap the wide end.
- Cap it with \`knd-wrap\` (centred, 42rem) or Pico's \`<main class="container">\`, or six list items
  become a line of text 1400px across. Canvas, games and drawing surfaces may fill the width.
- One column that reflows. No fixed pixel width or height on a layout container, no horizontal
  scrolling. Multi-column only via \`knd-grid\` (auto-fit) or an explicit \`minmax()\`.
- Touch first: pointer/click handlers, never mousedown-only or mouse-drag. Nothing may be
  reachable only on \`:hover\` — phones have no hover.
- Tap targets ~44px. Inputs at 16px or larger, or iOS zooms on focus.
- Canvas: \`max-width:100%; height:auto\`, buffer sized from the measured element, and
  \`touch-action:none\` on anything draggable.
- Re-read your CSS for fixed widths and hover-only controls before finishing.

**Finishing details.**

- Buttons say the verb: "Add task", not "OK" or "Submit".
- Confirm only destructive, non-undoable things. Never confirm an add.
- Space groups with \`knd-stack\` gaps, not \`<br>\`.
`,q="# Storage decision guide\n\nAnything the user would be upset to lose is persisted. **`knd.store` is the whole answer for almost every app.**\n\n```js\n// Defaults are usable immediately, so the first render is never a blank pane.\nconst store = knd.store('chores', { items: [], streak: 0 })\n\nstore.onChange(render)          // fires when the saved data arrives, and after every change\nrender(store.data)              // render now, with defaults\n\nfunction addItem(text) {\n  store.set({ items: [...store.data.items, { text, done: false }] })   // merges and saves\n}\n```\n\nIt renders defaults first and hydrates in the background, serializes overlapping writes, and\n**never throws** — a failure leaves the app working, unsaved, with the reason on `store.error`.\nDefaults fill in any key the saved value predates.\n\n- `store.data` — live state. Read it freely; change it through `set`.\n- `store.set(patch)` — merge and save (debounced).\n- `store.save()` — write now; resolves true/false, never rejects.\n- `store.ready` — resolves once the saved value arrives; rarely needed.\n- `store.reset()` — back to defaults. `store.error` — last failure, or null.\n- `knd.sharedStore(ns, defaults)` — server-backed: follows the person across devices; prompts once. `{ scope: 'account' }`: one copy the family shares; `onChange` also fires when another member changes it.\n\n## Re-rendering without losing the caret\n\n`onChange` fires while the user may be typing — after any `set`, and again when the saved value\narrives. `app.innerHTML = html` destroys the field they are in and the caret jumps out mid-word.\n\n```js\nknd.paint(app, html)            // same thing, but focus and the caret survive it\n```\n\n**Never copy what they are typing into the store on each keystroke.** The `<input>` already holds\nit; read it when they submit.\n\n## When to use something else\n\n1. **Plain variables** for state that can reset each run — the current screen, the in-progress game.\n2. **`kindredly.refState.*`** (getdocs: refstate) when you need several independent keys, a key list,\n   or a delete. `knd.store` is one namespace and one state object.\n3. **`kindredly.sharedRefState.*`** (getdocs: sharedrefstate) for the same, server-backed.\n\nNo cookies or IndexedDB (opaque-origin sandbox) — never use them.\n\n**Never use `localStorage`/`sessionStorage` for app data.** The sandbox replaces both with in-memory\nshims; the `localStorage` mirror caps near 800KB, keeps only strings, and can be lost on an early\nwrite. Only a library you didn't write may need them.\n\nValues must be JSON-serializable and compact (no data-URLs or blobs).\n",J="# Kaboom.js patterns (v3000, preloaded global)\n\nStart with `knd.game` — never `kaboom({...})` directly. `width`/`height` are the GAME's coordinate\nsystem, not a pixel size: the canvas fills the pane on a phone and is centred and capped on a\ndesktop, and `k.width()` stays 640 everywhere.\n\n```js\nconst k = knd.game({ width: 640, height: 400, background: [24, 26, 36] })\n```\n\n**Everything you `k.add()` outside a scene is destroyed by the first `k.go()`.** Pick one:\nbuild the whole game at the top level with no scenes at all, or put every `k.add()` inside a\n`k.scene()` callback. A player added at the top level plus `k.go('play')` is an empty screen.\n\n```js\nk.scene('play', () => {\n  const player = k.add([k.rect(28, 28), k.pos(100, 100), k.color(91, 140, 255), k.area(), 'player'])\n  const label = k.add([k.text('Score: 0', { size: 20 }), k.pos(12, 12)])\n  k.add([k.circle(8), k.pos(300, 200), k.color(255, 208, 80), k.area(), 'coin'])\n  player.onCollide('coin', (c) => { k.destroy(c) })          // both objects need k.area()\n  k.onKeyDown('left', () => player.move(-240, 0))            // move() is per-second: every frame\n  k.onUpdate(() => { /* frame logic — never while(true) */ })\n})\nk.scene('over', (score) => {\n  k.add([k.text('Game over: ' + score), k.pos(k.width() / 2 - 90, k.height() / 2)])\n  k.onKeyPress(() => k.go('play'))\n  k.onClick(() => k.go('play'))                              // a phone has no keyboard\n})\nk.go('play')\n```\n\nKeys are not input on a phone. On-screen controls go in `k.overlay`, which is already stacked over\nthe canvas — appending them to `#app` puts them below the game instead of on it:\n\n```js\nconst left = document.createElement('button')\nleft.className = 'knd-pad'\nleft.textContent = '◀'\nleft.setAttribute('aria-label', 'Move left')\nleft.addEventListener('pointerdown', (e) => { e.preventDefault(); held.left = true })\nleft.addEventListener('pointerup', () => { held.left = false })\nk.overlay.append(left, right)   // the overlay spreads its children to the bottom corners\n```\n\nOther pieces: `k.wait(1, fn)` / `k.loop(2, fn)` for timers; `k.body()` (+`k.area()`) for gravity,\na floor needs `k.body({ isStatic: true })`, `player.jump(600)`.\n\nKeep the score in `knd.store` (getdocs: storage) so a best score survives a reload.\n\nNo external sprite/sound URLs (the sandbox has no asset network) — use `k.rect`/`k.circle`/`k.text`\nprimitives. Colors drawn inside the canvas are literal RGB and that is fine.\n",W='# Alpine.js patterns (preloaded)\n\nAlpine gives reactive UI without a render loop — good for forms and small interactive widgets:\n\n```js\nconst app = document.getElementById(\'app\')\napp.innerHTML = `\n  <main class="container" x-data="{ count: 0, name: \'\' }">\n    <h3>Counter</h3>\n    <p>Count: <strong x-text="count"></strong></p>\n    <button @click="count++">+1</button>\n    <input x-model="name" placeholder="Your name" />\n    <p x-show="name">Hello, <span x-text="name"></span>!</p>\n  </main>`\n```\n\nAlpine 3 auto-initializes DOM injected after load (it watches the document). If directives ever fail to activate, call `Alpine.initTree(app)` once after setting innerHTML — but do not call it on trees Alpine already initialized (duplicate handlers).\n\nCore directives:\n- `x-data="{...}"` — component state (on a wrapping element)\n- `x-text` / `x-show` / `x-if` (on `<template>`) — bind text / visibility / existence\n- `x-model` — two-way bind inputs\n- `@click`, `@submit.prevent` — events\n- `x-for` (on `<template>`) — lists: `<template x-for="item in items" :key="item.id">`\n\nBigger state with methods:\n\n```html\n<div x-data="{\n  items: [],\n  add(text) { if (text.trim()) this.items.push({ text, done: false }) }\n}">\n```\n\nChoose ONE approach per app: either Alpine drives the UI (declarative), or a manual `render()` rebuilds innerHTML — mixing both causes lost state (innerHTML replacement destroys Alpine components). Alpine + async host APIs: call them from `@click` handlers and set state properties when they resolve; Alpine re-renders automatically.\n',Y=`# Location API (capability-gated device position)

\`\`\`js
const pos = await kindredly.location.get({ timeoutMs, enableHighAccuracy })
// pos: { lat, lon, accuracyM, altitude, heading, speedMps, timestamp }
\`\`\`

- Foreground only, one fix per call. No background tracking, no \`watch\` — poll with a timer.
- Coordinates round to ~1m. \`accuracyM\` is meters; treat \`> 100\` as coarse.
- Options: \`timeoutMs\` 1000–100000 (default 20000), \`maximumAge\` cache ms (default 60000),
  \`enableHighAccuracy\` (default false; true costs battery and is slower).

How permission works (do not build your own permission UI):
- Saving the app writes the capability declaration from its code automatically. Without it
  every call fails with \`E_CAPABILITY_NOT_DECLARED\`.
- Adults see an Allow/Deny prompt on first use; the answer is remembered.
- Kids cannot approve location themselves. The call fails with \`E_GUARDIAN_APPROVAL_PENDING\`
  and a guardian request is sent automatically. Show a friendly waiting state.
- NEVER retry a permission error in a loop. If the app polls on a timer, both
  \`E_GUARDIAN_APPROVAL_PENDING\` and \`E_PERMISSION_DENIED\` must STOP the timer, not just skip
  the tick — polling through them pesters the guardian for as long as the app stays open.
  Let the user press Start again.

IMPORTANT — location apps have no internet:
- No remote images, and by default no \`kindredly.net.fetchJson\` — positions must not leave the
  device. Store in \`kindredly.refState\`; draw maps yourself (canvas/SVG), never map tiles.
- Absolute for kids (\`E_LOCATION_NET_BLOCKED\`). An adult can combine both via one extra
  prompt — do not design around it.

Error handling pattern (note that permission errors stop the polling):

\`\`\`js
try {
  const pos = await kindredly.location.get()
  render(pos)
} catch (e) {
  const msg = String(e?.message || e)
  if (msg.includes('E_GUARDIAN_APPROVAL_PENDING')) stopTimer('Waiting for a guardian to allow location.')
  else if (msg.includes('E_PERMISSION_DENIED')) stopTimer('Location is not allowed for this app.')
  else if (msg.includes('E_UNSUPPORTED_PLATFORM')) stopTimer('Not available on this device.')
  else show('<p>No fix yet.</p>') // transient — retrying is fine
}
\`\`\`

Distance between two readings (meters, fine for walk/ride tracking):

\`\`\`js
function distanceM(a, b) {
  const R = 6371000, toRad = (d) => d * Math.PI / 180
  const dLat = toRad(b.lat - a.lat), dLon = toRad(b.lon - a.lon)
  const s = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}
\`\`\`
`,X=`# Capture API (capability-gated photo capture)

\`\`\`js
const shot = await kindredly.capture.photo()
// shot: { dataUrl, mimeType: 'image/jpeg', width, height }
\`\`\`

- Kindredly opens its own camera screen; the user takes the photo there. The app never sees
  the camera stream — it receives one finished JPEG (max dimension 1600px) as a data URL.
- Render with \`<img src="...">\` (the dataUrl), or draw it onto a canvas.
- The call can take minutes (a human is framing a shot) — show a "camera open" state and wait.

How permission works (do not build your own permission UI):
- The app must be saved with capture usage in its code — saving writes the capability
  declaration automatically. Without it every call fails with \`E_CAPABILITY_NOT_DECLARED\`.
- Adults see an Allow/Deny prompt on first use; kids need a guardian's approval
  (\`E_GUARDIAN_APPROVAL_PENDING\` — show a friendly waiting state, do NOT retry in a loop).

Storage: photo data URLs are large (hundreds of KB). Store at most a handful in
\`kindredly.refState\`, and prefer keeping only the latest few. Never store them in
\`sharedRefState\`.

Error handling pattern:

\`\`\`js
try {
  const shot = await kindredly.capture.photo()
  addPhoto(shot)
} catch (e) {
  const msg = String(e?.message || e)
  if (msg.includes('E_CAPTURE_CANCELLED')) return // user closed the camera — not an error
  if (msg.includes('E_GUARDIAN_APPROVAL_PENDING')) show('<p>Waiting for a guardian to allow the camera.</p>')
  else if (msg.includes('E_PERMISSION_DENIED')) show('<p>The camera is not allowed for this app.</p>')
  else show('<p>Could not take a photo.</p>')
}
\`\`\`
`,Q='# @kindredly/ui — the component kit\n\n`import { … } from \'@kindredly/ui\'`. Every piece follows the family\'s theme and is sized for a phone (44px taps, 16px inputs) and a computer.\n\n**Start and layout**\n- `mount(<App />)` — the last line of run.js.\n- `<Page width?>` — the one page: centred column, standard margins. width: narrow | default | wide | full.\n- `<Section title? description? action?>` — a titled part; `action` sits right of the title.\n- `<Stack gap?>` (column) · `<Row gap? align? justify? wrap?>` (wraps on a phone) · `<Grid min="12rem">` (as many columns as fit) · `<Spacer />`. gap: 0–8.\n\n**Actions**\n- `<Button variant? size? icon? iconRight? loading? block? type?>` — variant: default (the ONE filled button on a screen) | secondary | outline | ghost | destructive | link. size: sm | default | lg. Not a submit unless `type="submit"`.\n- `<IconButton icon="trash" label="Remove Milk" variant? />` — `label` is required.\n\n**Forms**\n- `<Field label hint? error?><Input … /></Field>` — wires label, hint and error to the control.\n- `<Input>` `<Textarea>` (grows) `<Select options={[\'a\', { value, label }]} />` `<Label>`.\n- `<Checkbox checked onCheckedChange label description? />` · `<Switch checked onCheckedChange label description? />` (label = what is true while on).\n- `<SegmentedControl options value onChange label? />` — 2–5 choices side by side.\n\n**Showing things**\n- `<Card>` with `<CardHeader action?>` `<CardTitle>` `<CardDescription>` `<CardContent>` `<CardFooter>`.\n- `<List>` of `<ListItem title description? leading? trailing? onClick? muted? />` — `trailing` holds its own controls.\n- `<Stat label value hint? icon? />` · `<Badge variant? icon?>` (default | secondary | outline | success | warning | destructive) · `<Progress value max? />` · `<Avatar name />` · `<Separator />`.\n- `<EmptyState icon title description? action? />` · `<Loading label? />` · `<Skeleton className="h-6 w-32" />` · `<Spinner />`.\n- `<Icon name size? label? />` — getdocs icons for names.\n\n**Over the page and views**\n- `<Sheet open onOpenChange title description? footer?>` — bottom sheet on a phone, dialog on a computer.\n- `<Tabs defaultValue>` `<TabsList><TabsTrigger value>` `<TabsContent value>`.\n\n**Data and helpers**\n- `const [data, setData, { loaded, error, reset }] = useStore(\'ns\', defaults)` — kept on this device; `useSharedStore(\'ns\', defaults, { family: true })` — one copy the whole family shares.\n- `uid()` — an id for a new row. `cn(...)` — join classes; a later class wins.\n\nEvery component takes `className` for small adjustments (`className="mt-2"`).\n',Z='# Patterns with @kindredly/ui\n\n**Saved data, never an empty flash.** `useStore` shows the defaults at once and the saved data when it arrives.\n```jsx\nconst [data, setData, { loaded }] = useStore(\'chores\', { items: [] })\nif (!loaded) return <Page><Loading /></Page>\n```\nChange it with a patch of top-level keys, building new arrays and objects:\n`setData((d) => ({ items: [...d.items, { id: uid(), text, done: false }] }))`\n`setData((d) => ({ items: d.items.filter((i) => i.id !== id) }))`\n\n**The add form.** Typing stays in `useState`; it is saved only on submit.\n```jsx\n<form onSubmit={(e) => { e.preventDefault(); add(text.trim()); setText(\'\') }} className="flex gap-2">\n  <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a chore" aria-label="New chore" />\n  <Button type="submit" icon="plus-lg">Add</Button>\n</form>\n```\n\n**Asking before deleting** (alert/confirm/prompt are blocked in the sandbox):\n```jsx\n<Sheet open={!!pending} onOpenChange={(o) => !o && setPending(null)} title="Delete this list?"\n  footer={<><Button variant="outline" onClick={() => setPending(null)}>Keep</Button>\n           <Button variant="destructive" onClick={confirmDelete}>Delete</Button></>}>\n  <p className="text-sm text-muted-foreground">This cannot be undone.</p>\n</Sheet>\n```\nAsk only before something that cannot be undone. Never before an add.\n\n**Settings off the main screen.** A gear `IconButton` in a Section\'s `action` opens a `<Sheet title="Settings">` with `Switch`es and `Field`s; or a `Tabs` view called "Settings".\n\n**Detail of one row.** `<ListItem onClick={() => setOpenId(item.id)} />` and a `<Sheet>` showing that item.\n\n**Counts and totals.** Work them out from `data` while rendering — never store what can be computed.\n\n**Timers.** Start them in `useEffect` and clear them in its cleanup:\n```jsx\nuseEffect(() => { const t = setInterval(tick, 1000); return () => clearInterval(t) }, [])\n```\n\n**Errors.** Each fetch has a loading state, an error state (`<EmptyState icon="question-circle" …/>`) and a result.\n',ee="# Styling: Tailwind with theme colours\n\nStyle with Tailwind classes on JSX (`className`). The app's CSS is made from the classes in run.js when it is built — no CSS file, no `<style>` needed.\n\n**Colours: use the theme names.** They are the family's Kindredly theme, light or dark, so the app never needs a `dark:` class for its own surfaces:\n\n| Use | Class |\n|---|---|\n| Page | `bg-background` `text-foreground` |\n| Raised surface | `bg-card` `text-card-foreground` |\n| Quiet surface, chips | `bg-muted` `text-muted-foreground` |\n| Secondary text | `text-muted-foreground` |\n| Hover tint | `hover:bg-accent` |\n| Main action | `bg-primary` `text-primary-foreground` |\n| Lines | `border-border` (`border` alone uses it) `divide-border` |\n| Fields | `border-input`, focus `ring-ring` |\n| Status | `text-destructive` `bg-success/15 text-success` `text-warning` |\n\nOpacity works on all of them: `bg-primary/10`.\n\n**Write every class whole.** The CSS is made from the class names written in run.js, so a class built in code (`` `bg-${color}-500` ``, `'text-' + c`) gets no CSS. Pick from a map instead: `const DOT = { red: 'bg-red-500', blue: 'bg-blue-500' }`.\n\n**Never `bg-white`, `bg-gray-50`, `text-black`, `text-gray-900`, `border-gray-200` or `bg-[#fff]` for surfaces and text** — they stay the same in a dark theme and the text disappears. The palette (`bg-amber-400`, `text-rose-600`) is for CONTENT colours: a chart bar, a category dot, a sticker. Colours drawn on a canvas are content too.\n\n**Layout**\n- Mobile first: the plain class is the phone; `sm:` (640px+) and `md:` (768px+) adjust upward. `<Page>` already caps the width.\n- `flex gap-2`, `grid gap-4`, `grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]`; never a fixed pixel width on a layout box.\n- Space with `gap-*` on the parent, not margins on every child.\n- `truncate` or `line-clamp-2` for long text in a row; `min-w-0` on the flex child that should shrink.\n- Touch: `pointer-coarse:` targets phones (`pointer-coarse:h-11`); never put an action only on `hover:`.\n\n**Type**\n- Body is 16px. `text-sm` for secondary lines, `text-xs` sparingly, `text-2xl font-semibold tracking-tight` for a big number, `tabular-nums` for numbers that change.\n- `font-medium` for labels and row titles, `font-semibold` for headings. No new fonts.\n\n**Shape**\n- Cards `rounded-xl border bg-card shadow-xs`; controls `rounded-lg`; chips `rounded-full`.\n",te="'__KND_THEME_CSS__'",ne=`// Starter game (Kaboom.js). Arrows or the on-screen pads move the square; collect the dots.
(() => {
  const app = document.getElementById('app')
  if (!app) return

  const style = document.createElement('style')
  style.textContent = '__KND_THEME_CSS__'
  document.head.appendChild(style)

  // knd.game, never kaboom() directly: width/height are the GAME's coordinates, and the canvas
  // fits the pane on a phone and is centred on a desktop.
  const k = knd.game({ width: 640, height: 400, background: [24, 26, 36] })

  const SPEED = 240
  const player = k.add([
    k.rect(28, 28),
    k.pos(k.width() / 2, k.height() / 2),
    k.color(91, 140, 255),
    k.area(),
    'player',
  ])

  let score = 0
  const scoreLabel = k.add([k.text('Score: 0', { size: 20 }), k.pos(12, 12)])

  function spawnDot() {
    k.add([
      k.circle(8),
      k.pos(k.rand(30, k.width() - 30), k.rand(50, k.height() - 30)),
      k.color(255, 208, 80),
      k.area(),
      'dot',
    ])
  }
  spawnDot()

  // A phone has no arrow keys, so the same movement is driven by held flags that BOTH
  // the keyboard and the on-screen pads set.
  const held = { left: false, right: false, up: false, down: false }
  const pad = (label, dir) => {
    const btn = document.createElement('button')
    btn.className = 'knd-pad'
    btn.textContent = label
    btn.setAttribute('aria-label', dir)
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); held[dir] = true })
    const release = () => { held[dir] = false }
    btn.addEventListener('pointerup', release)
    btn.addEventListener('pointercancel', release)
    btn.addEventListener('pointerleave', release)
    return btn
  }
  // k.overlay is stacked over the canvas already; appending to #app would put these below it.
  k.overlay.append(pad('◀', 'left'), pad('▶', 'right'))

  k.onKeyDown('left', () => { held.left = true })
  k.onKeyDown('right', () => { held.right = true })
  k.onKeyDown('up', () => { held.up = true })
  k.onKeyDown('down', () => { held.down = true })
  k.onKeyRelease(() => { held.left = held.right = held.up = held.down = false })

  k.onUpdate(() => {
    if (held.left) player.move(-SPEED, 0)
    if (held.right) player.move(SPEED, 0)
    if (held.up) player.move(0, -SPEED)
    if (held.down) player.move(0, SPEED)
    player.pos.x = Math.max(0, Math.min(k.width() - 28, player.pos.x))
    player.pos.y = Math.max(0, Math.min(k.height() - 28, player.pos.y))
  })

  player.onCollide('dot', (dot) => {
    k.destroy(dot)
    score += 1
    scoreLabel.text = 'Score: ' + score
    spawnDot()
  })
})()
`,ae=`// Starter tracker: add, check off, and remove items. Persists via knd.store.
(() => {
  const app = document.getElementById('app')
  if (!app) return

  const style = document.createElement('style')
  style.textContent = '__KND_THEME_CSS__'
  document.head.appendChild(style)

  const escapeHtml = (s) => String(s)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;')

  // One call: defaults render immediately, the saved value arrives in the background, and every
  // set() is written. No load/save/try-catch to hand-write. See getdocs: storage.
  const store = knd.store('tracker', { items: [] })

  const render = () => {
    const items = store.data.items
    app.innerHTML =
      // knd-wrap caps the column on a wide window; no title heading, because Kindredly already
      // shows the app's name around this pane.
      '<main class="knd-wrap knd-stack">'
      + '<form id="addForm" role="group">'
      + '  <input id="newItem" placeholder="Add an item…" autocomplete="off" />'
      + '  <button type="submit">Add</button>'
      + '</form>'
      + (items.length === 0
          ? '<div class="knd-empty"><knd-icon name="check2-square" size="32"></knd-icon><p class="knd-muted">Nothing yet — add your first item above.</p></div>'
          : '<ul class="knd-list">'
            + items.map((it, i) =>
                '<li class="knd-list-item">'
                + '<input type="checkbox" data-toggle="' + i + '"' + (it.done ? ' checked' : '') + ' />'
                + '<span class="knd-grow' + (it.done ? ' knd-muted' : '') + '">' + escapeHtml(it.text) + '</span>'
                + '<button class="knd-icon-btn" data-remove="' + i + '" aria-label="Remove">' + (kindredly.icons?.svg('x-lg', { size: 14 }) || 'Remove') + '</button>'
                + '</li>'
              ).join('')
            + '</ul>')
      + '</main>'

    document.getElementById('addForm')?.addEventListener('submit', (e) => {
      e.preventDefault()
      const input = document.getElementById('newItem')
      const text = (input?.value || '').trim()
      if (!text) return
      store.set({ items: [...store.data.items, { text, done: false }] })
    })
    app.querySelectorAll('[data-toggle]').forEach(el => el.addEventListener('change', () => {
      const i = Number(el.getAttribute('data-toggle'))
      const next = store.data.items.map((it, idx) => (idx === i ? { ...it, done: !it.done } : it))
      store.set({ items: next })
    }))
    app.querySelectorAll('[data-remove]').forEach(el => el.addEventListener('click', () => {
      const i = Number(el.getAttribute('data-remove'))
      store.set({ items: store.data.items.filter((_, idx) => idx !== i) })
    }))
  }

  // onChange fires when the saved data arrives and after every set — one re-render path.
  store.onChange(render)
  render()
})()
`,oe=`// Starter viewer: look up a topic and show a summary (Wikipedia REST API).
(() => {
  const app = document.getElementById('app')
  if (!app) return

  const style = document.createElement('style')
  style.textContent = '__KND_THEME_CSS__'
  document.head.appendChild(style)

  const escapeHtml = (s) => String(s)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;')

  app.innerHTML =
    // No title heading: Kindredly already shows the app's name around this pane.
    '<main class="container">'
    + '<form id="searchForm" role="group">'
    + '  <input id="topic" placeholder="e.g. Saturn" autocomplete="off" />'
    + '  <button type="submit">Look up</button>'
    + '</form>'
    + '<div id="result"><p><small>Search a topic to see a short summary.</small></p></div>'
    + '</main>'

  const result = document.getElementById('result')
  const show = (html) => { if (result) result.innerHTML = html }

  document.getElementById('searchForm')?.addEventListener('submit', async (e) => {
    e.preventDefault()
    const topic = (document.getElementById('topic')?.value || '').trim()
    if (!topic) return
    show('<p aria-busy="true">Loading…</p>')
    try {
      const url = 'https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(topic)
      const res = await kindredly.net.fetchJson(url, { timeoutMs: 8000 })
      if (!res.ok) {
        show('<p>No summary found (HTTP ' + res.status + '). Try another topic.</p>')
        return
      }
      const d = res.json || {}
      show(
        '<article>'
        + '<h4>' + escapeHtml(d.title || topic) + '</h4>'
        + '<p>' + escapeHtml(d.extract || 'No summary available.') + '</p>'
        + '</article>'
      )
    } catch (err) {
      console.warn(err)
      show('<p>Could not load: ' + escapeHtml(err?.message || err) + '</p>')
    }
  })
})()
`,se=`// Starter drawing pad: pointer drawing on a canvas with colors and clear.
(() => {
  const app = document.getElementById('app')
  if (!app) return

  const style = document.createElement('style')
  style.textContent = '__KND_THEME_CSS__'
  document.head.appendChild(style)

  const COLORS = ['#5b8cff', '#ff6b6b', '#ffd050', '#51cf66', '#845ef7']
  let strokeColor = COLORS[0]
  let drawing = false

  app.innerHTML =
    // No title heading: Kindredly already shows the app's name around this pane.
    '<main class="container">'
    + '<div id="palette" role="group" style="margin-bottom:0.5rem;"></div>'
    + '<canvas id="pad" width="640" height="400" style="border:1px solid var(--knd-border); border-radius:0.5rem; background: var(--knd-surface); touch-action:none; max-width:100%;"></canvas>'
    + '<p><button id="clear" class="secondary">Clear</button></p>'
    + '</main>'

  const canvas = document.getElementById('pad')
  const ctx = canvas.getContext('2d')
  const palette = document.getElementById('palette')

  COLORS.forEach((c) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.setAttribute('aria-label', 'Color ' + c)
    b.style.cssText = 'width:2rem; height:2rem; border-radius:50%; padding:0; margin-right:0.4rem; background:' + c + '; border:2px solid var(--knd-border);'
    b.addEventListener('click', () => { strokeColor = c })
    palette.appendChild(b)
  })

  const posOf = (e) => {
    const r = canvas.getBoundingClientRect()
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    drawing = true
    canvas.setPointerCapture(e.pointerId)
    const p = posOf(e)
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return
    const p = posOf(e)
    ctx.lineTo(p.x, p.y)
    ctx.strokeStyle = strokeColor
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.stroke()
  })
  const stop = () => { drawing = false }
  canvas.addEventListener('pointerup', stop)
  canvas.addEventListener('pointercancel', stop)

  document.getElementById('clear')?.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  })
})()
`,re=[{id:"game",filename:"run.js",code:ne},{id:"tool",filename:"run.js",code:ae},{id:"content",filename:"run.js",code:oe},{id:"creative",filename:"run.js",code:se}],ie=`// Weather demo app (uses kindredly.net.fetchJson + kindredly.refState)
// - Weather goes through Kindredly with no prompt: Open-Meteo is a checked service (HAT-629).
// - Stores your last location in Ref State (scope: user).

(async () => {
  const NAMESPACE = 'weatherDemo'
  const app = document.getElementById('app')
  if (!app) return

  const escapeHtml = (s) => String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

  const render = (html) => {
    app.innerHTML = html
  }

  const defaultLoc = { label: 'Austin, TX', lat: 30.2672, lon: -97.7431 }
  let saved = null
  try {
    saved = await kindredly.refState.get('location', { scope: 'user', namespace: NAMESPACE })
  } catch (e) {
    // If permission denied, the host will throw; we'll still show UI.
    console.warn('refState.get(location) failed:', e)
  }
  const loc = (saved && typeof saved === 'object') ? saved : defaultLoc

  render([
    '<div class="p-3">',
    '  <h3 class="mb-2">Weather Demo</h3>',
    '  <p class="text-muted">Uses <code>kindredly.net.fetchJson</code> to call Open‑Meteo and <code>kindredly.refState</code> to remember your location.</p>',
    '  <p class="small text-muted">Weather data by Open-Meteo.com</p>',
    '  <div class="mb-2">',
    '    <label class="form-label">Label</label>',
    '    <input id="label" class="form-control" value="' + escapeHtml(loc.label || '') + '" />',
    '  </div>',
    '  <div class="row g-2 mb-2">',
    '    <div class="col">',
    '      <label class="form-label">Latitude</label>',
    '      <input id="lat" class="form-control" value="' + escapeHtml(loc.lat) + '" />',
    '    </div>',
    '    <div class="col">',
    '      <label class="form-label">Longitude</label>',
    '      <input id="lon" class="form-control" value="' + escapeHtml(loc.lon) + '" />',
    '    </div>',
    '  </div>',
    '  <div class="d-flex gap-2 mb-3">',
    '    <button id="save" class="btn btn-outline-secondary">Save location</button>',
    '    <button id="fetch" class="btn btn-primary">Fetch weather</button>',
    '  </div>',
    '  <pre id="out" class="bg-light border rounded p-2">Ready.</pre>',
    '</div>',
  ].join('\\n'))

  const out = document.getElementById('out')
  const setOut = (text) => { if (out) out.textContent = String(text) }

  const readLoc = () => {
    const label = (document.getElementById('label')?.value || '').trim()
    const lat = Number((document.getElementById('lat')?.value || '').trim())
    const lon = Number((document.getElementById('lon')?.value || '').trim())
    return { label: label || 'Custom', lat, lon }
  }

  document.getElementById('save')?.addEventListener('click', async () => {
    const nextLoc = readLoc()
    await kindredly.refState.set('location', nextLoc, { scope: 'user', namespace: NAMESPACE })
    setOut('Saved location to Ref State.')
  })

  document.getElementById('fetch')?.addEventListener('click', async () => {
    const nextLoc = readLoc()
    if (!Number.isFinite(nextLoc.lat) || !Number.isFinite(nextLoc.lon)) {
      setOut('Please enter valid numbers for lat/lon.')
      return
    }

    setOut('Loading...')
    const url = 'https://api.open-meteo.com/v1/forecast'
      + '?latitude=' + encodeURIComponent(String(nextLoc.lat))
      + '&longitude=' + encodeURIComponent(String(nextLoc.lon))
      + '&current=temperature_2m,wind_speed_10m'
      + '&timezone=auto'
    const res = await kindredly.net.fetchJson(url, { timeoutMs: 8000 })
    if (!res.ok) {
      throw new Error('HTTP ' + String(res.status))
    }
    setOut(JSON.stringify(res.json?.current || res.json, null, 2))
  })
})().catch(err => {
  console.error(err)
  const app = document.getElementById('app')
  if (app) app.textContent = String(err?.message || err)
})
`,le=`// Swear Jar demo app (simplified + reliable)
// - Renders immediately
// - Uses kindredly.refState for local persistence (no prompts)

(() => {
  const NAMESPACE = 'swearJar'
  const app = document.getElementById('app')
  if (!app) return

  app.innerHTML =
    '<div>'
    + '<h3>Swear Jar</h3>'
    + '<p>Simple counter with optional Ref State persistence.</p>'
    + '<p id="sjStatus"><small>Loading…</small></p>'
    + '<p>Count: <strong id="sjCount">0</strong> <span id="sjFace" aria-hidden="true">🙂</span></p>'
    + '<p>'
    + '  <button id="sjAdd" type="button">Add +1</button>'
    + '  <button id="sjReset" type="button">Reset</button>'
    + '</p>'
    + '<hr />'
    + '<p><small>Tip: if Ref State permission is denied, the counter still works locally.</small></p>'
    + '</div>'

  let count = 0
  const countEl = document.getElementById('sjCount')
  const faceEl = document.getElementById('sjFace')
  const statusEl = document.getElementById('sjStatus')

  const setStatus = (t) => { if (statusEl) statusEl.textContent = String(t || '') }
  const render = () => {
    if (countEl) countEl.textContent = String(count)
    if (faceEl) faceEl.textContent = '😮'
    setTimeout(() => { if (faceEl) faceEl.textContent = '🙂' }, 450)
  }

  const tryPersist = async () => {
    try {
      await kindredly.refState.set('count', count, { scope: 'user', namespace: NAMESPACE })
      setStatus('Saved.')
    } catch (e) {
      console.warn('refState.set failed:', e)
      setStatus('Not saved (error)')
    }
  }

  document.getElementById('sjAdd')?.addEventListener('click', async () => {
    count += 1
    render()
    await tryPersist()
  })

  document.getElementById('sjReset')?.addEventListener('click', async () => {
    count = 0
    render()
    await tryPersist()
  })

  // Load saved value in background
  setStatus('Loading saved count…')
  Promise.resolve()
    .then(async () => {
      const stored = await kindredly.refState.get('count', { scope: 'user', namespace: NAMESPACE })
      if (typeof stored === 'number' && Number.isFinite(stored)) count = stored
      render()
      setStatus('Ready.')
    })
    .catch((e) => {
      console.warn('refState.get failed:', e)
      render()
      setStatus('Ready (failed to load saved state).')
    })
})()
`,de=`// Hello demo app (minimal sanity check)
// - No Ref State, no Net API

(() => {
  const app = document.getElementById('app')
  if (!app) return

  app.innerHTML =
    '<div class="p-3">'
    + '<div class="fw-bold mb-2">Hello from Kindredly Apps</div>'
    + '<div class="text-muted mb-3">If you can see this, the sandbox compiled + ran your code.</div>'
    + '<button id="btn" type="button" class="btn btn-primary btn-sm">Click me</button>'
    + '<span class="ms-2">Count: <strong id="count">0</strong></span>'
    + '</div>'

  let count = 0
  const countEl = document.getElementById('count')
  document.getElementById('btn')?.addEventListener('click', () => {
    count += 1
    if (countEl) countEl.textContent = String(count)
  })
})()
`,ce=`// Counter demo app (local state only)
(() => {
  const app = document.getElementById('app')
  if (!app) return
  app.innerHTML =
    '<div>'
    + '<h3>Counter</h3>'
    + '<p>Local state only (no host APIs).</p>'
    + '<p>Count: <strong id="c">0</strong></p>'
    + '<p><button id="inc" type="button">+1</button> <button id="dec" type="button">-1</button></p>'
    + '</div>'
  let n = 0
  const el = document.getElementById('c')
  const render = () => { if (el) el.textContent = String(n) }
  document.getElementById('inc')?.addEventListener('click', () => { n += 1; render() })
  document.getElementById('dec')?.addEventListener('click', () => { n -= 1; render() })
  render()
})()
`,pe=`// Ref State KV demo (tests persistence)
(async () => {
  const app = document.getElementById('app')
  if (!app) return
  const ns = 'testKV'

  app.innerHTML =
    '<div>'
    + '<h3>Ref State KV</h3>'
    + '<p><small>This app reads/writes a single key in Ref State.</small></p>'
    + '<p>Status: <span id="st">Idle</span></p>'
    + '<p><label>Key <input id="k" value="hello" /></label></p>'
    + '<p><label>Value <input id="v" value="world" /></label></p>'
    + '<p><button id="load" type="button">Load</button> <button id="save" type="button">Save</button></p>'
    + '<pre id="out"></pre>'
    + '</div>'

  const st = (t) => { const el = document.getElementById('st'); if (el) el.textContent = String(t) }
  const out = (t) => { const el = document.getElementById('out'); if (el) el.textContent = String(t || '') }
  const getKey = () => (document.getElementById('k')?.value || 'hello')
  const getVal = () => (document.getElementById('v')?.value || '')

  document.getElementById('load')?.addEventListener('click', async () => {
    st('Loading…')
    try {
      const v = await kindredly.refState.get(getKey(), { scope: 'user', namespace: ns })
      out(JSON.stringify(v, null, 2))
      st('Loaded')
    } catch (e) {
      console.warn(e)
      out(String(e?.message || e))
      st('Failed')
    }
  })

  document.getElementById('save')?.addEventListener('click', async () => {
    st('Saving…')
    try {
      await kindredly.refState.set(getKey(), getVal(), { scope: 'user', namespace: ns })
      st('Saved')
    } catch (e) {
      console.warn(e)
      out(String(e?.message || e))
      st('Failed')
    }
  })
})().catch(e => console.error(e))
`,he=`// Net fetchJson demo (tests hostname permission + networking)
(async () => {
  const app = document.getElementById('app')
  if (!app) return

  app.innerHTML =
    '<div>'
    + '<h3>Net fetchJson</h3>'
    + '<p><small>Fetches JSON from a URL via kindredly.net.fetchJson.</small></p>'
    + '<p><label>URL <input id="u" value="https://api.github.com/zen" /></label></p>'
    + '<p><button id="go" type="button">Fetch</button></p>'
    + '<pre id="out"></pre>'
    + '</div>'

  const out = (t) => { const el = document.getElementById('out'); if (el) el.textContent = String(t || '') }
  document.getElementById('go')?.addEventListener('click', async () => {
    out('Loading…')
    const url = String(document.getElementById('u')?.value || '')
    try {
      const res = await kindredly.net.fetchJson(url, { timeoutMs: 8000 })
      out(JSON.stringify(res, null, 2))
    } catch (e) {
      console.warn(e)
      out(String(e?.message || e))
    }
  })
})().catch(e => console.error(e))
`,ue=`// Timer demo app (no host APIs)
(() => {
  const app = document.getElementById('app')
  if (!app) return
  app.innerHTML = '<div><h3>Timer</h3><p>Seconds: <strong id="t">0</strong></p><p><button id="stop" type="button">Stop</button></p></div>'
  const tEl = document.getElementById('t')
  let s = 0
  const id = setInterval(() => {
    s += 1
    if (tEl) tEl.textContent = String(s)
  }, 1000)
  document.getElementById('stop')?.addEventListener('click', () => {
    clearInterval(id)
  })
})()
`,me=`// Console demo app (verifies sandbox-console bridge)
(() => {
  const app = document.getElementById('app')
  if (!app) return
  app.innerHTML = '<div><h3>Console Test</h3><p>Open DevTools console; this app logs a few messages.</p><p><button id="log" type="button">Log now</button></p></div>'
  console.log('console-test: log')
  console.warn('console-test: warn')
  console.error('console-test: error (expected)')
  document.getElementById('log')?.addEventListener('click', () => {
    console.log('console-test: button clicked at', new Date().toISOString())
  })
})()
`,fe=`// Walk Tracker demo (kindredly.location + refState; location apps have NO internet)
(async () => {
  const app = document.getElementById('app')
  if (!app) return
  app.innerHTML = [
    '<div class="knd-card">',
    '  <h3><knd-icon name="geo-alt-fill" size="20"></knd-icon> Walk Tracker</h3>',
    '  <p>Distance: <strong id="dist">0</strong> m &middot; Points: <span id="count">0</span></p>',
    '  <p id="status" class="knd-muted">Press Start, then walk.</p>',
    '  <p><button id="toggle" type="button">Start</button> <button id="reset" type="button" class="secondary">Reset</button></p>',
    '</div>',
  ].join('')

  const NS = 'walktracker'
  let points = (await kindredly.refState.get('points', { namespace: NS })) || []
  let timerId = null
  let sampling = false

  const distanceM = (a, b) => {
    const R = 6371000, toRad = (d) => d * Math.PI / 180
    const dLat = toRad(b.lat - a.lat), dLon = toRad(b.lon - a.lon)
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2
    return 2 * R * Math.asin(Math.sqrt(s))
  }
  const totalM = () => points.reduce((sum, p, i) => (i ? sum + distanceM(points[i - 1], p) : 0), 0)
  const status = (t) => { const el = document.getElementById('status'); if (el) el.textContent = t }
  const render = () => {
    const d = document.getElementById('dist'); if (d) d.textContent = String(Math.round(totalM()))
    const c = document.getElementById('count'); if (c) c.textContent = String(points.length)
  }

  // Stop the timer, not just this tick. A permission answer is not a transient failure:
  // polling through it re-asks forever and keeps pestering the guardian.
  const stopTracking = (message) => {
    if (timerId) { clearInterval(timerId); timerId = null }
    const btn = document.getElementById('toggle')
    if (btn) btn.textContent = 'Start'
    if (message) status(message)
  }

  const sample = async () => {
    if (sampling) return // a fix can take longer than the 10s tick — never overlap requests
    sampling = true
    try {
      const pos = await kindredly.location.get({ timeoutMs: 15000 })
      points.push({ lat: pos.lat, lon: pos.lon, t: pos.timestamp })
      await kindredly.refState.set('points', points, { namespace: NS })
      status('Tracking… accuracy ' + (pos.accuracyM ?? '?') + 'm')
      render()
    } catch (e) {
      const msg = String(e?.message || e)
      if (msg.includes('E_GUARDIAN_APPROVAL_PENDING')) stopTracking('Waiting for a guardian to allow location. Press Start once they do.')
      else if (msg.includes('E_PERMISSION_DENIED')) stopTracking('Location is not allowed for this app.')
      else status('No fix yet — still trying.')
    } finally {
      sampling = false
    }
  }

  document.getElementById('toggle')?.addEventListener('click', (ev) => {
    if (timerId) { stopTracking('Paused.'); return }
    ev.currentTarget.textContent = 'Stop'
    status('Getting a fix…')
    sample()
    timerId = setInterval(sample, 10000)
  })
  document.getElementById('reset')?.addEventListener('click', async () => {
    stopTracking() // the status below says "press Start", so actually stop
    points = []
    await kindredly.refState.set('points', points, { namespace: NS })
    render(); status('Cleared. Press Start to begin.')
  })

  render()
})().catch(e => console.error(e))
`,ge=`// Photo Journal demo (kindredly.capture + refState)
(async () => {
  const app = document.getElementById('app')
  if (!app) return
  app.innerHTML = [
    '<div class="knd-card">',
    '  <h3><knd-icon name="camera-fill" size="20"></knd-icon> Photo Journal</h3>',
    '  <p id="status" class="knd-muted">Keep your latest three photos.</p>',
    '  <p><button id="snap" type="button">Take a photo</button></p>',
    '  <div id="shots" style="display:flex; gap:8px; flex-wrap:wrap;"></div>',
    '</div>',
  ].join('')

  const NS = 'photojournal'
  let shots = (await kindredly.refState.get('shots', { namespace: NS })) || []
  const status = (t) => { const el = document.getElementById('status'); if (el) el.textContent = t }
  const render = () => {
    const wrap = document.getElementById('shots')
    if (!wrap) return
    wrap.innerHTML = ''
    for (const s of shots) {
      const img = document.createElement('img')
      img.src = s.dataUrl
      img.alt = 'Journal photo'
      img.style.width = '30%'
      img.style.borderRadius = '8px'
      wrap.appendChild(img)
    }
  }

  document.getElementById('snap')?.addEventListener('click', async () => {
    status('Camera open…')
    try {
      const shot = await kindredly.capture.photo()
      shots = [{ dataUrl: shot.dataUrl, t: Date.now() }, ...shots].slice(0, 3) // data URLs are big — keep few
      await kindredly.refState.set('shots', shots, { namespace: NS })
      status('Saved.')
      render()
    } catch (e) {
      const msg = String(e?.message || e)
      if (msg.includes('E_CAPTURE_CANCELLED')) status('No photo taken.')
      else if (msg.includes('E_GUARDIAN_APPROVAL_PENDING')) status('Waiting for a guardian to allow the camera.')
      else if (msg.includes('E_PERMISSION_DENIED')) status('The camera is not allowed for this app.')
      else status('Could not take a photo.')
    }
  })

  render()
})().catch(e => console.error(e))
`,Re={weather:ie,swearJar:le,hello:de,counter:ce,refStateKV:pe,netFetch:he,timer:ue,console:me,walkTracker:fe,photoJournal:ge},ke=`// Starter tracker: add, check off and remove items. Saved with useStore.
import { useState } from 'react'
import {
  mount, Page, Section, Input, Button, IconButton, List, ListItem, EmptyState, Loading, Badge, useStore, uid,
} from '@kindredly/ui'

type Item = { id: string; text: string; done: boolean }

function App() {
  // Shown at once from the defaults; the saved list replaces them when it arrives (\`loaded\`).
  const [data, setData, { loaded }] = useStore('tracker', { items: [] as Item[] })
  const [text, setText] = useState('')

  function add(e: { preventDefault(): void }) {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    setData((d) => ({ items: [...d.items, { id: uid(), text: value, done: false }] }))
    setText('')
  }
  const toggle = (id: string) =>
    setData((d) => ({ items: d.items.map((it) => (it.id === id ? { ...it, done: !it.done } : it)) }))
  const remove = (id: string) => setData((d) => ({ items: d.items.filter((it) => it.id !== id) }))

  const left = data.items.filter((it) => !it.done).length

  return (
    <Page>
      <form onSubmit={add} className="flex gap-2">
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add an item" aria-label="New item" autoComplete="off" />
        <Button type="submit" icon="plus-lg">Add</Button>
      </form>

      {!loaded ? (
        <Loading />
      ) : data.items.length === 0 ? (
        <EmptyState icon="check2-square" title="Nothing here yet" description="Add your first item above." />
      ) : (
        <Section title="Items" action={<Badge variant="secondary">{left} left</Badge>}>
          <List>
            {data.items.map((item) => (
              <ListItem
                key={item.id}
                title={item.text}
                muted={item.done}
                leading={
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() => toggle(item.id)}
                    aria-label={'Done: ' + item.text}
                    className="size-5 cursor-pointer accent-primary"
                  />
                }
                trailing={<IconButton icon="trash" label={'Remove ' + item.text} onClick={() => remove(item.id)} />}
              />
            ))}
          </List>
        </Section>
      )}
    </Page>
  )
}

mount(<App />)
`,ye=`// Starter viewer: look up a topic and show its summary (Wikipedia).
import { useState } from 'react'
import { mount, Page, Card, CardHeader, CardTitle, Input, Button, EmptyState, Loading } from '@kindredly/ui'

type Summary = { title: string; extract: string; thumbnail?: { source: string } }
type View =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; summary: Summary }

function App() {
  const [topic, setTopic] = useState('')
  const [view, setView] = useState<View>({ kind: 'idle' })

  async function lookUp(e: { preventDefault(): void }) {
    e.preventDefault()
    const q = topic.trim()
    if (!q) return
    setView({ kind: 'loading' })
    try {
      // fetch goes through Kindredly, which asks the person before an app reaches a new website.
      const res = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(q))
      if (!res.ok) {
        setView({ kind: 'error', message: res.status === 404 ? 'No article by that name. Try another word.' : 'Wikipedia did not answer.' })
        return
      }
      setView({ kind: 'done', summary: await res.json() })
    } catch {
      setView({ kind: 'error', message: 'Could not reach Wikipedia.' })
    }
  }

  return (
    <Page>
      <form onSubmit={lookUp} className="flex gap-2">
        <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="A topic, like Saturn" aria-label="Topic" />
        <Button type="submit" icon="search" loading={view.kind === 'loading'}>Look up</Button>
      </form>

      {view.kind === 'idle' && <EmptyState icon="search" title="Look something up" description="Type a topic to read a short summary." />}
      {view.kind === 'loading' && <Loading label="Looking it up…" />}
      {view.kind === 'error' && <EmptyState icon="question-circle" title="Nothing to show" description={view.message} />}
      {view.kind === 'done' && (
        <Card>
          {view.summary.thumbnail && (
            <img src={view.summary.thumbnail.source} alt="" className="aspect-video w-full rounded-lg bg-muted object-cover" />
          )}
          <CardHeader>
            <CardTitle className="text-lg">{view.summary.title}</CardTitle>
          </CardHeader>
          <p className="text-sm leading-relaxed text-foreground">{view.summary.extract}</p>
        </Card>
      )}
    </Page>
  )
}

mount(<App />)
`,be=`// Starter drawing pad: draw with a finger or the mouse, pick a colour, clear.
import { useEffect, useRef, useState } from 'react'
import { mount, Page, Row, Button, cn } from '@kindredly/ui'

// Ink colours are content, so they are literal; the paper is white in every theme for the same reason.
const COLORS = ['#2563eb', '#dc2626', '#f59e0b', '#16a34a', '#7c3aed', '#111827']

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [color, setColor] = useState(COLORS[0])
  const colorRef = useRef(color)
  colorRef.current = color

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    // The drawing buffer follows the element's real size and the screen's pixel density, so a
    // line is sharp and lands under the finger on any screen.
    const fit = () => {
      const box = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(box.width * dpr)
      canvas.height = Math.round(box.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 4
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(canvas)

    let drawing = false
    const at = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      return [e.clientX - box.left, e.clientY - box.top]
    }
    const down = (e: PointerEvent) => {
      drawing = true
      canvas.setPointerCapture(e.pointerId)
      const [x, y] = at(e)
      ctx.beginPath()
      ctx.moveTo(x, y)
    }
    const move = (e: PointerEvent) => {
      if (!drawing) return
      const [x, y] = at(e)
      ctx.strokeStyle = colorRef.current
      ctx.lineTo(x, y)
      ctx.stroke()
    }
    const up = () => { drawing = false }
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
    return () => {
      observer.disconnect()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
    }
  }, [])

  const clear = () => {
    const canvas = canvasRef.current
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
  }

  return (
    <Page width="wide">
      <Row justify="between">
        <div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={c === color}
              aria-label={'Colour ' + c}
              onClick={() => setColor(c)}
              className={cn(
                'size-9 cursor-pointer rounded-full border-2 border-card shadow-sm ring-2 ring-transparent ring-offset-2 ring-offset-background transition pointer-coarse:size-11',
                c === color && 'ring-ring',
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <Button variant="outline" icon="eraser-fill" onClick={clear}>Clear</Button>
      </Row>
      <canvas ref={canvasRef} className="aspect-[4/3] max-h-[70dvh] w-full touch-none rounded-xl border border-border bg-white shadow-xs" />
    </Page>
  )
}

mount(<App />)
`,we=`// Starter game (Kaboom). Arrows or the on-screen pads move the square; collect the dots.
// A game is canvas, not React: knd.game builds a canvas that fits a phone and is centred on a
// computer. width/height are the GAME's coordinates. The wrapper gives it the page's margins.
const page = document.createElement('main')
page.className = 'mx-auto w-full max-w-3xl p-4 sm:p-6'
document.getElementById('app')?.append(page)
const k = knd.game({ root: page, width: 640, height: 400, background: [24, 26, 36] })

const SPEED = 240
const player = k.add([k.rect(28, 28), k.pos(k.width() / 2, k.height() / 2), k.color(91, 140, 255), k.area(), 'player'])

let score = 0
const scoreLabel = k.add([k.text('Score: 0', { size: 20 }), k.pos(12, 12)])

function spawnDot() {
  k.add([k.circle(8), k.pos(k.rand(30, k.width() - 30), k.rand(50, k.height() - 30)), k.color(255, 208, 80), k.area(), 'dot'])
}
spawnDot()

// A phone has no arrow keys: the keys and the on-screen pads both set the same held flags.
const held = { left: false, right: false, up: false, down: false }
function pad(label: string, dir: keyof typeof held) {
  const btn = document.createElement('button')
  btn.className = 'knd-pad'
  btn.textContent = label
  btn.setAttribute('aria-label', dir)
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); held[dir] = true })
  const release = () => { held[dir] = false }
  btn.addEventListener('pointerup', release)
  btn.addEventListener('pointercancel', release)
  btn.addEventListener('pointerleave', release)
  return btn
}
// k.overlay sits over the canvas; appending to #app would put the pads below the game.
k.overlay.append(pad('◀', 'left'), pad('▶', 'right'))

k.onKeyDown('left', () => { held.left = true })
k.onKeyDown('right', () => { held.right = true })
k.onKeyDown('up', () => { held.up = true })
k.onKeyDown('down', () => { held.down = true })
k.onKeyRelease(() => { held.left = held.right = held.up = held.down = false })

k.onUpdate(() => {
  if (held.left) player.move(-SPEED, 0)
  if (held.right) player.move(SPEED, 0)
  if (held.up) player.move(0, -SPEED)
  if (held.down) player.move(0, SPEED)
  player.pos.x = Math.max(0, Math.min(k.width() - 28, player.pos.x))
  player.pos.y = Math.max(0, Math.min(k.height() - 28, player.pos.y))
})

player.onCollide('dot', (dot) => {
  k.destroy(dot)
  score += 1
  scoreLabel.text = 'Score: ' + score
  spawnDot()
})
`,ve=[{id:"game",filename:"run.js",code:we},{id:"tool",filename:"run.js",code:ke},{id:"content",filename:"run.js",code:ye},{id:"creative",filename:"run.js",code:be}],w=[{id:"default",label:"Default",css:""},{id:"playful",label:"Playful",css:["#app { --pico-border-radius: 1rem; }","#app h1, #app h2, #app h3 { color: var(--knd-accent); }","#app button { border-radius: 999px; font-weight: 700; }","#app article { border: 2px solid var(--knd-accent); border-radius: 1rem; box-shadow: 4px 4px 0 var(--knd-border); }"].join(`
`)},{id:"minimal",label:"Minimal",css:["#app { max-width: 42rem; margin: 0 auto; }","#app h1, #app h2, #app h3 { font-weight: 500; letter-spacing: -0.01em; }","#app article { border: 1px solid var(--knd-border); box-shadow: none; background: var(--knd-surface); color: var(--knd-text); }","#app button { border-radius: 0.25rem; }"].join(`
`)},{id:"retro",label:"Retro",css:["#app { font-family: 'Courier New', monospace; }","#app h1, #app h2, #app h3 { text-transform: uppercase; letter-spacing: 0.08em; }","#app article, #app button, #app input { border: 2px solid var(--knd-text); border-radius: 0; }","#app article { background: var(--knd-surface); color: var(--knd-text); box-shadow: 4px 4px 0 var(--knd-text); }"].join(`
`)}];function Se(e){return w.find(t=>t.id===e)||w[0]}const xe=[{id:"game",label:"Game",icon:"controller",blurb:"Arcade-style games with Kaboom.js",packText:String(P),packTextV2:String(O),scaffoldId:"game"},{id:"tool",label:"Tool",icon:"check2-square",blurb:"Trackers, lists, counters, planners",packText:String(I),packTextV2:String(M),scaffoldId:"tool"},{id:"content",label:"Viewer",icon:"journal-text",blurb:"Look up and display content from the web",packText:String(N),packTextV2:String(_),scaffoldId:"content"},{id:"creative",label:"Creative",icon:"palette",blurb:"Drawing and creative canvas apps",packText:String(R),packTextV2:String(B),scaffoldId:"creative"}],Ee=String(D),Ae=String(j),h=[1,2],A=[{id:"refstate",title:"Ref State API",oneLiner:"local persistence, no prompts",text:String(H),runtimes:h},{id:"sharedrefstate",title:"Shared Ref State API",oneLiner:"server-backed persistence, syncs, permissioned",text:String(U),runtimes:h},{id:"net",title:"Network API",oneLiner:"fetch(); weather needs no permission, other sites ask per host and per read/write",text:String(K),runtimes:h},{id:"files",title:"Files API",oneLiner:"read this app's attachments",text:String(F),runtimes:h},{id:"theming",title:"Theming",oneLiner:"full --knd-* token table and light/dark rules",text:String(V),runtimes:[1]},{id:"icons",title:"Icon set",oneLiner:"built-in SVG icons and the complete name list",text:String(z),runtimes:h},{id:"ui-kit",title:"UI kit",oneLiner:"knd-* CSS classes for cards, layout, buttons, chips",text:String(G),runtimes:[1]},{id:"ui-design",title:"UI design rules",oneLiner:"what a finished app looks like; the mistakes to avoid",text:String($),runtimes:[1]},{id:"storage",title:"Storage guide",oneLiner:"refState vs sharedRefState, and why not localStorage",text:String(q),runtimes:[1]},{id:"kaboom-patterns",title:"Kaboom.js patterns",oneLiner:"game objects, input, collisions, scenes",text:String(J),runtimes:h},{id:"alpine-patterns",title:"Alpine.js patterns",oneLiner:"reactive forms and widgets",text:String(W),runtimes:[1]},{id:"location",title:"Location API",oneLiner:"device position; guardian-gated for kids; no-internet rule",text:String(Y),runtimes:h},{id:"capture",title:"Capture API",oneLiner:"photo capture via the host camera screen",text:String(X),runtimes:h},{id:"ui",title:"@kindredly/ui components",oneLiner:"every kit component and its props, useStore",text:String(Q),runtimes:[2]},{id:"ui-patterns",title:"Kit patterns",oneLiner:"saved data, add forms, confirm in a Sheet, settings, timers",text:String(Z),runtimes:[2]},{id:"tailwind",title:"Tailwind styling",oneLiner:"theme colour classes, layout, type; what breaks dark mode",text:String(ee),runtimes:[2]}];function T(e){return e&&xe.find(t=>t.id===e)||null}function De(e,t=1){const n=T(e);return t===2?(n==null?void 0:n.packTextV2)||Ae:(n==null?void 0:n.packText)||Ee}function v(e){const t=String(e||"").trim().toLowerCase();return A.find(n=>n.id===t)||null}function Oe(e){const t=[...Array.isArray(e==null?void 0:e.sections)?e.sections:[],...String((e==null?void 0:e.section)??"").split(",")].map(a=>String(a??"").trim().toLowerCase()).filter(Boolean),n=[...new Set(t)];return{found:n.map(a=>v(a)).filter(a=>!!a),unknown:n.filter(a=>!v(a))}}function Me(e){return e.length===1?e[0].text:e.map(t=>`## ${t.title}

${t.text}`).join(`

`)}function _e(e){return A.filter(t=>!e||t.runtimes.includes(e)).map(t=>t.id)}function Be(e,t,n=1){const a=T(e);if(!a)return[];if(n===2){const d=ve.find(r=>r.id===a.scaffoldId);return d?[{filename:d.filename,code:d.code}]:[]}const o=re.find(d=>d.id===a.scaffoldId);if(!o)return[];const l=Se(t),c=o.code.replace(te,JSON.stringify(l.css));return[{filename:o.filename,code:c}]}const S=["click","type","press","select","expect","expectnot","wait","restart"],x=20,je="Test the app: use it the way a person would, and fix anything that doesn't work.",Te=["expect","expectnot"];function E(e){if(e==null)return;const t=String(e);return t.length?t.slice(0,300):void 0}function He(e){const t=Array.isArray(e)?e:null;if(!t||t.length===0)return{ok:!1,steps:[],error:'useapp needs steps, e.g. { "steps": [{ "action": "type", "target": "Item", "text": "Milk" }, { "action": "click", "target": "Add" }, { "action": "expect", "text": "Milk" }] }.'};if(t.length>x)return{ok:!1,steps:[],error:`Too many steps (${t.length}). Send at most ${x} per useapp call.`};const n={tap:"click",press_button:"click",toggle:"click",fill:"type",input:"type","enter text":"type",key:"press",keypress:"press",choose:"select",pick:"select",see:"expect",assert:"expect","expect text":"expect","expect not":"expectnot",expect_not:"expectnot",notsee:"expectnot",absent:"expectnot",sleep:"wait",pause:"wait",reload:"restart",reopen:"restart"},a=[];for(let o=0;o<t.length;o++){const l=t[o];if(!l||typeof l!="object")return{ok:!1,steps:[],error:`Step ${o+1} is not an object.`};const c=String(l.action??l.do??"").trim().toLowerCase(),d=S.includes(c)?c:n[c];if(!d)return{ok:!1,steps:[],error:`Step ${o+1} has action "${c}". Use one of: ${S.join(", ")}.`};const r={action:d},m=E(l.target),p=l.text??l.value,f=p==null?void 0:String(p).slice(0,300),s=E(l.key),u=Number(l.ms);if(m!==void 0&&(r.target=m),f!==void 0&&(r.text=f),s!==void 0&&(r.key=s),Number.isFinite(u)&&u>0&&(r.ms=Math.min(5e3,Math.round(u))),d==="click"&&!r.target&&!r.text)return{ok:!1,steps:[],error:`Step ${o+1} (click) needs a target: the words on the button or text to click.`};if(Te.includes(d)&&!r.text)if(r.target)r.text=r.target;else return{ok:!1,steps:[],error:`Step ${o+1} (${d}) needs text to look for.`};if(d==="type"&&r.text===void 0)return{ok:!1,steps:[],error:`Step ${o+1} (type) needs text to type.`};if(d==="press"&&!r.key&&!r.text)return{ok:!1,steps:[],error:`Step ${o+1} (press) needs a key, e.g. "Enter".`};if(d==="select"&&!r.text)return{ok:!1,steps:[],error:`Step ${o+1} (select) needs text: the option to choose.`};a.push(r)}return{ok:!0,steps:a,error:""}}function Le(e){const t=n=>`“${String(n??"").slice(0,40)}”`;switch(e.action){case"click":return`click ${t(e.target??e.text)}`;case"type":return e.text?e.target?`type ${t(e.text)} into ${t(e.target)}`:`type ${t(e.text)}`:e.target?`clear ${t(e.target)}`:"clear the field";case"press":return`press ${e.key??e.text}${e.target?` on ${t(e.target)}`:""}${e.ms?` for ${e.ms} ms`:""}`;case"select":return`choose ${t(e.text)}${e.target?` in ${t(e.target)}`:""}`;case"expect":return`expect ${t(e.text)}`;case"expectnot":return`expect ${t(e.text)} to be gone`;case"wait":return`wait ${e.ms??500} ms`;case"restart":return"close and reopen the app"}}function Ue(e){var t;return 6e3+(e.ms??0)+(((t=e.text)==null?void 0:t.length)??0)*40}function L(e){return((e==null?void 0:e.errors)||[]).map(t=>String((t==null?void 0:t.message)||"Unknown error")).filter(Boolean)}function Ce(e,t){if(!e||!e.attempted)return{attempted:!1,reason:(e==null?void 0:e.reason)||"the probe did not run",problems:[]};const n=String(e.clicked||"the main button"),a=[],o=[...e.threw?[e.threw]:[],...t];return o.length&&a.push(`Pressing “${n}” raised an error: ${o[0]}`),e.injectedHtml&&a.push("What was typed came back as HTML: the app puts user input into innerHTML without escaping it. Escape it, or set it with textContent."),e.keepsFocus===!1&&a.push(`Typing into a field: ${e.focusDetail||"the field lost the caret"}. Render with knd.paint, which keeps the caret.`),e.clearedFields&&a.push(`${e.clearedFields}: the app redraws the form on every keystroke, so a person loses what they already typed. Redraw only the part that changed, or keep the typed values in state.`),{attempted:!0,pressed:n,filled:e.filled??0,problems:a,...e.changed===!1&&o.length===0&&!e.clearedFields?{didNothing:!0}:{}}}async function Ke(e,t,n={}){var o,l,c,d,r,m;const a={run:null,started:!1,afterStart:[],probe:null,steps:[],failedAt:null,cancelled:!1,notRun:0,total:t.length,blocked:[],screen:null};try{(o=n.onProgress)==null||o.call(n,"Starting the app…");const p=await e.start();if(a.run=p,a.screen=(p==null?void 0:p.dom)??null,!p||p.timedOut||!p.success)return a.failedAt=0,a.notRun=t.length,a;a.started=!0,a.afterStart=await e.takeErrors();const f=()=>{var s;return(s=n.isCancelled)!=null&&s.call(n)?(a.cancelled=!0,!0):!1};if(n.probe&&!f()){(l=n.onProgress)==null||l.call(n,"Trying the main button…");const s=await e.step({action:"probe"});a.probe=s?Ce((c=s.result)==null?void 0:c.probe,await e.takeErrors()):{attempted:!0,problems:["The app stopped responding after its main button was pressed — something loops forever."]},s!=null&&s.dom&&(a.screen=s.dom)}for(let s=0;s<t.length;s++){if(f()){a.notRun=t.length-s;break}const u=t[s];(d=n.onProgress)==null||d.call(n,`Testing: step ${s+1} of ${t.length}…`);let g,k;if(u.action==="restart"){const i=await e.restart();i!=null&&i.dom&&(a.screen=i.dom),g=!!i&&!i.timedOut&&!!i.success;const C=L(i);k=g?void 0:!i||i.timedOut?"The app did not open again.":`The app raised an error while opening again: ${C[0]||"unknown"}`}else{const i=await e.step(u);i!=null&&i.dom&&(a.screen=i.dom),g=!!((r=i==null?void 0:i.result)!=null&&r.ok),k=i?((m=i.result)==null?void 0:m.note)||void 0:"The app stopped responding after this step — something loops forever or blocks the page."}const y=await e.takeErrors(),b=g&&y.length===0;if(a.steps.push({n:s+1,did:Le(u),ok:b,...k?{note:k}:{},...y.length?{errors:y.slice(0,3)}:{}}),!b){a.failedAt=s+1,a.notRun=t.length-s-1;break}}return a}finally{a.blocked=e.blocked(),await e.dispose()}}function Pe(e=new Date){return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`}function Ie(e){var t,n;if(e)return{text:e.textPreview??"",...(t=e.headings)!=null&&t.length?{headings:e.headings}:{},...(n=e.buttons)!=null&&n.length?{buttons:e.buttons}:{},...e.inputCount?{fields:e.inputCount}:{}}}const Ne="Sending data, location and the camera are switched off during a test, so errors from them are expected and not bugs.";function Fe(e){var a;const t=e.started&&e.failedAt===null&&e.afterStart.length===0&&!e.cancelled,n={success:t,today:Pe(),...e.afterStart.length?{errorsAfterStart:e.afterStart.slice(0,3)}:{},steps:e.steps,...e.notRun?{notRun:`${e.notRun} step${e.notRun===1?" was":"s were"} not run.`}:{},screen:Ie(e.screen),...e.blocked.length?{blocked:e.blocked,blockedNote:Ne}:{}};return e.started?{...n,note:t?"Every step passed. Nothing the test did was saved.":e.cancelled?"The test was stopped before it finished, so it proved nothing. Run useapp again.":"A step failed and the test stopped there. If the app is wrong, fix the app; if the step was wrong (a name that is not on screen), fix the step. Then run useapp again."}:{...n,startErrors:L(e.run).slice(0,5),...(a=e.run)!=null&&a.timedOut?{timedOut:!0}:{},note:"The app did not start, so no step ran. Fix what stops it starting (checkapp shows the same errors), then run useapp again."}}function Ve(e){if(e)return e.attempted?{pressed:e.pressed,filledFields:e.filled,problems:e.problems,...e.didNothing?{note:`Pressing “${e.pressed}” after filling every field changed nothing on screen. If that button should do something, test it with useapp.`}:{}}:{skipped:e.reason}}function ze(e){var l;if(!e||!Array.isArray(e.steps))return"";if(Array.isArray(e.startErrors)||e.timedOut)return"The app did not start";const t=e.steps,n=t.find(c=>!c.ok);if(!n){const c=`${t.length} step${t.length===1?"":"s"} passed`;return Array.isArray(e.errorsAfterStart)?`${c}, but the app raised an error after it started`:c}const a=((l=n.errors)==null?void 0:l[0])||n.note||"",o=a.length>120?`${a.slice(0,120)}…`:a;return`Step ${n.n} failed: ${n.did}${o?` — ${o}`:""}`}export{je as A,Re as D,x as M,Fe as a,xe as b,Me as c,Be as d,Ke as e,Ve as f,Ue as g,Pe as h,S as i,De as j,v as k,_e as l,He as p,Oe as r,ze as s};
