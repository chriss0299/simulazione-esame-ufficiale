export const ROLE_LABELS = { studente: 'Studente', docente: 'Docente' }

export function formatDate(date) {
  return date.split('-').reverse().join('/')
}

export function formatMonth(month) {
  const [year, number] = month.split('-').map(Number)
  return new Date(year, number - 1).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })
}

const ROME_DATE = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' })

export function today() {
  return ROME_DATE.format(new Date())
}

export function hoursText(count) {
  return count === 1 ? '1 ora' : `${count.toLocaleString('it-IT')} ore`
}
