import { useEffect, useState } from 'react'
import { Anchor, Badge, Center, Group, Paper, SimpleGrid, Table, Text, Title } from '@mantine/core'
import { Link } from 'react-router'
import { listAssignments } from '../api'
import { readUser } from '../auth'
import { formatDate } from '../format'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import Loading from '../components/Loading'
import Message from '../components/Message'
import PageHeader from '../components/PageHeader'
import TableCard from '../components/TableCard'

const SHORTCUTS = [
  { to: '/app/corsi', title: 'Catalogo corsi', text: 'Crea, modifica e attiva i corsi.', icon: 'book' },
  { to: '/app/assegnazioni', title: 'Assegnazioni', text: 'Assegna i corsi e segui le scadenze.', icon: 'list' },
  { to: '/app/studenti', title: 'Studenti', text: 'Consulta e aggiungi gli studenti.', icon: 'users' },
  { to: '/app/statistiche', title: 'Statistiche', text: 'Controlla le percentuali di completamento.', icon: 'chart' },
]

function Counter({ label, value, color }) {
  return (
    <Paper withBorder p={24}>
      <Text fz={14} c="dimmed" mb={8}>{label}</Text>
      <Text ff="heading" fw={700} fz={44} lh={1} c={color}>{value}</Text>
    </Paper>
  )
}

function StudentSummary() {
  const [assignments, setAssignments] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    listAssignments()
      .then(setAssignments)
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <Message error>{error}</Message>
  if (!assignments) return <Loading text="Caricamento dei tuoi corsi…" />

  const count = (stato) => assignments.filter((a) => a.stato === stato).length
  const upcoming = assignments
    .filter((a) => a.stato === 'assegnato')
    .sort((a, b) => a.dataScadenza.localeCompare(b.dataScadenza))
    .slice(0, 5)

  return (
    <>
      <SimpleGrid cols={{ base: 1, xs: 3 }} spacing={20} mb={28}>
        <Counter label="Da completare" value={count('assegnato')} color="var(--accent)" />
        <Counter label="Scaduti" value={count('scaduto')} color="var(--danger)" />
        <Counter label="Completati" value={count('completato')} color="var(--success)" />
      </SimpleGrid>

      <section aria-labelledby="scadenze-title">
        <Group justify="space-between" mb="md">
          <Title order={2} id="scadenze-title">Prossime scadenze</Title>
          <Anchor component={Link} to="/app/i-miei-corsi" fw={600} underline="never">
            <Group gap={8} mih={44}>Vai a I miei corsi<Icon name="arrow" /></Group>
          </Anchor>
        </Group>
        {upcoming.length === 0 ? (
          <EmptyState>Nessun corso in scadenza.</EmptyState>
        ) : (
          <TableCard label="Prossime 5 scadenze" minWidth={500}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Corso</Table.Th>
                <Table.Th>Categoria</Table.Th>
                <Table.Th>Scadenza</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {upcoming.map((a) => (
                <Table.Tr key={a.id}>
                  <Table.Td>
                    {a.corso}
                    {a.obbligatorio && <Badge radius={6} size="md" fz={12} ml={8}>Obbligatorio</Badge>}
                  </Table.Td>
                  <Table.Td>{a.categoria}</Table.Td>
                  <Table.Td>{formatDate(a.dataScadenza)}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </TableCard>
        )}
      </section>
    </>
  )
}

function TeacherShortcuts() {
  return (
    <SimpleGrid cols={{ base: 1, xs: 2, lg: 3 }} spacing={20}>
      {SHORTCUTS.map((s) => (
        <Paper key={s.to} component={Link} to={s.to} withBorder p={28} c="var(--text)" td="none">
          <Center w={48} h={48} mb={14} bg="color-mix(in srgb, var(--accent) 12%, transparent)" c="var(--accent)" bdrs={14}>
            <Icon name={s.icon} size={24} />
          </Center>
          <Text ff="heading" fw={600} fz={22} mb={14}>{s.title}</Text>
          <Text c="dimmed" mb={14}>{s.text}</Text>
          <Group gap={8} c="var(--accent)" fw={600}>Apri<Icon name="arrow" /></Group>
        </Paper>
      ))}
    </SimpleGrid>
  )
}

function Home() {
  const user = readUser()
  const isStudent = user.ruolo === 'studente'

  return (
    <>
      <PageHeader
        title={`Ciao ${user.nome}`}
        subtitle={isStudent ? 'Ecco a che punto sei con i tuoi corsi.' : 'Da qui gestisci corsi, assegnazioni e studenti.'}
      />
      {isStudent ? <StudentSummary /> : <TeacherShortcuts />}
    </>
  )
}

export default Home
