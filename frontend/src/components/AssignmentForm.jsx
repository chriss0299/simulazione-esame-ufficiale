import { useState } from 'react'
import { Button, Group, NativeSelect, Paper, SimpleGrid, Stack, TextInput } from '@mantine/core'
import { today } from '../format'
import { courseOptions, EDITABLE_STATUS_OPTIONS, studentOptions } from '../options'
import Info from './Info'
import Message from './Message'

function AssignmentForm({ assignment, courses, students, save, cancel }) {
  const [dataAssegnazione, setDataAssegnazione] = useState(assignment?.dataAssegnazione ?? today())
  const [stato, setStato] = useState(!assignment || assignment.stato === 'scaduto' ? 'assegnato' : assignment.stato)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))

    setError('')
    if (data.dataAssegnazione < today() && data.dataAssegnazione !== assignment?.dataAssegnazione) {
      setError('La data di assegnazione non può essere nel passato')
      return
    }
    if (data.dataScadenza < data.dataAssegnazione) {
      setError('La data di scadenza non può precedere la data di assegnazione')
      return
    }
    if (data.dataCompletamento && data.dataCompletamento < data.dataAssegnazione) {
      setError('La data di completamento non può precedere la data di assegnazione')
      return
    }
    if (!assignment) {
      data.corsoId = Number(data.corsoId)
      data.studenteId = Number(data.studenteId)
    }

    setLoading(true)
    try {
      await save(data)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        {error && <Message error>{error}</Message>}

        {assignment ? (
          <Paper withBorder bg="var(--bg)" radius="lg" p={20}>
            <SimpleGrid cols={2}>
              <Info label="Studente" value={assignment.studente} />
              <Info label="Corso" value={assignment.corso} />
            </SimpleGrid>
          </Paper>
        ) : (
          <>
            <NativeSelect
              name="corsoId"
              required
              label="Corso (solo corsi attivi)"
              defaultValue=""
              data={courseOptions(courses.filter((c) => c.attivo), { value: '', label: 'Scegli un corso', disabled: true })}
            />
            <NativeSelect
              name="studenteId"
              required
              label="Studente"
              defaultValue=""
              data={studentOptions(students, { value: '', label: 'Scegli uno studente', disabled: true })}
            />
          </>
        )}

        <SimpleGrid cols={{ base: 1, xs: 2 }}>
          <TextInput
            name="dataAssegnazione"
            type="date"
            required
            label="Data di assegnazione"
            min={assignment?.dataAssegnazione < today() ? undefined : today()}
            value={dataAssegnazione}
            onChange={(e) => setDataAssegnazione(e.currentTarget.value)}
          />
          <TextInput
            name="dataScadenza"
            type="date"
            required
            label="Scadenza"
            min={dataAssegnazione}
            defaultValue={assignment?.dataScadenza ?? ''}
          />
        </SimpleGrid>

        {assignment && (
          <SimpleGrid cols={{ base: 1, xs: 2 }}>
            <NativeSelect
              name="stato"
              required
              label="Stato"
              description="Scaduto si calcola da solo dalla data di scadenza"
              value={stato}
              onChange={(e) => setStato(e.currentTarget.value)}
              data={EDITABLE_STATUS_OPTIONS}
            />
            {stato === 'completato' && (
              <TextInput
                name="dataCompletamento"
                type="date"
                required
                label="Data di completamento"
                min={dataAssegnazione}
                max={today()}
                defaultValue={assignment.dataCompletamento ?? today()}
              />
            )}
          </SimpleGrid>
        )}

        <Group justify="flex-end" mt="sm">
          <Button variant="default" onClick={cancel} disabled={loading}>Annulla</Button>
          <Button type="submit" loading={loading}>{assignment ? 'Salva modifiche' : 'Salva assegnazione'}</Button>
        </Group>
      </Stack>
    </form>
  )
}

export default AssignmentForm
