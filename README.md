# Academy

Applicazione web per gestire i corsi di un'Academy online: catalogo dei corsi, assegnazioni agli studenti con
scadenza e stato, statistiche di completamento per mese e categoria.

È la consegna della prova pratica 03, "Academy Aziendale: gestione percorsi formativi interni". L'app è
ambientata in un'Academy online invece che in un'azienda: cambiano i nomi, le funzionalità sono quelle della
traccia.

| Nella traccia | Nell'app |
|---|---|
| Dipendente | Studente (ruolo `studente`) |
| Referente Academy | Docente (ruolo `docente`) |
| Elenco dipendenti | Pagina Studenti |

L'app gira solo in locale.

## Funzionalità

Studente:
- Home: contatori dei corsi da completare, scaduti e completati, e le prossime 5 scadenze.
- I miei corsi: le proprie assegnazioni, con filtri per stato, categoria e periodo di scadenza. Per ogni corso
  c'è il dettaglio e, se il corso è aperto e già iniziato, il pulsante "Segna come completato".

Docente:
- Catalogo corsi: elenco con filtri per categoria e stato. Il docente crea, modifica, disattiva e riattiva i
  corsi, ed elimina solo quelli senza assegnazioni.
- Assegnazioni: elenco con filtri per studente, corso, categoria e stato. Il docente assegna solo corsi attivi,
  modifica date e stato, annulla ed elimina.
- Studenti: elenco degli studenti e creazione di nuovi studenti.
- Statistiche: corsi assegnati, completati e percentuale di completamento per mese di assegnazione e categoria,
  con filtri per mese o intervallo di mesi, categoria e studente. Le assegnazioni annullate non contano.

Chiunque può registrarsi e la registrazione crea sempre uno studente. I docenti arrivano dai dati di test.

| Indirizzo | Pagina | Ruolo |
|---|---|---|
| `/` | vetrina pubblica (Nexo Academy) | tutti |
| `/login`, `/register` | accesso e registrazione | tutti |
| `/app` | Home | studente e docente |
| `/app/i-miei-corsi` | I miei corsi | studente |
| `/app/corsi` | Catalogo corsi | docente |
| `/app/assegnazioni` | Assegnazioni | docente |
| `/app/studenti` | Studenti | docente |
| `/app/statistiche` | Statistiche | docente |

Chi apre una pagina dell'altro ruolo torna a `/app`. I permessi li controlla comunque l'API.

## Stack

| Parte | Tecnologie | Cartella |
|---|---|---|
| Frontend | React 19, Vite, Mantine 9, React Router | `frontend/` |
| API REST | Node.js 22, Express 5, JWT, bcrypt, pg | `api/` |
| Database | PostgreSQL 18 e pgAdmin in Docker | `compose.yaml`, `db/` |
| Test | collection Postman, test dell'interfaccia in Node | `postman/`, `tests/` |

## Requisiti

- Docker con Docker Compose v2 (Docker Desktop su Windows e macOS).
- Node.js 22 o superiore.
- Per il test dell'interfaccia: Microsoft Edge o un altro browser basato su Chromium.

## Avvio in locale

I comandi partono dalla cartella del progetto.

1. Avvia database e pgAdmin:

   ```bash
   docker compose up -d
   ```

   Al primo avvio PostgreSQL carica da solo `db/seed.sql`, con schema e dati di test. Lo fa solo quando il volume
   del database è vuoto: agli avvii successivi trovi i dati come li hai lasciati.

2. Installa le dipendenze. Il comando installa anche quelle di `api/` e `frontend/`:

   ```bash
   npm install
   ```

3. Avvia API e frontend insieme:

   ```bash
   npm run dev
   ```

   L'API risponde su http://localhost:3000 e il frontend su http://localhost:5173. Nel terminale le righe
   iniziano con `[api]` o `[frontend]`.

Apri http://localhost:5173 per la vetrina o http://localhost:5173/login per accedere con le credenziali di test.

Per tornare ai dati iniziali, con il database avviato:

```bash
npm run seed
```

Lo script cancella e ricrea tutte le tabelle.

API e frontend si fermano con Ctrl+C. Per fermare database e pgAdmin usa `docker compose down`: i dati restano
nel volume Docker e tornano al successivo `up`. Con `docker compose down -v` cancelli anche i volumi, e al
successivo `up` il database riparte dai dati di test.

### Indirizzi

| Servizio | Indirizzo | Accesso |
|---|---|---|
| Frontend | http://localhost:5173 | [credenziali di test](#credenziali-e-dati-di-test) |
| API | http://localhost:3000/api | `GET /api/health` risponde `{"status":"ok"}` |
| pgAdmin | http://localhost:5051 | `admin@academy.it` / `Admin123!` |
| PostgreSQL | `localhost:5433`, database `academy` | `admin` / `Admin123!` |

In pgAdmin il server va aggiunto a mano: host `db`, porta `5432`, utente `admin`, password `Admin123!`.

## Configurazione

L'API legge `api/.env`, già incluso nel repository con i valori per l'uso in locale. Se il file manca, copia
`api/.env.example` in `api/.env`.

| Variabile | Predefinito | Uso |
|---|---|---|
| `PORT` | `3000` | porta dell'API |
| `DB_HOST`, `DB_PORT` | `localhost`, `5433` | indirizzo di PostgreSQL |
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | nessuno | credenziali e nome del database, obbligatorie senza `DATABASE_URL` |
| `DATABASE_URL` | nessuno | stringa di connessione al database; se c'è, sostituisce le variabili `DB_*` |
| `JWT_SECRET` | nessuno | chiave che firma i token, obbligatoria, almeno 32 caratteri |
| `JWT_EXPIRES_IN` | `8h` | durata dei token |
| `CORS_ORIGIN` | tutte le origini | origini ammesse, separate da virgola |

Se manca una variabile obbligatoria, o `JWT_SECRET` ha meno di 32 caratteri, l'API si ferma all'avvio e dice
cosa manca. Fuori dal computer di sviluppo sostituisci `JWT_SECRET` con una stringa casuale lunga.

Il frontend chiama `http://localhost:3000/api`. Per un altro indirizzo copia `frontend/.env.example` in
`frontend/.env.local` e cambia `VITE_API_URL`.

## Credenziali e dati di test

Tutti gli utenti hanno la password `Password123`. Le credenziali valgono solo per l'ambiente locale.

| Ruolo | Email |
|---|---|
| Docente | `laura.bianchi@academy.it` |
| Docente | `marco.rossi@academy.it` |
| Studente | `giulia.verdi@academy.it` |
| Studente | `luca.ferrari@academy.it` |
| Studente | `sara.colombo@academy.it` |
| Studente | `andrea.ricci@academy.it` |
| Studente | `elena.marino@academy.it` |
| Studente | `davide.greco@academy.it` |
| Studente | `chiara.bruno@academy.it` |
| Studente | `francesco.galli@academy.it` |

`db/seed.sql` carica:
- 10 utenti: 2 docenti e 8 studenti, ognuno con più assegnazioni.
- 5 categorie: Programmazione, Data science, Design, Marketing digitale, Lingue.
- 13 corsi, alcuni obbligatori. Due non sono attivi: "Spagnolo base A1" ha assegnazioni e si può solo
  disattivare, "Animazioni con Adobe Flash" non ne ha e si può eliminare.
- 48 assegnazioni da giugno a dicembre 2026: 28 completate, 4 annullate, le altre aperte o scadute. Giulia Verdi
  ha un corso completato e poi assegnato di nuovo.

Lo stato `scaduto` non è salvato: la vista `v_assegnazioni` lo calcola confrontando la scadenza con la data di
oggi. Per questo le assegnazioni scadute aumentano con il passare dei giorni.

## API

Le rotte sono sotto `/api` e usano JSON. Le rotte protette vogliono l'intestazione
`Authorization: Bearer <token>`, con il token restituito dal login. Senza token rispondono solo
`POST /utenti/register`, `POST /utenti/login` e `GET /health`.

| Metodo | Rotta | Accesso | Note |
|---|---|---|---|
| POST | `/utenti/register` | pubblica | `{ nome, cognome, email, password }`, crea uno studente |
| POST | `/utenti/login` | pubblica | `{ email, password }` → `{ token, user }` |
| GET | `/utenti/me` | autenticato | profilo dell'utente collegato |
| GET | `/utenti` | docente | elenco degli studenti |
| DELETE | `/utenti/:id` | docente | elimina uno studente; 409 se ha corsi assegnati |
| GET | `/categorie` | autenticato | elenco delle categorie |
| GET | `/corsi` | docente | filtri `?categoria=<id>&attivo=true\|false` |
| GET | `/corsi/:id` | docente | dettaglio di un corso |
| POST | `/corsi` | docente | `{ titolo, descrizione?, categoriaId, durataOre, obbligatorio? }` |
| PUT | `/corsi/:id` | docente | stesso corpo del POST |
| PUT | `/corsi/:id/disattiva`, `/corsi/:id/attiva` | docente | cambia lo stato del corso |
| DELETE | `/corsi/:id` | docente | 409 se il corso ha assegnazioni |
| GET | `/assegnazioni-corsi` | autenticato | lo studente riceve solo le proprie; filtri `?stato= &categoria= &corso= &studente= &scadenzaDa= &scadenzaA=` |
| GET | `/assegnazioni-corsi/:id` | autenticato | 404 se è di un altro studente |
| POST | `/assegnazioni-corsi` | docente | `{ corsoId, studenteId, dataAssegnazione?, dataScadenza }`; senza data di assegnazione usa oggi |
| PUT | `/assegnazioni-corsi/:id` | docente | `{ dataAssegnazione, dataScadenza, stato, dataCompletamento? }` |
| PUT | `/assegnazioni-corsi/:id/completa` | studente | solo le proprie assegnazioni |
| PUT | `/assegnazioni-corsi/:id/annulla` | docente | non se il corso è già completato |
| DELETE | `/assegnazioni-corsi/:id` | docente | elimina l'assegnazione |
| GET | `/statistiche/academy` | docente | `?mese=AAAA-MM` oppure `?da=AAAA-MM&a=AAAA-MM`, più `&categoria=<id>&studente=<id>` |

Le date sono nel formato `AAAA-MM-GG`. Gli stati delle assegnazioni sono `assegnato`, `completato`, `scaduto`
e `annullato`.

Risposta di `GET /api/statistiche/academy?mese=2026-11` (prima riga):

```json
[
  { "mese": "2026-11", "categoria": "Data science", "numeroAssegnazioni": 6, "numeroCompletamenti": 3, "percentualeCompletamento": 50 }
]
```

Gli errori hanno il corpo `{ "error": "messaggio" }`.

| Codice | Quando |
|---|---|
| 400 | dati non validi; il messaggio dice quale campo |
| 401 | token mancante, non valido o scaduto, oppure credenziali errate |
| 403 | ruolo non autorizzato, per esempio uno studente che chiama `POST /corsi` |
| 404 | risorsa inesistente, o assegnazione di un altro studente |
| 409 | conflitto con i dati: email già registrata, corso già assegnato e non completato, corso o studente con assegnazioni da eliminare, completamento non possibile |

### Regole

L'API controlla tutte le regole, anche quelle che l'interfaccia già impedisce:
- Lo studente vede e completa solo le proprie assegnazioni. Per quelle degli altri riceve 404, così non scopre
  nemmeno che esistono.
- Un corso non attivo non si assegna. Un corso con assegnazioni non si elimina.
- I corsi si assegnano solo agli studenti, e lo stesso corso non si assegna due volte allo stesso studente
  finché la prima assegnazione è aperta.
- La data di assegnazione non può essere nel passato. In modifica si può tenere quella salvata, anche se è
  passata, ma non spostarla su un altro giorno passato.
- La scadenza non può precedere l'assegnazione. Lo stato `completato` vuole una data di completamento tra
  l'assegnazione e oggi. Lo stato `scaduto` non si imposta a mano.
- Utenti: nome, cognome ed email obbligatori, email valida e unica, password da 8 a 72 caratteri.
- Corsi: titolo obbligatorio fino a 150 caratteri, categoria esistente, durata in ore maggiore di zero.

Il database ripete molte regole con vincoli `CHECK`, chiavi esterne `ON DELETE RESTRICT` e un indice unico
parziale sulle assegnazioni aperte.

### Sicurezza

- Le password sono salvate come hash bcrypt, con costo 12.
- I token JWT sono firmati e durano 8 ore. Il ruolo viene dal token, che non si può modificare senza
  invalidarlo.
- Il login risponde sempre "Credenziali non valide" e impiega lo stesso tempo anche per un'email non registrata,
  quindi non rivela quali email esistono.
- Tutte le query SQL sono parametrizzate.
- Assegnare, modificare, completare e annullare sono una sola query con le condizioni dentro, così due richieste
  contemporanee non si sovrappongono.

## Test

### API con Postman

In `postman/` ci sono la collection, con 52 richieste in 8 cartelle, e l'environment `Local`. La collection fa
il login da sola, prova i casi validi e gli errori (400, 401, 403, 404, 409) e nell'ultima cartella elimina i
dati che ha creato, quindi si può rilanciare.

Con l'API avviata e i dati di test caricati:

```bash
npx newman run postman/academy.postman_collection.json -e postman/local.postman_environment.json
```

Con Postman CLI il comando è `postman collection run` con gli stessi argomenti. Nell'app Postman importa i due
file, scegli l'environment `Local` e lancia la collection con Run.

### Interfaccia

`tests/ui-test.mjs` apre l'app in un browser senza finestra e prova le pagine dei due ruoli, da computer e da
telefono (69 controlli). Prima di lanciarlo servono:
- database e API avviati;
- dati di test appena caricati, con `npm run seed`;
- `npm install` già fatto nella cartella del progetto.

```bash
node tests/ui-test.mjs
```

- Il test avvia il frontend sulla porta 5173, oppure usa quello già avviato.
- Alla fine rimette i dati com'erano, stampa il risultato ed esce con codice 1 se un controllo fallisce.
- Gli screenshot vanno nella cartella temporanea del sistema, in `academy-ui-test/shots`. Con
  `node tests/ui-test.mjs <cartella>` vanno in `<cartella>/shots`.
- Il browser predefinito è Edge nel percorso di Windows. Per un altro browser basato su Chromium, e sempre su
  macOS e Linux, metti il percorso del programma nella variabile `BROWSER`.

### Frontend

```bash
cd frontend
npm run lint
npm run build
```

## Struttura del progetto

```
compose.yaml         PostgreSQL e pgAdmin; al primo avvio carica db/seed.sql
package.json         npm install, npm run dev e npm run seed per tutto il progetto
api/
  index.js           avvio di Express, CORS, rotte e gestione degli errori
  src/
    routes.js        monta i moduli su /api e raccoglie i loro messaggi per gli errori del database
    core/            parti generiche, riutilizzabili in un altro progetto senza modifiche
      config/        variabili d'ambiente e connessione al database
      middlewares/   autenticazione, ruoli, traduzione degli errori in codici HTTP
      utils/         password, token, HttpError, controlli generici su testo, date e id
    modules/         una cartella per entità: users, categories, courses, assignments, statistics
      courses/
        courses.routes.js       URL e controlli di token e ruolo
        courses.controller.js   legge la richiesta HTTP e scrive la risposta
        courses.service.js      regole
        courses.repository.js   query SQL
        courses.validation.js   controlli sui dati e messaggi dei vincoli del database
db/
  seed.sql           schema, vista v_assegnazioni e dati di test
frontend/
  public/images/     foto della vetrina
  src/
    pages/           una pagina per rotta
    components/      layout, form, tabelle, filtri, finestre di conferma
    hooks/           caricamento di elenchi, filtri e voci delle tendine
    data/            contenuti della vetrina
    api.js           chiamate all'API
    auth.js          sessione salvata nel browser
    options.js       voci delle tendine
    theme.js         tema Mantine e colori
postman/             collection ed environment
tests/               test dell'interfaccia
```
