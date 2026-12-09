DO $$ BEGIN
    EXECUTE format('ALTER DATABASE %I SET timezone TO %L', current_database(), 'Europe/Rome');
END $$;
SET TIME ZONE 'Europe/Rome';

DROP VIEW IF EXISTS v_assegnazioni;
DROP TABLE IF EXISTS assegnazioni_corsi, corsi, categorie, utenti CASCADE;
DROP TYPE IF EXISTS stato_assegnazione, ruolo_utente;

CREATE TYPE ruolo_utente       AS ENUM ('studente', 'docente');
CREATE TYPE stato_assegnazione AS ENUM ('assegnato', 'completato', 'scaduto', 'annullato');

CREATE TABLE utenti (
    id             INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome           VARCHAR(50)  NOT NULL,
    cognome        VARCHAR(50)  NOT NULL,
    email          VARCHAR(100) NOT NULL UNIQUE,
    password_hash  VARCHAR(255) NOT NULL,
    ruolo          ruolo_utente NOT NULL DEFAULT 'studente'
);

CREATE TABLE categorie (
    id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome  VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE corsi (
    id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titolo        VARCHAR(150) NOT NULL,
    descrizione   TEXT         NULL,
    categoria_id  INTEGER      NOT NULL,
    durata_ore    NUMERIC(5,1) NOT NULL,
    obbligatorio  BOOLEAN      NOT NULL DEFAULT FALSE,
    attivo        BOOLEAN      NOT NULL DEFAULT TRUE,

    CONSTRAINT chk_corsi_titolo
        CHECK (btrim(titolo) <> ''),

    CONSTRAINT chk_corsi_durata
        CHECK (durata_ore > 0),

    CONSTRAINT fk_corsi_categoria
        FOREIGN KEY (categoria_id) REFERENCES categorie(id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE assegnazioni_corsi (
    id                  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    corso_id            INTEGER            NOT NULL,
    studente_id         INTEGER            NOT NULL,
    data_assegnazione   DATE               NOT NULL DEFAULT CURRENT_DATE,
    data_scadenza       DATE               NOT NULL,
    stato               stato_assegnazione NOT NULL DEFAULT 'assegnato',
    data_completamento  DATE               NULL,

    CONSTRAINT chk_assegnazioni_scadenza
        CHECK (data_scadenza >= data_assegnazione),

    CONSTRAINT chk_assegnazioni_completamento
        CHECK (data_completamento IS NULL OR data_completamento >= data_assegnazione),

    CONSTRAINT chk_assegnazioni_completato_con_data
        CHECK ((stato = 'completato') = (data_completamento IS NOT NULL)),

    CONSTRAINT chk_assegnazioni_scaduto_calcolato
        CHECK (stato <> 'scaduto'),

    CONSTRAINT fk_assegnazioni_corso
        FOREIGN KEY (corso_id) REFERENCES corsi(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,

    CONSTRAINT fk_assegnazioni_studente
        FOREIGN KEY (studente_id) REFERENCES utenti(id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX uq_assegnazioni_aperte
    ON assegnazioni_corsi (corso_id, studente_id)
    WHERE stato = 'assegnato';

CREATE INDEX idx_assegnazioni_studente ON assegnazioni_corsi (studente_id);
CREATE INDEX idx_assegnazioni_corso    ON assegnazioni_corsi (corso_id);

CREATE VIEW v_assegnazioni AS
SELECT a.id,
       a.corso_id,
       a.studente_id,
       a.data_assegnazione,
       a.data_scadenza,
       CASE WHEN a.stato = 'assegnato' AND a.data_scadenza < CURRENT_DATE
            THEN 'scaduto'::stato_assegnazione
            ELSE a.stato
       END AS stato,
       a.data_completamento
FROM assegnazioni_corsi a;

INSERT INTO utenti (nome, cognome, email, password_hash, ruolo) VALUES
    ('Laura',     'Bianchi', 'laura.bianchi@academy.it',   '$2b$12$QdtJzPGGCTOtojZDlr.Xaeca7cdT9JcVhKUKRNKTL6A77EkWrImiu', 'docente'),
    ('Marco',     'Rossi',   'marco.rossi@academy.it',     '$2b$12$QdtJzPGGCTOtojZDlr.Xaeca7cdT9JcVhKUKRNKTL6A77EkWrImiu', 'docente'),
    ('Giulia',    'Verdi',   'giulia.verdi@academy.it',    '$2b$12$QdtJzPGGCTOtojZDlr.Xaeca7cdT9JcVhKUKRNKTL6A77EkWrImiu', 'studente'),
    ('Luca',      'Ferrari', 'luca.ferrari@academy.it',    '$2b$12$QdtJzPGGCTOtojZDlr.Xaeca7cdT9JcVhKUKRNKTL6A77EkWrImiu', 'studente'),
    ('Sara',      'Colombo', 'sara.colombo@academy.it',    '$2b$12$QdtJzPGGCTOtojZDlr.Xaeca7cdT9JcVhKUKRNKTL6A77EkWrImiu', 'studente'),
    ('Andrea',    'Ricci',   'andrea.ricci@academy.it',    '$2b$12$QdtJzPGGCTOtojZDlr.Xaeca7cdT9JcVhKUKRNKTL6A77EkWrImiu', 'studente'),
    ('Elena',     'Marino',  'elena.marino@academy.it',    '$2b$12$QdtJzPGGCTOtojZDlr.Xaeca7cdT9JcVhKUKRNKTL6A77EkWrImiu', 'studente'),
    ('Davide',    'Greco',   'davide.greco@academy.it',    '$2b$12$QdtJzPGGCTOtojZDlr.Xaeca7cdT9JcVhKUKRNKTL6A77EkWrImiu', 'studente'),
    ('Chiara',    'Bruno',   'chiara.bruno@academy.it',    '$2b$12$QdtJzPGGCTOtojZDlr.Xaeca7cdT9JcVhKUKRNKTL6A77EkWrImiu', 'studente'),
    ('Francesco', 'Galli',   'francesco.galli@academy.it', '$2b$12$QdtJzPGGCTOtojZDlr.Xaeca7cdT9JcVhKUKRNKTL6A77EkWrImiu', 'studente');

INSERT INTO categorie (nome) VALUES
    ('Programmazione'),
    ('Data science'),
    ('Design'),
    ('Marketing digitale'),
    ('Lingue');

INSERT INTO corsi (titolo, descrizione, categoria_id, durata_ore, obbligatorio, attivo) VALUES
    ('Fondamenti di programmazione con Python',
     'Variabili, condizioni, cicli e funzioni, con esercizi guidati a ogni lezione.',
     1, 20, TRUE, TRUE),
    ('JavaScript per il web',
     'Sintassi moderna, DOM, eventi e chiamate fetch a un''API.',
     1, 24, TRUE, TRUE),
    ('React: creare interfacce a componenti',
     'Componenti, props, stato, hook e routing in una single page application.',
     1, 30, FALSE, TRUE),
    ('Git e GitHub per lavorare in team',
     'Commit, branch, merge, pull request e risoluzione dei conflitti.',
     1, 8, FALSE, TRUE),
    ('SQL per l''analisi dei dati',
     'SELECT, JOIN, raggruppamenti e funzioni di aggregazione su database reali.',
     2, 16, TRUE, TRUE),
    ('Introduzione al machine learning',
     'Regressione, classificazione e valutazione dei modelli con scikit-learn.',
     2, 24, TRUE, TRUE),
    ('UX design: dalla ricerca al prototipo',
     'Interviste agli utenti, user journey, wireframe e test di usabilità.',
     3, 18, FALSE, TRUE),
    ('Figma per principianti',
     'Frame, componenti, auto layout e prototipi interattivi.',
     3, 10, FALSE, TRUE),
    ('SEO e posizionamento sui motori di ricerca',
     'Parole chiave, ottimizzazione dei contenuti e analisi del traffico.',
     4, 12, FALSE, TRUE),
    ('Social media marketing',
     'Piano editoriale, campagne a pagamento e metriche dei principali social.',
     4, 10, FALSE, TRUE),
    ('Inglese tecnico per l''informatica',
     'Lessico di settore, lettura della documentazione e scrittura di email professionali.',
     5, 20, TRUE, TRUE),
    ('Spagnolo base A1',
     'Presentarsi, chiedere informazioni e sostenere le conversazioni di tutti i giorni.',
     5, 30, FALSE, FALSE),
    ('Animazioni con Adobe Flash',
     'Corso storico, sostituito dal corso sulle animazioni CSS.',
     3, 6, FALSE, FALSE);

INSERT INTO assegnazioni_corsi (corso_id, studente_id, data_assegnazione, data_scadenza, stato, data_completamento) VALUES
    (1,  3,  '2026-06-03', '2026-06-30', 'completato', '2026-06-18'),
    (1,  4,  '2026-06-03', '2026-06-30', 'completato', '2026-06-25'),
    (1,  5,  '2026-06-03', '2026-06-30', 'completato', '2026-06-12'),
    (1,  6,  '2026-06-03', '2026-06-30', 'completato', '2026-07-02'),
    (5,  7,  '2026-06-10', '2026-07-10', 'completato', '2026-06-29'),
    (12, 8,  '2026-06-15', '2026-07-31', 'completato', '2026-07-20'),
    (12, 9,  '2026-06-15', '2026-07-31', 'annullato',  NULL),
    (6,  3,  '2026-06-20', '2026-07-20', 'completato', '2026-07-05'),

    (2,  3,  '2026-07-01', '2026-07-31', 'completato', '2026-07-15'),
    (2,  4,  '2026-07-01', '2026-07-31', 'completato', '2026-07-28'),
    (2,  5,  '2026-07-01', '2026-07-31', 'assegnato',  NULL),
    (7,  6,  '2026-07-06', '2026-09-30', 'completato', '2026-09-12'),
    (9,  10, '2026-07-13', '2026-09-15', 'completato', '2026-08-28'),
    (5,  8,  '2026-07-20', '2026-08-31', 'assegnato',  NULL),
    (11, 9,  '2026-07-22', '2026-08-31', 'completato', '2026-08-03'),

    (1,  7,  '2026-08-03', '2026-09-15', 'completato', '2026-09-01'),
    (1,  8,  '2026-08-03', '2026-09-15', 'completato', '2026-08-20'),
    (10, 3,  '2026-08-24', '2026-10-31', 'annullato',  NULL),
    (6,  5,  '2026-08-25', '2026-09-30', 'completato', '2026-09-08'),

    (5,  3,  '2026-09-01', '2026-10-15', 'completato', '2026-09-20'),
    (5,  4,  '2026-09-01', '2026-10-15', 'completato', '2026-10-10'),
    (5,  5,  '2026-09-01', '2026-10-15', 'completato', '2026-10-02'),
    (5,  6,  '2026-09-01', '2026-10-15', 'assegnato',  NULL),
    (8,  9,  '2026-09-14', '2026-11-30', 'completato', '2026-11-20'),
    (3,  10, '2026-09-21', '2026-10-31', 'completato', '2026-10-24'),
    (4,  7,  '2026-09-28', '2026-11-30', 'assegnato',  NULL),

    (11, 3,  '2026-10-01', '2026-11-15', 'completato', '2026-10-20'),
    (11, 4,  '2026-10-01', '2026-11-15', 'assegnato',  NULL),
    (11, 5,  '2026-10-01', '2026-11-15', 'completato', '2026-11-04'),
    (11, 6,  '2026-10-01', '2026-11-15', 'completato', '2026-11-14'),
    (11, 10, '2026-10-01', '2026-11-15', 'annullato',  NULL),
    (7,  8,  '2026-10-12', '2026-12-31', 'assegnato',  NULL),
    (9,  4,  '2026-10-19', '2026-12-18', 'completato', '2026-12-02'),

    (6,  3,  '2026-11-02', '2027-01-15', 'assegnato',  NULL),
    (6,  4,  '2026-11-02', '2027-01-15', 'completato', '2026-11-10'),
    (6,  7,  '2026-11-02', '2027-01-15', 'assegnato',  NULL),
    (6,  8,  '2026-11-02', '2027-01-15', 'completato', '2026-11-25'),
    (6,  9,  '2026-11-02', '2027-01-15', 'assegnato',  NULL),
    (6,  10, '2026-11-02', '2027-01-15', 'completato', '2026-11-18'),
    (10, 5,  '2026-11-16', '2026-12-31', 'assegnato',  NULL),
    (3,  6,  '2026-11-23', '2026-12-05', 'assegnato',  NULL),

    (2,  9,  '2026-12-01', '2027-01-31', 'assegnato',  NULL),
    (2,  10, '2026-12-01', '2027-01-31', 'assegnato',  NULL),
    (8,  3,  '2026-12-02', '2027-02-28', 'assegnato',  NULL),
    (4,  5,  '2026-12-03', '2027-02-15', 'annullato',  NULL),
    (1,  9,  '2026-12-07', '2026-12-31', 'completato', '2026-12-09'),
    (1,  10, '2026-12-07', '2026-12-31', 'assegnato',  NULL),
    (9,  7,  '2026-12-09', '2026-12-16', 'assegnato',  NULL);
