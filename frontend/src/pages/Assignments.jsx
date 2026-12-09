import { useState } from 'react'
import { Button, Modal, NativeSelect, Text } from '@mantine/core'
import {
  cancelAssignment, createAssignment, deleteAssignment, listAssignments, listCategories, listCourses, listStudents,
  updateAssignment,
} from '../api'
import { useList } from '../hooks/useList'
import { useOptions } from '../hooks/useOptions'
import { categoryOptions, courseOptions, STATUS_OPTIONS, studentOptions } from '../options'
import AssignmentForm from '../components/AssignmentForm'
import AssignmentsTable from '../components/AssignmentsTable'
import ConfirmModal from '../components/ConfirmModal'
import FilterBar from '../components/FilterBar'
import Icon from '../components/Icon'
import Loading from '../components/Loading'
import Message from '../components/Message'
import PageHeader from '../components/PageHeader'

const NO_FILTERS = { studente: '', corso: '', categoria: '', stato: '' }
const NO_OPTIONS = [[], [], []]
const loadOptions = () => Promise.all([listStudents(), listCourses(), listCategories()])

const CONFIRMS = {
  annulla: {
    title: 'Annullare questa assegnazione?',
    confirmLabel: 'Annulla assegnazione',
    cancelLabel: 'Indietro',
    outcome: 'verrà annullata.',
  },
  elimina: {
    title: 'Eliminare questa assegnazione?',
    confirmLabel: 'Elimina',
    cancelLabel: 'Annulla',
    outcome: "verrà cancellata. L'operazione non si può annullare.",
  },
}

function Assignments() {
  const {
    items: assignments, filters, error, message, setError, setMessage, clearMessages, changeFilter, resetFilters, reload, act,
  } = useList(listAssignments, NO_FILTERS)
  const [students, courses, categories] = useOptions(loadOptions, NO_OPTIONS, setError)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [pending, setPending] = useState(null)

  function openForm(assignment) {
    clearMessages()
    setEditing(assignment)
    setFormOpen(true)
  }

  async function save(data) {
    if (editing) await updateAssignment(editing.id, data)
    else await createAssignment(data)
    setFormOpen(false)
    setMessage(editing ? 'Assegnazione modificata' : 'Corso assegnato')
    await reload()
  }

  function askConfirm(type, assignment) {
    clearMessages()
    setPending({ type, assignment })
  }

  async function confirm() {
    const { type, assignment } = pending
    await act(async () => {
      if (type === 'annulla') await cancelAssignment(assignment.id)
      else await deleteAssignment(assignment.id)
      return type === 'annulla' ? 'Assegnazione annullata' : 'Assegnazione eliminata'
    })
    setPending(null)
  }

  const isOpen = (a) => a.stato === 'assegnato' || a.stato === 'scaduto'
  const { outcome, ...confirmProps } = CONFIRMS[pending?.type ?? 'elimina']

  return (
    <>
      <PageHeader
        title="Assegnazioni"
        subtitle="Tutti i corsi assegnati agli studenti."
        action={
          <Button leftSection={<Icon name="plus" />} onClick={() => openForm(null)} disabled={!students.length || !courses.length}>
            Nuova assegnazione
          </Button>
        }
      />

      {error && <Message error mb={28}>{error}</Message>}
      {message && <Message mb={28}>{message}</Message>}

      <FilterBar onReset={resetFilters}>
        <NativeSelect
          label="Studente"
          value={filters.studente}
          onChange={(e) => changeFilter('studente', e.currentTarget.value)}
          data={studentOptions(students)}
        />
        <NativeSelect
          label="Corso"
          value={filters.corso}
          onChange={(e) => changeFilter('corso', e.currentTarget.value)}
          data={courseOptions(courses)}
        />
        <NativeSelect
          label="Categoria"
          value={filters.categoria}
          onChange={(e) => changeFilter('categoria', e.currentTarget.value)}
          data={categoryOptions(categories)}
        />
        <NativeSelect
          label="Stato"
          value={filters.stato}
          onChange={(e) => changeFilter('stato', e.currentTarget.value)}
          data={STATUS_OPTIONS}
        />
      </FilterBar>

      {!assignments && !error && <Loading text="Caricamento delle assegnazioni…" />}

      {assignments && (
        <AssignmentsTable
          assignments={assignments}
          showStudent
          label="Assegnazioni"
          emptyText="Nessuna assegnazione trovata."
          actions={(a) => (
            <>
              <Button variant="default" onClick={() => openForm(a)}>Modifica</Button>
              {isOpen(a) && <Button variant="default" onClick={() => askConfirm('annulla', a)}>Annulla</Button>}
              <Button variant="outline" color="red" onClick={() => askConfirm('elimina', a)}>Elimina</Button>
            </>
          )}
        />
      )}

      <Modal
        opened={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Modifica assegnazione' : 'Nuova assegnazione'}
        size="lg"
      >
        <AssignmentForm
          assignment={editing}
          courses={courses}
          students={students}
          save={save}
          cancel={() => setFormOpen(false)}
        />
      </Modal>

      <ConfirmModal
        opened={Boolean(pending)}
        onClose={() => setPending(null)}
        onConfirm={confirm}
        {...confirmProps}
      >
        {pending && (
          <Text c="var(--text-soft)">
            L'assegnazione di <Text span fw={600} c="var(--text)">{pending.assignment.corso}</Text> a{' '}
            <Text span fw={600} c="var(--text)">{pending.assignment.studente}</Text> {outcome}
          </Text>
        )}
      </ConfirmModal>
    </>
  )
}

export default Assignments
