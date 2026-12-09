import { useState } from 'react'
import { Button, Modal, Table, Text } from '@mantine/core'
import { listStudents, register } from '../api'
import { useList } from '../hooks/useList'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import Loading from '../components/Loading'
import Message from '../components/Message'
import PageHeader from '../components/PageHeader'
import StudentForm from '../components/StudentForm'
import TableCard from '../components/TableCard'

function Students() {
  const { items: students, error, message, setMessage, clearMessages, reload } = useList(listStudents)
  const [formOpen, setFormOpen] = useState(false)

  function openForm() {
    clearMessages()
    setFormOpen(true)
  }

  async function save(data) {
    const student = await register(data)
    setFormOpen(false)
    setMessage(`${student.nome} ${student.cognome} è stato aggiunto: può accedere con ${student.email}`)
    await reload()
  }

  const subtitle = students && (
    <>
      <Text span inherit fw={700} c="var(--text)">
        {students.length === 1 ? '1 studente' : `${students.length} studenti`}
      </Text>{' '}
      iscritti all'Academy.
    </>
  )

  return (
    <>
      <PageHeader
        title="Studenti"
        subtitle={subtitle}
        action={<Button leftSection={<Icon name="plus" />} onClick={openForm}>Nuovo studente</Button>}
      />

      {error && <Message error mb={28}>{error}</Message>}
      {message && <Message mb={28}>{message}</Message>}

      {!students && !error && <Loading text="Caricamento degli studenti…" />}

      {students && students.length === 0 && <EmptyState>Nessuno studente registrato.</EmptyState>}

      {students && students.length > 0 && (
        <TableCard label="Studenti" minWidth={500}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Cognome e nome</Table.Th>
              <Table.Th>Email</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {students.map((s) => (
              <Table.Tr key={s.id}>
                <Table.Td fw={600}>{s.cognome} {s.nome}</Table.Td>
                <Table.Td>{s.email}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </TableCard>
      )}

      <Modal opened={formOpen} onClose={() => setFormOpen(false)} title="Nuovo studente">
        <StudentForm save={save} cancel={() => setFormOpen(false)} />
      </Modal>
    </>
  )
}

export default Students
