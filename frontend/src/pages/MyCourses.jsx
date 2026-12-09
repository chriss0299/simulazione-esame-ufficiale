import { useState } from 'react'
import { Badge, Button, Group, Modal, NativeSelect, Paper, SimpleGrid, Stack, Text, TextInput } from '@mantine/core'
import { completeAssignment, listAssignments, listCategories } from '../api'
import { formatDate, hoursText, today } from '../format'
import { useList } from '../hooks/useList'
import { useOptions } from '../hooks/useOptions'
import { categoryOptions, STATUS_OPTIONS } from '../options'
import AssignmentsTable from '../components/AssignmentsTable'
import ConfirmModal from '../components/ConfirmModal'
import FilterBar from '../components/FilterBar'
import Icon from '../components/Icon'
import Info from '../components/Info'
import Loading from '../components/Loading'
import Message from '../components/Message'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'

const NO_FILTERS = { stato: '', categoria: '', scadenzaDa: '', scadenzaA: '' }

const isOpen = (a) => a.stato === 'assegnato' || a.stato === 'scaduto'
const canComplete = (a) => isOpen(a) && a.dataAssegnazione <= today()

function MyCourses() {
  const {
    items: assignments, filters, error, message, setError, clearMessages, changeFilter, resetFilters, act,
  } = useList(listAssignments, NO_FILTERS)
  const categories = useOptions(listCategories, [], setError)
  const [detail, setDetail] = useState(null)
  const [toComplete, setToComplete] = useState(null)

  function askComplete(assignment) {
    clearMessages()
    setToComplete(assignment)
  }

  async function confirmComplete() {
    await act(async () => {
      await completeAssignment(toComplete.id)
      setDetail(null)
      return 'Corso segnato come completato'
    })
    setToComplete(null)
  }

  const completeButton = (a) => (
    <Button leftSection={<Icon name="check" />} onClick={() => askComplete(a)}>Segna come completato</Button>
  )

  return (
    <>
      <PageHeader title="I miei corsi" subtitle="I corsi che ti sono stati assegnati." />

      {error && <Message error mb={28}>{error}</Message>}
      {message && <Message mb={28}>{message}</Message>}

      <FilterBar onReset={resetFilters}>
        <NativeSelect
          label="Stato"
          value={filters.stato}
          onChange={(e) => changeFilter('stato', e.currentTarget.value)}
          data={STATUS_OPTIONS}
        />
        <NativeSelect
          label="Categoria"
          value={filters.categoria}
          onChange={(e) => changeFilter('categoria', e.currentTarget.value)}
          data={categoryOptions(categories)}
        />
        <TextInput
          type="date"
          label="Scadenza dal"
          value={filters.scadenzaDa}
          onChange={(e) => changeFilter('scadenzaDa', e.currentTarget.value)}
        />
        <TextInput
          type="date"
          label="Scadenza al"
          min={filters.scadenzaDa || undefined}
          value={filters.scadenzaA}
          onChange={(e) => changeFilter('scadenzaA', e.currentTarget.value)}
        />
      </FilterBar>

      {!assignments && !error && <Loading text="Caricamento dei tuoi corsi…" />}

      {assignments && (
        <AssignmentsTable
          assignments={assignments}
          label="I miei corsi"
          emptyText="Nessun corso trovato."
          actions={(a) => (
            <>
              <Button variant="default" onClick={() => setDetail(a)}>Dettaglio</Button>
              {canComplete(a) && completeButton(a)}
            </>
          )}
        />
      )}

      <Modal opened={Boolean(detail)} onClose={() => setDetail(null)} title={detail?.corso} size="lg">
        {detail && (
          <Stack gap="md">
            <Group gap="xs">
              <StatusBadge status={detail.stato} />
              {detail.obbligatorio && <Badge radius={6} size="md" fz={12}>Obbligatorio</Badge>}
            </Group>
            {detail.descrizione && <Text c="var(--text-soft)">{detail.descrizione}</Text>}
            <Paper withBorder bg="var(--bg)" radius="lg" p={20}>
              <SimpleGrid cols={{ base: 2, xs: 3 }} spacing="md" verticalSpacing="md">
                <Info label="Categoria" value={detail.categoria} />
                <Info label="Durata" value={hoursText(detail.durataOre)} />
                <Info label="Assegnato il" value={formatDate(detail.dataAssegnazione)} />
                <Info label="Scadenza" value={formatDate(detail.dataScadenza)} />
                <Info label="Completato il" value={detail.dataCompletamento ? formatDate(detail.dataCompletamento) : '—'} />
              </SimpleGrid>
            </Paper>
            {isOpen(detail) && !canComplete(detail) && (
              <Text fz={14} c="dimmed">Il corso inizia il {formatDate(detail.dataAssegnazione)}: potrai completarlo da quel giorno.</Text>
            )}
            <Group justify="flex-end" mt="sm">
              <Button variant="default" onClick={() => setDetail(null)}>Chiudi</Button>
              {canComplete(detail) && completeButton(detail)}
            </Group>
          </Stack>
        )}
      </Modal>

      <ConfirmModal
        opened={Boolean(toComplete)}
        onClose={() => setToComplete(null)}
        onConfirm={confirmComplete}
        title="Segnare il corso come completato?"
        confirmLabel="Sì, completato"
        confirmColor="lime"
      >
        {toComplete && (
          <Text c="var(--text-soft)">
            Stai per segnare <Text span fw={600} c="var(--text)">{toComplete.corso}</Text> come completato. La data di
            completamento sarà quella di oggi, <Text span fw={600} c="var(--text)">{formatDate(today())}</Text>.
          </Text>
        )}
      </ConfirmModal>
    </>
  )
}

export default MyCourses
