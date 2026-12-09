const STATUSES = [
  { value: 'assegnato', label: 'Assegnato' },
  { value: 'completato', label: 'Completato' },
  { value: 'scaduto', label: 'Scaduto' },
  { value: 'annullato', label: 'Annullato' },
]

export const STATUS_OPTIONS = [{ value: '', label: 'Tutti' }, ...STATUSES]
export const EDITABLE_STATUS_OPTIONS = STATUSES.filter((s) => s.value !== 'scaduto')

export function categoryOptions(categories, first = { value: '', label: 'Tutte' }) {
  return [first, ...categories.map((c) => ({ value: String(c.id), label: c.nome }))]
}

export function courseOptions(courses, first = { value: '', label: 'Tutti' }) {
  return [first, ...courses.map((c) => ({ value: String(c.id), label: c.titolo }))]
}

export function studentOptions(students, first = { value: '', label: 'Tutti' }) {
  return [first, ...students.map((s) => ({ value: String(s.id), label: `${s.cognome} ${s.nome}` }))]
}
