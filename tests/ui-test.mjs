import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = process.argv[2] ?? path.join(os.tmpdir(), 'academy-ui-test')
const SHOTS = path.join(OUT, 'shots')
fs.rmSync(SHOTS, { recursive: true, force: true })
fs.mkdirSync(SHOTS, { recursive: true })
fs.rmSync(path.join(OUT, 'browser-profile'), { recursive: true, force: true })
const APP = 'http://localhost:5173'
const API = 'http://localhost:3000/api'
const BROWSER = process.env.BROWSER ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const PASSWORD = 'Password123'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const results = []
function check(name, ok, info = '') {
  results.push({ name, ok: Boolean(ok) })
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${info !== '' ? ` — ${info}` : ''}`)
}

async function waitHttp(url, ms = 40000) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    try { if ((await fetch(url)).ok) return } catch { }
    await sleep(300)
  }
  throw new Error(`timeout ${url}`)
}

async function api(p, { method = 'GET', data, token } = {}) {
  const r = await fetch(API + p, {
    method,
    headers: { ...(data && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
    body: data && JSON.stringify(data),
  })
  return { status: r.status, body: r.status === 204 ? null : await r.json() }
}

const vite = spawn(process.execPath, [path.join(ROOT, 'frontend/node_modules/vite/bin/vite.js'), '--port', '5173', '--strictPort'], {
  cwd: path.join(ROOT, 'frontend'), stdio: 'ignore',
})
const browser = spawn(BROWSER, [
  '--headless=new', '--remote-debugging-port=9222', '--remote-allow-origins=*', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', `--user-data-dir=${path.join(OUT, 'browser-profile')}`, 'about:blank',
], { stdio: 'ignore' })

let ws
const pageErrors = []
const pending = new Map()
let seq = 0
const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
  const id = ++seq
  pending.set(id, { res, rej })
  ws.send(JSON.stringify({ id, method, params, ...(sessionId && { sessionId }) }))
})

function onEvent(msg) {
  if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails
    pageErrors.push(`exception: ${d.exception?.description ?? d.text}`)
  }
  if (msg.method === 'Runtime.consoleAPICalled' && (msg.params.type === 'error' || msg.params.type === 'warning')) {
    pageErrors.push(`console.${msg.params.type}: ${msg.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300)}`)
  }
  if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error' && !msg.params.entry.text.includes('Failed to load resource')) {
    pageErrors.push(`log: ${msg.params.entry.text}`)
  }
}

const HELPERS = `
const scope = () => document.querySelector('[role="dialog"]') ?? document;
const text = (el) => (el?.textContent ?? '').replace(/\\s+/g, ' ').trim();
const byLabel = (label, root = scope()) => {
  const l = [...root.querySelectorAll('label')].find((x) => text(x).replace(/\\s*\\*$/, '') === label);
  return l ? document.getElementById(l.htmlFor) : null;
};
const setValue = (el, value) => {
  if (!el) throw new Error('campo non trovato');
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
};
const button = (label, root = scope()) => [...root.querySelectorAll('button, a')].find((b) => text(b) === label);
const click = (label, root) => { const b = button(label, root); if (!b) throw new Error('pulsante non trovato: ' + label); b.click(); return true; };
const rows = () => document.querySelectorAll('tbody tr').length;
const alerts = () => [...document.querySelectorAll('[role="alert"], [role="status"]')].map(text).join(' | ');
const row = (...parts) => [...document.querySelectorAll('tbody tr')].find((r) => parts.every((p) => text(r).includes(p)));
const rowClick = (label, ...parts) => {
  const r = row(...parts);
  if (!r) throw new Error('riga non trovata: ' + parts.join(' + '));
  const b = [...r.querySelectorAll('button')].find((x) => text(x) === label);
  if (!b) throw new Error('pulsante ' + label + ' non trovato nella riga');
  b.click();
  return true;
};
const options = (select) => [...select.options].map((o) => o.text);
const dialogOpen = () => Boolean(document.querySelector('[role="dialog"]'));
`

let s
async function ev(expr) {
  const r = await s('Runtime.evaluate', { expression: `(async () => { ${HELPERS}; return (${expr}); })()`, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.split('\n')[0] ?? r.exceptionDetails.text)
  return r.result.value
}
async function waitFor(expr, ms = 15000) {
  const end = Date.now() + ms
  let last
  while (Date.now() < end) {
    try {
      last = await ev(expr)
      if (last) return last
    } catch (e) { last = e.message }
    await sleep(150)
  }
  throw new Error(`attesa scaduta: ${expr} (ultimo: ${JSON.stringify(last)})`)
}
async function goto(p) {
  await s('Page.navigate', { url: APP + p })
  await sleep(250)
  await waitFor(`document.readyState === 'complete' && !!document.getElementById('root').firstChild`)
}
let shotNo = 0
async function shot(name) {
  const { data } = await s('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(path.join(SHOTS, `${String(++shotNo).padStart(2, '0')}-${name}.png`), Buffer.from(data, 'base64'))
}
async function closeDialog() {
  await waitFor(`!dialogOpen()`, 5000).catch(() => {})
  await sleep(250)
}
async function uiLogin(email) {
  await goto('/login')
  await waitFor(`!!document.querySelector('input[name=email]')`)
  await ev(`setValue(document.querySelector('input[name=email]'), ${JSON.stringify(email)}) && setValue(document.querySelector('input[name=password]'), ${JSON.stringify(PASSWORD)})`)
  await ev(`click('Accedi')`)
  await waitFor(`location.pathname === '/app' && document.body.innerText.includes('Ciao ')`)
}
async function uiLogout() {
  await ev(`click('Esci')`)
  await waitFor(`location.pathname === '/login'`)
}
async function section(name, fn) {
  console.log(`\n== ${name}`)
  try {
    await fn()
  } catch (e) {
    check(`${name}: interrotto`, false, e.message)
    await shot(`errore-${name.replace(/\W+/g, '-')}`).catch(() => {})
  }
}

const newEmail = `prova.c2.${Date.now()}@academy.it`
let figmaBackup

try {
  await waitHttp(`${API}/health`)
  await waitHttp(APP)
  await waitHttp('http://127.0.0.1:9222/json/version')
  const { webSocketDebuggerUrl } = await (await fetch('http://127.0.0.1:9222/json/version')).json()
  ws = new WebSocket(webSocketDebuggerUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data)
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) rej(new Error(msg.error.message))
      else res(msg.result)
    } else if (msg.method) onEvent(msg)
  }
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  s = (method, params) => send(method, params, sessionId)
  await s('Page.enable')
  await s('Runtime.enable')
  await s('Log.enable')
  await s('Emulation.setDeviceMetricsOverride', { width: 1400, height: 950, deviceScaleFactor: 1, mobile: false })

  const docenteToken = (await api('/utenti/login', { method: 'POST', data: { email: 'laura.bianchi@academy.it', password: PASSWORD } })).body.token

  await section('Pubblico: login e registrazione', async () => {
    await goto('/')
    check('vetrina su /', await waitFor(`text(document.querySelector('h1')).includes('Impara a creare il web')`))
    check('vetrina: 10 immagini presenti', await ev(`Promise.all([...document.images].map((i) => fetch(i.src).then((r) => r.ok))).then((ok) => ok.length === 10 && ok.every(Boolean))`))
    check('vetrina: nessun segnaposto, video o link interno a vuoto', await ev(`!['[DATA]', '[PREZZO]', '[INDIRIZZO]', '[CITTÀ]', '[ORARI]'].some((p) => document.body.innerText.includes(p)) && !document.querySelector('video') && [...document.querySelectorAll('a[href^="#"]')].every((a) => document.getElementById(a.getAttribute('href').slice(1)))`))
    check('vetrina: Iscriviti porta alla registrazione', await ev(`button('Iscriviti').getAttribute('href') === '/register'`))
    await shot('vetrina')
    await ev(`click('Accedi')`)
    check('vetrina: Accedi porta al login', await waitFor(`location.pathname === '/login'`))
    await goto('/app')
    check('senza sessione /app porta al login', await waitFor(`location.pathname === '/login'`))
    await shot('login')
    await ev(`setValue(document.querySelector('input[name=email]'), 'giulia.verdi@academy.it') && setValue(document.querySelector('input[name=password]'), 'sbagliata1')`)
    await ev(`click('Accedi')`)
    const err = await waitFor(`alerts()`)
    check('password errata → messaggio', err.includes('Credenziali non valide'), err)
    await shot('login-errato')

    await ev(`click('Registrati')`)
    await waitFor(`location.pathname === '/register' && !!document.querySelector('input[name=nome]')`)
    await ev(`setValue(document.querySelector('input[name=nome]'), 'Prova') && setValue(document.querySelector('input[name=cognome]'), 'Collaudo') && setValue(document.querySelector('input[name=email]'), ${JSON.stringify(newEmail)}) && setValue(document.querySelector('input[name=password]'), ${JSON.stringify(PASSWORD)})`)
    await shot('registrazione')
    await ev(`click('Registrati')`)
    const ok = await waitFor(`location.pathname === '/login' && alerts()`)
    check('registrazione → login con conferma', ok.includes('Registrazione completata'), ok)

    await ev(`click('Registrati')`)
    await waitFor(`location.pathname === '/register' && !!document.querySelector('input[name=nome]')`)
    await ev(`setValue(document.querySelector('input[name=nome]'), 'Prova') && setValue(document.querySelector('input[name=cognome]'), 'Doppia') && setValue(document.querySelector('input[name=email]'), ${JSON.stringify(newEmail)}) && setValue(document.querySelector('input[name=password]'), ${JSON.stringify(PASSWORD)})`)
    await ev(`click('Registrati')`)
    const dup = await waitFor(`alerts()`)
    check('email già registrata → messaggio', dup.includes('Email già registrata'), dup)

    await uiLogin(newEmail)
    check('nuovo utente entra come studente', (await ev(`text(document.querySelector('nav'))`)).includes('Studente'))
    check('nuovo studente: contatori a zero', await waitFor(`text(document.querySelector('main')).includes('Da completare0')`))
    await uiLogout()
  })

  await section('Studente (Giulia Verdi)', async () => {
    await uiLogin('giulia.verdi@academy.it')
    const menu = await ev(`[...document.querySelectorAll('nav a')].map(text)`)
    check('menu studente: Home e I miei corsi', JSON.stringify(menu) === JSON.stringify(['Home', 'I miei corsi']), menu.join(', '))
    const home = await waitFor(`text(document.querySelector('main')).includes('Prossime scadenze') && text(document.querySelector('main'))`)
    check('dashboard: contatori 2 / 0 / 5', home.includes('Da completare2') && home.includes('Scaduti0') && home.includes('Completati5'))
    check('dashboard: prossime scadenze', await ev(`rows()`) === 2)
    await shot('studente-home')

    await goto('/app/i-miei-corsi')
    check('I miei corsi: 8 assegnazioni proprie', await waitFor(`rows() === 8`))
    check('colonne richieste', await ev(`['Corso','Categoria','Durata','Assegnato il','Scadenza','Completato il','Stato'].every((h) => text(document.querySelector('thead')).includes(h))`))
    await shot('studente-corsi')
    await ev(`setValue(byLabel('Stato'), 'completato')`)
    check('filtro stato completato → 5', await waitFor(`rows() === 5`))
    await ev(`setValue(byLabel('Stato'), '') && setValue(byLabel('Categoria'), '1')`)
    check('filtro categoria Programmazione → 2', await waitFor(`rows() === 2`))
    await ev(`click('Azzera filtri')`)
    await waitFor(`rows() === 8`)
    await ev(`setValue(byLabel('Scadenza dal'), '2027-01-01')`)
    check('filtro scadenza dal 2027-01-01 → 2', await waitFor(`rows() === 2`))
    await ev(`click('Azzera filtri')`)
    await waitFor(`rows() === 8`)

    await ev(`rowClick('Dettaglio', 'Introduzione al machine learning')`)
    const detail = await waitFor(`dialogOpen() && text(scope())`)
    check('dettaglio del corso', detail.includes('Regressione') && detail.includes('Scadenza') && detail.includes('24 ore'), detail.slice(0, 120))
    await shot('studente-dettaglio')
    await ev(`click('Chiudi')`)
    await closeDialog()

    const mine = (await api('/assegnazioni-corsi?studente=3&corso=8', { token: docenteToken })).body
    figmaBackup = mine.find((a) => a.stato === 'assegnato')
    await ev(`rowClick('Segna come completato', 'Figma per principianti')`)
    await waitFor(`dialogOpen() && text(scope()).includes('Stai per segnare')`)
    await shot('studente-conferma-completa')
    await ev(`click('Sì, completato')`)
    const done = await waitFor(`alerts()`)
    check('segna come completato', done.includes('Corso segnato come completato'), done)
    check('riga ora completata', await waitFor(`text(row('Figma per principianti')).includes('Completato')`))
    await shot('studente-completato')

    await goto('/app/corsi')
    check('studente su /app/corsi → riportato alla Home', await waitFor(`location.pathname === '/app'`))
    await goto('/app/statistiche')
    check('studente su /app/statistiche → riportato alla Home', await waitFor(`location.pathname === '/app'`))
    await uiLogout()
  })

  if (figmaBackup) {
    const r = await api(`/assegnazioni-corsi/${figmaBackup.id}`, {
      method: 'PUT', token: docenteToken,
      data: { dataAssegnazione: figmaBackup.dataAssegnazione, dataScadenza: figmaBackup.dataScadenza, stato: 'assegnato' },
    })
    check('(ripristino Figma di Giulia)', r.status === 200)
  }

  await section('Docente: catalogo corsi', async () => {
    await uiLogin('laura.bianchi@academy.it')
    const menu = await ev(`[...document.querySelectorAll('nav a')].map(text)`)
    check('menu docente', menu.join(',') === 'Home,Catalogo corsi,Assegnazioni,Studenti,Statistiche', menu.join(', '))
    await shot('docente-home')

    await goto('/app/corsi')
    check('catalogo: 13 corsi', await waitFor(`rows() === 13`))
    await shot('docente-corsi')
    await ev(`setValue(byLabel('Stato'), 'false')`)
    check('filtro non attivi → 2', await waitFor(`rows() === 2`))
    await ev(`setValue(byLabel('Stato'), '') && setValue(byLabel('Categoria'), '3')`)
    check('filtro categoria Design → 3', await waitFor(`rows() === 3`))
    await ev(`setValue(byLabel('Categoria'), '')`)
    await waitFor(`rows() === 13`)

    await ev(`click('Nuovo corso')`)
    await waitFor(`dialogOpen() && !!byLabel('Titolo')`)
    await ev(`setValue(byLabel('Titolo'), 'Corso di collaudo C2') && setValue(byLabel('Descrizione (facoltativa)'), 'Creato dal test') && setValue(byLabel('Categoria'), '1') && setValue(byLabel('Durata in ore'), '4.5')`)
    await ev(`byLabel('Corso obbligatorio').click(), true`)
    await shot('docente-nuovo-corso')
    await ev(`click('Salva corso')`)
    const created = await waitFor(`!dialogOpen() && alerts()`)
    check('crea corso', created.includes('Corso creato'), created)
    check('nuovo corso in tabella (4,5 ore, obbligatorio)', await waitFor(`rows() === 14 && text(row('Corso di collaudo C2').cells[2]) === '4,5' && text(row('Corso di collaudo C2')).includes('Sì')`))

    await ev(`rowClick('Modifica', 'Corso di collaudo C2')`)
    await waitFor(`dialogOpen() && byLabel('Titolo')?.value === 'Corso di collaudo C2'`)
    await ev(`setValue(byLabel('Durata in ore'), '6')`)
    await ev(`click('Salva corso')`)
    const edited = await waitFor(`!dialogOpen() && alerts()`)
    check('modifica corso', edited.includes('Corso modificato') && await waitFor(`text(row('Corso di collaudo C2').cells[2]) === '6'`), edited)

    await ev(`rowClick('Disattiva', 'Corso di collaudo C2')`)
    check('disattiva', await waitFor(`alerts().includes('disattivato') && text(row('Corso di collaudo C2')).includes('Non attivo')`))
    await ev(`rowClick('Attiva', 'Corso di collaudo C2')`)
    check('riattiva', await waitFor(`alerts().includes('attivato') && !text(row('Corso di collaudo C2')).includes('Non attivo')`))

    await ev(`rowClick('Elimina', 'Spagnolo base A1')`)
    await waitFor(`dialogOpen() && text(scope()).includes('Spagnolo base A1')`)
    await ev(`click('Elimina')`)
    const blocked = await waitFor(`!dialogOpen() && alerts()`)
    check('elimina corso con assegnazioni → bloccato', blocked.includes('assegnazioni collegate'), blocked)
    await shot('docente-corso-non-eliminabile')

    await ev(`rowClick('Elimina', 'Corso di collaudo C2')`)
    await waitFor(`dialogOpen()`)
    await ev(`click('Elimina')`)
    check('elimina corso senza assegnazioni', await waitFor(`!dialogOpen() && alerts().includes('eliminato') && rows() === 13`))
  })

  await section('Docente: assegnazioni', async () => {
    await goto('/app/assegnazioni')
    check('assegnazioni: 48', await waitFor(`rows() === 48`))
    check('colonna studente presente', await ev(`text(document.querySelector('thead')).includes('Studente')`))
    await shot('docente-assegnazioni')
    await ev(`setValue(byLabel('Studente'), '3')`)
    check('filtro studente Giulia → 8', await waitFor(`rows() === 8`))
    await ev(`setValue(byLabel('Studente'), '') && setValue(byLabel('Stato'), 'scaduto')`)
    check('filtro stato scaduto → 6', await waitFor(`rows() === 6 && [...document.querySelectorAll('tbody tr')].every((r) => text(r).includes('Scaduto'))`))
    await ev(`setValue(byLabel('Stato'), '') && setValue(byLabel('Corso'), '6')`)
    check('filtro corso', await waitFor(`rows() > 0 && [...document.querySelectorAll('tbody tr')].every((r) => text(r).includes('Introduzione al machine learning'))`))
    await ev(`setValue(byLabel('Corso'), '') && setValue(byLabel('Categoria'), '5')`)
    check('filtro categoria Lingue', await waitFor(`rows() > 0 && [...document.querySelectorAll('tbody tr')].every((r) => text(r).includes('Lingue'))`))
    await ev(`setValue(byLabel('Categoria'), '')`)
    await waitFor(`rows() === 48`)

    const all = (await api('/assegnazioni-corsi', { token: docenteToken })).body
    const courses = (await api('/corsi?attivo=true', { token: docenteToken })).body
    const sara = (await api('/utenti', { token: docenteToken })).body.find((u) => u.email === 'sara.colombo@academy.it')
    const course = courses.find((c) => !all.some((a) => a.corsoId === c.id && a.studenteId === sara.id && ['assegnato', 'scaduto'].includes(a.stato)))

    await ev(`click('Nuova assegnazione')`)
    await waitFor(`dialogOpen() && !!byLabel('Corso (solo corsi attivi)')`)
    const opts = await ev(`options(byLabel('Corso (solo corsi attivi)'))`)
    check('nel form solo corsi attivi', !opts.includes('Spagnolo base A1') && !opts.includes('Animazioni con Adobe Flash') && opts.length === 12, `${opts.length - 1} corsi`)
    await ev(`setValue(byLabel('Corso (solo corsi attivi)'), '${course.id}') && setValue(byLabel('Studente'), '${sara.id}') && setValue(byLabel('Scadenza'), '2027-06-30')`)
    await shot('docente-nuova-assegnazione')
    await ev(`click('Salva assegnazione')`)
    const assigned = await waitFor(`!dialogOpen() && alerts()`)
    check('assegna corso', assigned.includes('Corso assegnato'), `${course.titolo} → Sara`)
    check('nuova riga (49)', await waitFor(`rows() === 49`))

    await ev(`click('Nuova assegnazione')`)
    await waitFor(`dialogOpen() && !!byLabel('Corso (solo corsi attivi)')`)
    await ev(`setValue(byLabel('Corso (solo corsi attivi)'), '${course.id}') && setValue(byLabel('Studente'), '${sara.id}') && setValue(byLabel('Scadenza'), '2027-06-30')`)
    await ev(`click('Salva assegnazione')`)
    const dup = await waitFor(`text(scope().querySelector('[role="alert"]'))`)
    check('doppione aperto → errore nel form', dup.includes('già questo corso'), dup)
    await ev(`setValue(byLabel('Data di assegnazione'), '2027-01-10') && setValue(byLabel('Scadenza'), '2027-01-05')`)
    await ev(`byLabel('Scadenza').removeAttribute('min'), true`)
    await ev(`click('Salva assegnazione')`)
    const order = await waitFor(`text(scope().querySelector('[role="alert"]')).includes('scadenza') && text(scope().querySelector('[role="alert"]'))`)
    check("scadenza prima dell'assegnazione → errore", order.includes('non può precedere'), order)
    await ev(`setValue(byLabel('Data di assegnazione'), '2026-01-10') && setValue(byLabel('Scadenza'), '2027-06-30')`)
    await ev(`byLabel('Data di assegnazione').removeAttribute('min'), true`)
    await ev(`click('Salva assegnazione')`)
    const past = await waitFor(`text(scope().querySelector('[role="alert"]')).includes('passato') && text(scope().querySelector('[role="alert"]'))`)
    check('data di assegnazione nel passato → errore', past.includes('non può essere nel passato'), past)
    await shot('docente-assegnazione-errore')
    await ev(`click('Annulla')`)
    await closeDialog()

    await ev(`rowClick('Modifica', ${JSON.stringify(course.titolo)}, 'Sara Colombo', 'Assegnato')`)
    await waitFor(`dialogOpen() && !!byLabel('Stato')`)
    await ev(`setValue(byLabel('Stato'), 'completato')`)
    check('stato completato mostra la data di completamento', await waitFor(`!!byLabel('Data di completamento')`))
    await shot('docente-modifica-assegnazione')
    await ev(`click('Salva modifiche')`)
    const modified = await waitFor(`!dialogOpen() && alerts()`)
    check('modifica → completato', modified.includes('Assegnazione modificata') && await waitFor(`!!row(${JSON.stringify(course.titolo)}, 'Sara Colombo', 'Completato')`), modified)
    check('annulla non proposto su un completato', await ev(`![...row(${JSON.stringify(course.titolo)}, 'Sara Colombo', 'Completato').querySelectorAll('button')].some((b) => text(b) === 'Annulla')`))

    await ev(`rowClick('Modifica', ${JSON.stringify(course.titolo)}, 'Sara Colombo', 'Completato')`)
    await waitFor(`dialogOpen() && !!byLabel('Stato')`)
    await ev(`setValue(byLabel('Stato'), 'assegnato')`)
    await ev(`click('Salva modifiche')`)
    await waitFor(`!dialogOpen() && !!row(${JSON.stringify(course.titolo)}, 'Sara Colombo', 'Assegnato')`)

    await ev(`rowClick('Annulla', ${JSON.stringify(course.titolo)}, 'Sara Colombo', 'Assegnato')`)
    await waitFor(`dialogOpen() && !!button('Annulla assegnazione')`)
    await shot('docente-conferma-annulla')
    await ev(`click('Annulla assegnazione')`)
    const cancelled = await waitFor(`!dialogOpen() && alerts()`)
    check('annulla assegnazione', cancelled.includes('Assegnazione annullata') && await waitFor(`!!row(${JSON.stringify(course.titolo)}, 'Sara Colombo', 'Annullato')`), cancelled)

    await ev(`rowClick('Elimina', ${JSON.stringify(course.titolo)}, 'Sara Colombo', 'Annullato')`)
    await waitFor(`dialogOpen()`)
    await ev(`click('Elimina')`)
    check('elimina assegnazione', await waitFor(`!dialogOpen() && alerts().includes('Assegnazione eliminata') && rows() === 48`))
  })

  await section('Docente: studenti e statistiche', async () => {
    await goto('/app/studenti')
    check('elenco studenti: 8 del seed + quello registrato', await waitFor(`rows() === 9 && !!row('Collaudo Prova')`))
    await shot('docente-studenti')
    await ev(`click('Nuovo studente')`)
    await waitFor(`dialogOpen() && !!byLabel('Password')`)
    await shot('docente-nuovo-studente')
    await ev(`click('Annulla')`)
    await closeDialog()

    await goto('/app/statistiche')
    check('statistiche: 22 righe', await waitFor(`rows() === 22`))
    const foot = await ev(`text(document.querySelector('tfoot'))`)
    check('totale 44 / 28 / 63,64%', foot.includes('44') && foot.includes('28') && foot.includes('63,64%'), foot)
    await shot('docente-statistiche')
    await ev(`setValue(byLabel('Periodo'), 'mese')`)
    await waitFor(`!!byLabel('Mese')`)
    await ev(`setValue(byLabel('Mese'), '2026-11')`)
    check('filtro mese novembre 2026 → 3 righe, 37,5%', await waitFor(`rows() === 3 && text(document.querySelector('tfoot')).includes('37,5%')`))
    await ev(`setValue(byLabel('Periodo'), 'periodo')`)
    await waitFor(`!!byLabel('Da')`)
    await ev(`setValue(byLabel('Da'), '2026-09') && setValue(byLabel('A'), '2026-10')`)
    check('filtro periodo set–ott → 69,23%', await waitFor(`text(document.querySelector('tfoot')).includes('69,23%')`))
    await ev(`setValue(byLabel('Da'), '2026-10') && setValue(byLabel('A'), '2026-09')`)
    check('periodo al contrario → messaggio', (await waitFor(`alerts()`)).includes('non può precedere'))
    await ev(`setValue(byLabel('Periodo'), 'tutto') && setValue(byLabel('Studente'), '3')`)
    check('filtro studente Giulia → 71,43%', await waitFor(`text(document.querySelector('tfoot')).includes('71,43%')`))
    await ev(`setValue(byLabel('Studente'), '') && setValue(byLabel('Categoria'), '1')`)
    check('filtro categoria Programmazione → 62,5%', await waitFor(`text(document.querySelector('tfoot')).includes('62,5%')`))
    await shot('docente-statistiche-filtrate')
    await goto('/app/i-miei-corsi')
    check('docente su /app/i-miei-corsi → riportato alla Home', await waitFor(`location.pathname === '/app'`))
    await uiLogout()
  })

  await section('Telefono (390 px)', async () => {
    await s('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    await uiLogin('giulia.verdi@academy.it')
    await shot('mobile-home')
    await goto('/app/i-miei-corsi')
    await waitFor(`rows() === 8`)
    await shot('mobile-corsi')
    await uiLogout()
  })

  await section('API senza token', async () => {
    for (const p of ['/corsi', '/assegnazioni-corsi', '/statistiche/academy', '/utenti', '/categorie', '/utenti/me']) {
      check(`401 senza token su ${p}`, (await api(p)).status === 401)
    }
  })
} catch (e) {
  check('esecuzione', false, e.stack)
} finally {
  const del = spawnSync('docker', ['exec', 'academy_db', 'psql', '-U', 'admin', '-d', 'academy', '-tAc', `DELETE FROM utenti WHERE email = '${newEmail}' RETURNING id`], { encoding: 'utf8' })
  check('(pulizia utente registrato dal test)', del.status === 0, del.stdout.trim() || del.stderr.trim())
  const counts = spawnSync('docker', ['exec', 'academy_db', 'psql', '-U', 'admin', '-d', 'academy', '-tAc', `SELECT (SELECT count(*) FROM utenti) || ' utenti, ' || (SELECT count(*) FROM corsi) || ' corsi, ' || (SELECT count(*) FROM assegnazioni_corsi) || ' assegnazioni, ' || (SELECT count(*) FROM assegnazioni_corsi WHERE stato = 'completato') || ' completate'`], { encoding: 'utf8' })
  console.log('\nDB alla fine:', counts.stdout.trim())
  try { await send('Browser.close') } catch { }
  browser.kill()
  vite.kill()
  const unique = [...new Set(pageErrors)]
  console.log(`\nErrori o avvisi nella console del browser: ${unique.length}`)
  unique.forEach((e) => console.log('  ' + e))
  const failed = results.filter((r) => !r.ok)
  console.log(`\nControlli: ${results.length - failed.length}/${results.length} OK`)
  failed.forEach((f) => console.log('  FAIL ' + f.name))
  console.log('Screenshot in', SHOTS)
  setTimeout(() => process.exit(failed.length ? 1 : 0), 500)
}
