import { useState } from 'react'
import { Button, Group, Modal, NativeSelect, Stack, Table, Text } from '@mantine/core'
import { activateCourse, createCourse, deactivateCourse, deleteCourse, listCategories, listCourses, updateCourse } from '../api'
import { useList } from '../hooks/useList'
import { useOptions } from '../hooks/useOptions'
import { categoryOptions } from '../options'
import CourseForm from '../components/CourseForm'
import ConfirmModal from '../components/ConfirmModal'
import EmptyState from '../components/EmptyState'
import FilterBar from '../components/FilterBar'
import Icon from '../components/Icon'
import Loading from '../components/Loading'
import Message from '../components/Message'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import TableCard from '../components/TableCard'

const STATI = [
  { value: '', label: 'Tutti' },
  { value: 'true', label: 'Attivo' },
  { value: 'false', label: 'Non attivo' },
]

const NO_FILTERS = { categoria: '', attivo: '' }

function Courses() {
  const {
    items: courses, filters, error, message, setError, setMessage, clearMessages, changeFilter, resetFilters, reload, act,
  } = useList(listCourses, NO_FILTERS)
  const categories = useOptions(listCategories, [], setError)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  function openForm(course) {
    clearMessages()
    setEditing(course)
    setFormOpen(true)
  }

  async function save(data) {
    if (editing) await updateCourse(editing.id, data)
    else await createCourse(data)
    setFormOpen(false)
    setMessage(editing ? 'Corso modificato' : 'Corso creato')
    await reload()
  }

  async function toggleActive(course) {
    setBusyId(course.id)
    await act(async () => {
      if (course.attivo) await deactivateCourse(course.id)
      else await activateCourse(course.id)
      return course.attivo ? `"${course.titolo}" disattivato` : `"${course.titolo}" attivato`
    })
    setBusyId(null)
  }

  function askDelete(course) {
    clearMessages()
    setToDelete(course)
  }

  async function confirmDelete() {
    await act(async () => {
      await deleteCourse(toDelete.id)
      return `"${toDelete.titolo}" eliminato`
    })
    setToDelete(null)
  }

  return (
    <>
      <PageHeader
        title="Catalogo corsi"
        subtitle="Tutti i corsi dell'Academy."
        action={
          <Button leftSection={<Icon name="plus" />} onClick={() => openForm(null)} disabled={!categories.length}>
            Nuovo corso
          </Button>
        }
      />

      {error && <Message error mb={28}>{error}</Message>}
      {message && <Message mb={28}>{message}</Message>}

      <FilterBar onReset={resetFilters}>
        <NativeSelect
          label="Categoria"
          value={filters.categoria}
          onChange={(e) => changeFilter('categoria', e.currentTarget.value)}
          data={categoryOptions(categories)}
        />
        <NativeSelect
          label="Stato"
          value={filters.attivo}
          onChange={(e) => changeFilter('attivo', e.currentTarget.value)}
          data={STATI}
        />
      </FilterBar>

      {!courses && !error && <Loading text="Caricamento dei corsi…" />}

      {courses && courses.length === 0 && <EmptyState>Nessun corso trovato.</EmptyState>}

      {courses && courses.length > 0 && (
        <TableCard label="Catalogo corsi" minWidth={900}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Corso</Table.Th>
              <Table.Th>Categoria</Table.Th>
              <Table.Th>Durata (ore)</Table.Th>
              <Table.Th>Obbligatorio</Table.Th>
              <Table.Th>Stato</Table.Th>
              <Table.Th>Azioni</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {courses.map((c) => (
              <Table.Tr key={c.id}>
                <Table.Td>
                  <Stack gap={2} miw={220}>
                    <Text fw={600}>{c.titolo}</Text>
                    {c.descrizione && <Text fz={13} c="dimmed" lineClamp={2}>{c.descrizione}</Text>}
                  </Stack>
                </Table.Td>
                <Table.Td>{c.categoria}</Table.Td>
                <Table.Td>{c.durataOre.toLocaleString('it-IT')}</Table.Td>
                <Table.Td>{c.obbligatorio ? 'Sì' : 'No'}</Table.Td>
                <Table.Td><StatusBadge status={c.attivo ? 'attivo' : 'nonAttivo'} /></Table.Td>
                <Table.Td>
                  <Group gap={8} wrap="nowrap">
                    <Button variant="default" onClick={() => openForm(c)}>Modifica</Button>
                    <Button variant="default" loading={busyId === c.id} onClick={() => toggleActive(c)}>
                      {c.attivo ? 'Disattiva' : 'Attiva'}
                    </Button>
                    <Button variant="outline" color="red" onClick={() => askDelete(c)}>Elimina</Button>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </TableCard>
      )}

      <Modal opened={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Modifica corso' : 'Nuovo corso'} size="lg">
        <CourseForm course={editing} categories={categories} save={save} cancel={() => setFormOpen(false)} />
      </Modal>

      <ConfirmModal
        opened={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        title="Eliminare questo corso?"
        confirmLabel="Elimina"
      >
        {toDelete && (
          <Text c="var(--text-soft)">
            Il corso <Text span fw={600} c="var(--text)">{toDelete.titolo}</Text> verrà cancellato. L'operazione non si
            può annullare. Un corso con assegnazioni non si può eliminare: in quel caso puoi disattivarlo.
          </Text>
        )}
      </ConfirmModal>
    </>
  )
}

export default Courses
