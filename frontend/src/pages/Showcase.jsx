import { Link } from 'react-router'
import Icon from '../components/Icon'
import { COURSES, PHOTOS, STEPS } from '../data/showcase'
import classes from './Showcase.module.css'

function Showcase() {
  return (
    <div className={classes.page}>
      <header className={classes.header}>
        <nav aria-label="Principale" className={classes.nav}>
          <a href="#top" className={classes.logo}>
            <span aria-hidden="true" className={classes.logoMark}>N</span>
            <span className={classes.logoName}>Nexo Academy</span>
          </a>
          <ul className={classes.links}>
            <li><a href="#corsi">Corsi</a></li>
            <li><a href="#metodo">Metodo</a></li>
            <li><a href="#sede">La sede</a></li>
          </ul>
          <div className={classes.actions}>
            <Link to="/login" className={classes.buttonOutline}>Accedi</Link>
            <Link to="/register" className={classes.button}>Iscriviti</Link>
          </div>
        </nav>
      </header>

      <main id="top">
        <section aria-labelledby="hero-title" className={classes.hero}>
          <img src="/images/hero.jpg" alt="" className={classes.heroImage} />
          <div aria-hidden="true" className={classes.heroShade} />
          <div className={classes.heroContent}>
            <p className={classes.pill}>
              <span aria-hidden="true" className={classes.dot} />
              Iscrizioni aperte · prossima partenza [DATA]
            </p>
            <h1 id="hero-title" className={classes.heroTitle}>
              Impara a creare il web.<br />Dal primo tag al primo lavoro.
            </h1>
            <p className={classes.heroText}>
              Corsi online di sviluppo web, UI design e dati, con docenti che lavorano nel settore e una sede fisica
              dove incontrarsi, studiare e fare rete.
            </p>
            <div className={classes.heroActions}>
              <a href="#corsi" className={`${classes.button} ${classes.large}`}>Scopri i corsi</a>
              <a href="#sede" className={`${classes.buttonOutline} ${classes.large}`}>
                <Icon name="pin" />
                Visita la sede
              </a>
            </div>
          </div>
        </section>

        <section id="corsi" aria-labelledby="corsi-title" className={classes.section}>
          <div className={classes.sectionHead}>
            <div className={classes.titles}>
              <p className={classes.eyebrow}>I corsi</p>
              <h2 id="corsi-title" className={classes.sectionTitle}>Guarda un estratto, poi scegli il tuo percorso</h2>
            </div>
            <p className={classes.aside}>Ogni corso ha un video d'esempio: è una lezione vera, così sai già cosa ti aspetta.</p>
          </div>
          <div className={classes.cards}>
            {COURSES.map((course) => (
              <article key={course.title} className={classes.card}>
                <video controls preload="none" poster={course.poster} className={classes.video} aria-label={`Video d'esempio del corso ${course.title}`}>
                  <source src={course.video} type="video/mp4" />
                </video>
                <div className={classes.cardBody}>
                  <div className={classes.tags}>
                    <span className={classes.tag}>{course.level}</span>
                    <span className={classes.tag}>{course.length}</span>
                  </div>
                  <h3 className={classes.cardTitle}>{course.title}</h3>
                  <p className={classes.cardText}>{course.text}</p>
                  <div className={classes.cardFooter}>
                    <span className={classes.price}>[PREZZO]</span>
                    <a href="#iscrizione" className={classes.more}>Dettagli<Icon name="arrow" /></a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="metodo" aria-labelledby="metodo-title" className={classes.alt}>
          <div className={classes.section}>
            <div className={classes.titles}>
              <p className={classes.eyebrow}>Il metodo</p>
              <h2 id="metodo-title" className={classes.sectionTitle}>Tre passi, un portfolio</h2>
            </div>
            <ol className={classes.steps}>
              {STEPS.map((step, i) => (
                <li key={step.title} className={classes.step}>
                  <span className={classes.stepNumber}>{String(i + 1).padStart(2, '0')}</span>
                  <h3 className={classes.stepTitle}>{step.title}</h3>
                  <p className={classes.stepText}>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="sede" aria-labelledby="sede-title" className={classes.section}>
          <div className={classes.sectionHead}>
            <div className={classes.titles}>
              <p className={classes.eyebrow}>La sede</p>
              <h2 id="sede-title" className={classes.sectionTitle}>Online quando vuoi, in sede quando serve</h2>
            </div>
            <address className={classes.address}>
              [INDIRIZZO], [CITTÀ]<br />Aperta dal lunedì al venerdì, [ORARI]
            </address>
          </div>
          <div className={classes.bento}>
            {PHOTOS.map((photo) => (
              <img
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className={[classes.photo, ...photo.size.map((s) => classes[s])].join(' ')}
              />
            ))}
            <div className={classes.openDay}>
              <p className={classes.openDayTitle}>Vieni a trovarci per un open day</p>
              <a href="#iscrizione" className={classes.openDayLink}>Prenota la visita</a>
            </div>
          </div>
        </section>

        <section id="iscrizione" aria-label="Iscrizione" />
      </main>

      <footer className={classes.footer}>
        <div className={classes.footerInner}>
          <p><span className={classes.footerBrand}>Nexo Academy</span> · progetto didattico, accademia fittizia</p>
          <ul className={classes.footerLinks}>
            <li><a href="#corsi">Corsi</a></li>
            <li><a href="#sede">Sede</a></li>
            <li><a href="#iscrizione">Contatti</a></li>
          </ul>
        </div>
      </footer>
    </div>
  )
}

export default Showcase
