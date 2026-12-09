# Academy — Gestione percorsi formativi

Applicazione web per gestire un'Academy online: un catalogo di corsi, le assegnazioni dei corsi agli studenti
con scadenza e stato, e le statistiche di completamento per mese e categoria.

Prova pratica d'esame 03, *"Academy Aziendale: Gestione Percorsi Formativi Interni"*.
Ho scelto di ambientarla in un'Academy online invece che in un'azienda: cambiano solo i nomi, le
funzionalità restano quelle chieste.

| Nella traccia | In questa applicazione |
|---|---|
| Dipendente | **Studente** (ruolo `studente`) |
| Referente Academy | **Docente** (ruolo `docente`) |
| Elenco dipendenti | pagina **Studenti** |

| Parte | Tecnologia | Cartella |
|---|---|---|
| Frontend (CSR) | React 19, Vite, Mantine, con la grafica del mockup Nexo Academy | `frontend/` |
| Backend (API REST) | Node.js 22, Express 5, JWT, bcrypt | `api/` |
| Database | PostgreSQL 18 (Docker), con pgAdmin | `db/` |
| Test API | collection Postman | `postman/` |

L'applicazione gira solo in locale: non è stata pubblicata online.

## Avvio in locale

Servono [Docker Desktop](https://www.docker.com/products/docker-desktop/) e [Node.js](https://nodejs.org/) 22 o superiore.
Tutti i comandi partono dalla cartella del progetto.

```bash
# 1. Database e pgAdmin
docker compose -f db/compose.yaml up -d

# 2. Schema e dati di test (lo script cancella e ricrea tutto, si può rilanciare)
docker cp db/seed.sql academy_db:/tmp/seed.sql
docker exec academy_db psql -U admin -d academy -v ON_ERROR_STOP=1 -f /tmp/seed.sql

# 3. API su http://localhost:3000, in un terminale
cd api
cp .env.example .env        # su Windows (cmd o PowerShell): copy .env.example .env
npm install
npm run dev

# 4. Frontend su http://localhost:5173, in un altro terminale
cd frontend
npm install
npm run dev
```

Note:
- Da Git Bash il passo 2 va lanciato con `MSYS_NO_PATHCONV=1` davanti a `docker exec`, perché Git Bash
  cambia il percorso `/tmp/...`.
- Il file `.env.example` funziona così com'è in locale. Per qualsiasi altro uso cambia `JWT_SECRET` con una
  stringa casuale lunga: se ha meno di 32 caratteri l'API non parte.
- Il frontend chiama `http://localhost:3000/api`. Per un altro indirizzo copia `frontend/.env.example` in
  `frontend/.env.local` e cambia `VITE_API_URL`.

| Servizio | Indirizzo | Accesso |
|---|---|---|
| Frontend | http://localhost:5173 (vetrina) e http://localhost:5173/app (applicazione) | vedi credenziali sotto |
| API | http://localhost:3000/api | `GET /api/health` → `{"status":"ok"}` |
| pgAdmin | http://localhost:5051 | `admin@academy.it` / `Admin123!` |
| PostgreSQL | `localhost:5433`, database `academy` | `admin` / `Admin123!` (in pgAdmin l'host è `db`, la porta `5432`) |

## Credenziali di test

Tutti gli utenti hanno la password **`Password123`**.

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

**La registrazione è pubblica e crea sempre uno studente.** Il ruolo non si sceglie, perché in un'applicazione
reale nessuno deve potersi dare da solo il ruolo docente. I docenti arrivano dai dati di test. Anche il docente
può aggiungere studenti, dalla pagina Studenti.

## Dati di test

Il file `db/seed.sql` crea lo schema e carica:

- **10 utenti:** 2 docenti e 8 studenti, ognuno con più assegnazioni.
- **5 categorie:** Programmazione, Data science, Design, Marketing digitale, Lingue.
- **13 corsi**, alcuni obbligatori. Due non sono attivi:
  - *Spagnolo base A1* ha assegnazioni, quindi non si può eliminare ma solo disattivare;
  - *Animazioni con Adobe Flash* non ne ha e si può eliminare.
- **48 assegnazioni**, da giugno a dicembre 2026, con tutti gli stati: 28 completate, 10 assegnate,
  6 scadute e 4 annullate. Le scadute sono quelle assegnate con la scadenza già passata. C'è anche un corso
  completato e poi assegnato di nuovo allo stesso studente (Giulia Verdi).

Lo stato **scaduto** non viene salvato: lo calcola la vista `v_assegnazioni` confrontando la scadenza con la data
di oggi. Quindi il numero di assegnazioni scadute cresce con il passare dei giorni.

## Pagine

| Indirizzo | Pagina | Per chi |
|---|---|---|
| `/` | sito vetrina di Nexo Academy | tutti |
| `/login` · `/register` | accesso e registrazione | tutti |
| `/app` | Home | studente e docente |
| `/app/i-miei-corsi` | I miei corsi | studente |
| `/app/corsi` | Catalogo corsi | docente |
| `/app/assegnazioni` | Assegnazioni | docente |
| `/app/studenti` | Studenti | docente |
| `/app/statistiche` | Statistiche | docente |

Nella vetrina i testi tra parentesi quadre (`[PREZZO]`, `[DATA]`, `[INDIRIZZO]`, `[CITTÀ]`, `[ORARI]`) sono dati
ancora da decidere, come nel mockup. I video dei corsi non ci sono ancora: i lettori sono pronti e cercano
`frontend/public/videos/corso-web.mp4`, `corso-design.mp4` e `corso-data.mp4`.

## Funzionalità per ruolo

**Studente**
- **Home:**
  - contatori dei corsi da completare, scaduti e completati;
  - tabella con le prossime 5 scadenze.
- **I miei corsi:**
  - vede solo le proprie assegnazioni: titolo, categoria, durata, date di assegnazione, scadenza e
    completamento, e stato;
  - può filtrarle per stato, categoria e periodo di scadenza;
  - ha il dettaglio di ogni corso e il pulsante **Segna come completato** (solo per i corsi già iniziati e non
    ancora completati o annullati).

**Docente**
- **Catalogo corsi:**
  - elenco con filtri per categoria e stato;
  - creazione e modifica: titolo, descrizione, categoria, durata in ore, obbligatorio sì o no;
  - disattivazione e riattivazione;
  - eliminazione, vietata se il corso ha assegnazioni.
- **Assegnazioni:**
  - elenco completo con filtri per studente, corso, categoria e stato;
  - nuova assegnazione, scegliendo solo tra i corsi attivi, con data di assegnazione e scadenza;
  - modifica di date e stato, annullamento ed eliminazione.
- **Studenti:** elenco degli studenti e creazione di un nuovo studente con password.
- **Statistiche:**
  - per mese di assegnazione e categoria: corsi assegnati, completati e percentuale di completamento, con
    barra e riga di totale;
  - filtri per mese o intervallo di mesi, categoria e studente;
  - le assegnazioni annullate non sono contate.

Il menu e le pagine sono filtrati per ruolo. Aprendo a mano l'indirizzo di una pagina dell'altro ruolo si
torna alla Home dell'applicazione (`/app`). Il vero controllo però è nell'API.

## API

Tutte le rotte sono sotto `/api`. Corpo e risposte sono in JSON. Le rotte protette vogliono l'intestazione
`Authorization: Bearer <token>`, con il token restituito dal login.

**Le uniche API pubbliche sono login e registrazione** (oltre a `GET /api/health`). Tutte le altre richiedono il
token, e molte anche un ruolo preciso.

| Metodo | Rotta | Accesso | Note |
|---|---|---|---|
| POST | `/utenti/register` | pubblica | `{ nome, cognome, email, password }`, crea uno studente |
| POST | `/utenti/login` | pubblica | `{ email, password }` → `{ token, user }` |
| GET | `/utenti/me` | autenticato | profilo dell'utente collegato |
| GET | `/utenti` | docente | elenco degli studenti |
| DELETE | `/utenti/:id` | docente | elimina uno studente; 409 se ha corsi assegnati |
| GET | `/categorie` | autenticato | elenco delle categorie |
| GET | `/corsi` | docente | filtri `?categoria=<id>&attivo=true\|false` |
| GET | `/corsi/:id` | docente | dettaglio |
| POST | `/corsi` | docente | `{ titolo, descrizione?, categoriaId, durataOre, obbligatorio? }` |
| PUT | `/corsi/:id` | docente | stesso corpo del POST |
| PUT | `/corsi/:id/disattiva` · `/corsi/:id/attiva` | docente | cambia lo stato del corso |
| DELETE | `/corsi/:id` | docente | 409 se il corso ha assegnazioni |
| GET | `/assegnazioni-corsi` | autenticato | lo studente riceve solo le proprie; filtri `?stato= &categoria= &corso= &studente= &scadenzaDa= &scadenzaA=` |
| GET | `/assegnazioni-corsi/:id` | autenticato | 404 se è di un altro studente |
| POST | `/assegnazioni-corsi` | docente | `{ corsoId, studenteId, dataAssegnazione?, dataScadenza }`; senza data di assegnazione usa oggi |
| PUT | `/assegnazioni-corsi/:id` | docente | `{ dataAssegnazione, dataScadenza, stato, dataCompletamento? }` |
| PUT | `/assegnazioni-corsi/:id/completa` | studente | solo le proprie assegnazioni |
| PUT | `/assegnazioni-corsi/:id/annulla` | docente | non se il corso è già completato |
| DELETE | `/assegnazioni-corsi/:id` | docente | elimina l'assegnazione |
| GET | `/statistiche/academy` | docente | `?mese=AAAA-MM` oppure `?da=AAAA-MM&a=AAAA-MM`, più `&categoria=<id>&studente=<id>` |

Le date sono nel formato `AAAA-MM-GG`. Gli stati sono `assegnato`, `completato`, `scaduto` e `annullato`.

Esempio di risposta di `GET /api/statistiche/academy`:

```json
[
  { "mese": "2026-11", "categoria": "Data science", "numeroAssegnazioni": 6, "numeroCompletamenti": 3, "percentualeCompletamento": 50 }
]
```

| Codice | Quando |
|---|---|
| 400 | dati non validi; il messaggio dice quale campo |
| 401 | token mancante, non valido o scaduto; oppure credenziali errate |
| 403 | ruolo non autorizzato, ad esempio uno studente che chiama `POST /corsi` |
| 404 | risorsa inesistente, o assegnazione di un altro studente |
| 409 | conflitto: email già registrata, corso già assegnato e non completato, corso con assegnazioni da eliminare, completamento non possibile |

### Regole e validazioni lato server

Le regole sono controllate dall'API, non solo dall'interfaccia:
- **Studente:** vede e completa solo le proprie assegnazioni. Su quelle degli altri riceve 404, così non scopre
  nemmeno che esistono. Le statistiche e il catalogo sono riservati al docente.
- **Corsi:**
  - un corso non attivo non si può assegnare;
  - un corso con assegnazioni non si può eliminare.
- **Assegnazioni:**
  - lo stesso corso non si può assegnare due volte allo stesso studente finché la prima assegnazione è aperta;
  - i corsi si assegnano solo a utenti con ruolo studente;
  - la data di assegnazione non può essere nel passato. In modifica si può lasciare quella già salvata, anche
    se è passata, ma non spostarla su un altro giorno passato.
- **Utenti:** email obbligatoria, valida e univoca; password da 8 a 72 caratteri; nome e cognome obbligatori.
- **Dati dei corsi:** titolo obbligatorio (massimo 150 caratteri), categoria obbligatoria ed esistente, durata in
  ore maggiore di zero.
- **Date delle assegnazioni:**
  - le date devono essere valide e la scadenza non può precedere l'assegnazione;
  - lo stato `completato` richiede una data di completamento non futura e non precedente all'assegnazione;
  - lo stato `scaduto` non si imposta a mano.

Molte regole sono ripetute nel database come ultima difesa. Ci sono vincoli `CHECK`, chiavi esterne
`ON DELETE RESTRICT` e un indice unico parziale sulle assegnazioni aperte.

### Sicurezza

- Le password sono salvate solo come hash **bcrypt** (costo 12).
- L'autenticazione usa un **JWT** firmato, che scade dopo 8 ore. Il ruolo è letto dal token, che non si può
  modificare senza invalidarlo.
- Il login risponde sempre "Credenziali non valide", con un tempo di risposta costante, quindi non rivela quali
  email sono registrate.
- Le query SQL sono tutte parametrizzate.
- Le operazioni a rischio di concorrenza, come completare, annullare e assegnare, controllano le condizioni e
  scrivono in un'unica query.

## Test delle API con Postman

In `postman/` ci sono:
- la collection `academy.postman_collection.json`, con 52 richieste in 8 cartelle:
  1. Autenticazione;
  2. Studenti e categorie;
  3. Catalogo corsi;
  4. Assegnazioni;
  5. Area studente;
  6. Statistiche;
  7. Sicurezza;
  8. Pulizia.
- l'environment `local.postman_environment.json`.

La collection fa da sola il login e salva i token. Prova sia i casi validi sia gli errori (400, 401, 403, 404 e
409). Registra uno studente, crea un proprio corso e delle assegnazioni di prova e li elimina nella cartella
finale, quindi lascia i dati come li ha trovati e si può rilanciare.

Con l'API avviata e i dati di test caricati:

```bash
# con Postman CLI
postman collection run postman/academy.postman_collection.json -e postman/local.postman_environment.json

# oppure con newman
npx newman run postman/academy.postman_collection.json -e postman/local.postman_environment.json
```

In alternativa si importano i due file nell'app Postman, si sceglie l'environment *Local* e si lancia la
collection con *Run*.

## Test dell'interfaccia

`tests/ui-test.mjs` apre l'app in Edge senza finestra e prova le pagine dei due ruoli, da computer e da telefono
(69 controlli). Servono database e API avviati, i dati di test appena caricati e Node.js 22. Il frontend lo
avvia da solo sulla porta 5173; se è già avviato usa quello.

```bash
node tests/ui-test.mjs
```

Alla fine rimette i dati com'erano (lo studente che registra lo toglie con `docker exec`), stampa il risultato ed
esce con errore se un controllo fallisce. Gli screenshot vanno nella cartella temporanea del sistema
(`academy-ui-test`). Per usare un altro browser basato su Chromium si mette il suo percorso nella variabile `BROWSER`.

## Struttura del progetto

```
api/                 API REST
  index.js             avvio di Express, CORS, rotte, gestione errori
  src/
    routes/            URL → controller, con i controlli di token e ruolo
    controllers/       leggono la richiesta HTTP e scrivono la risposta
    services/          validazione e regole
    repositories/      query SQL parametrizzate
    middlewares/       autenticazione, ruoli, traduzione degli errori in codici HTTP
    utils/             password, token, validazione, HttpError
    config/            variabili d'ambiente e connessione al database
db/
  compose.yaml         PostgreSQL e pgAdmin
  seed.sql             schema, vista v_assegnazioni e dati di test
frontend/            React (Vite e Mantine)
  public/images/       foto della vetrina
  src/
    pages/             Vetrina, Login, registrazione, Home, I miei corsi, Catalogo corsi, Assegnazioni, Studenti, Statistiche
    components/        layout e menu, form, tabelle, filtri, finestre di conferma
    hooks/             useList: caricamento, filtri e messaggi delle pagine con elenco
    data/              testi e immagini della vetrina
    options.js         voci delle tendine (stati, categorie, corsi, studenti)
    theme.js           colori, font e forme del mockup: tutti i colori sono qui
    api.js             chiamate all'API
    auth.js            sessione salvata nel browser
postman/             collection ed environment
tests/               test dell'interfaccia
```
