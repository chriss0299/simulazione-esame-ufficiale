import { Box, Group, NativeSelect, Progress, Table, Text } from '@mantine/core'
import { getStatistics, listCategories, listStudents } from '../api'
import { formatMonth, today } from '../format'
import { useList } from '../hooks/useList'
import { useOptions } from '../hooks/useOptions'
import { categoryOptions, studentOptions } from '../options'
import EmptyState from '../components/EmptyState'
import FilterBar from '../components/FilterBar'
import Loading from '../components/Loading'
import Message from '../components/Message'
import PageHeader from '../components/PageHeader'
import TableCard from '../components/TableCard'

const YEAR = Number(today().slice(0, 4))
const MONTHS = Array.from({ length: 36 }, (_, i) => {
  const value = new Date(YEAR + 1, 11 - i).toLocaleDateString('sv-SE').slice(0, 7)
  return { value, label: formatMonth(value) }
})

const PERIODS = [
  { value: 'tutto', label: 'Tutti i mesi' },
  { value: 'mese', label: 'Un mese' },
  { value: 'periodo', label: 'Da un mese a un altro' },
]

const NO_MONTH = { value: '', label: 'Scegli un mese' }
const NO_FILTERS = { periodo: 'tutto', mese: '', da: '', a: '', categoria: '', studente: '' }
const NO_OPTIONS = [[], []]
const loadOptions = () => Promise.all([listCategories(), listStudents()])

const LEGEND = [
  { label: '75% o più', color: 'var(--success)' },
  { label: 'Da 40% a 74%', color: 'var(--warning)' },
  { label: 'Sotto 40%', color: 'var(--danger)' },
]

const percentText = (value) => `${value.toLocaleString('it-IT', { maximumFractionDigits: 2 })}%`
const progressColor = (value) => (value >= 75 ? 'var(--success)' : value >= 40 ? 'var(--warning)' : 'var(--danger)')

function toQuery({ periodo, mese, da, a, categoria, studente }) {
  if (periodo === 'mese') return { mese, categoria, studente }
  if (periodo === 'periodo') return { da, a, categoria, studente }
  return { categoria, studente }
}

const loadStatistics = (filters) => getStatistics(toQuery(filters))

function Completion({ value }) {
  return (
    <Group gap={12} wrap="nowrap" miw={220}>
      <Progress value={value} color={progressColor(value)} size={10} radius="xl" bg="var(--chip)" flex={1} aria-hidden="true" />
      <Text w={64} ta="right" fw={600} style={{ fontVariantNumeric: 'tabular-nums' }}>{percentText(value)}</Text>
    </Group>
  )
}

function Statistics() {
  const { items: rows, filters, error, setError, changeFilter, resetFilters } = useList(loadStatistics, NO_FILTERS)
  const [categories, students] = useOptions(loadOptions, NO_OPTIONS, setError)

  const assegnati = rows?.reduce((sum, r) => sum + r.numeroAssegnazioni, 0) ?? 0
  const completati = rows?.reduce((sum, r) => sum + r.numeroCompletamenti, 0) ?? 0
  const totale = assegnati ? Math.round((completati / assegnati) * 10000) / 100 : 0

  return (
    <>
      <PageHeader title="Statistiche" subtitle="Completamento dei corsi per mese di assegnazione e categoria." />

      {error && <Message error mb={28}>{error}</Message>}

      <FilterBar onReset={resetFilters}>
        <NativeSelect
          label="Periodo"
          value={filters.periodo}
          onChange={(e) => changeFilter('periodo', e.currentTarget.value)}
          data={PERIODS}
        />
        {filters.periodo === 'mese' && (
          <NativeSelect
            label="Mese"
            value={filters.mese}
            onChange={(e) => changeFilter('mese', e.currentTarget.value)}
            data={[NO_MONTH, ...MONTHS]}
          />
        )}
        {filters.periodo === 'periodo' && (
          <>
            <NativeSelect
              label="Da"
              value={filters.da}
              onChange={(e) => changeFilter('da', e.currentTarget.value)}
              data={[NO_MONTH, ...MONTHS]}
            />
            <NativeSelect
              label="A"
              value={filters.a}
              onChange={(e) => changeFilter('a', e.currentTarget.value)}
              data={[NO_MONTH, ...MONTHS]}
            />
          </>
        )}
        <NativeSelect
          label="Categoria"
          value={filters.categoria}
          onChange={(e) => changeFilter('categoria', e.currentTarget.value)}
          data={categoryOptions(categories)}
        />
        <NativeSelect
          label="Studente"
          value={filters.studente}
          onChange={(e) => changeFilter('studente', e.currentTarget.value)}
          data={studentOptions(students)}
        />
      </FilterBar>

      {!rows && !error && <Loading text="Caricamento delle statistiche…" />}

      {rows && rows.length === 0 && <EmptyState>Nessuna assegnazione per i filtri scelti.</EmptyState>}

      {rows && rows.length > 0 && (
        <TableCard label="Statistiche di completamento" minWidth={760}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Mese</Table.Th>
              <Table.Th>Categoria</Table.Th>
              <Table.Th>Assegnati</Table.Th>
              <Table.Th>Completati</Table.Th>
              <Table.Th>Completamento</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((r) => (
              <Table.Tr key={`${r.mese}-${r.categoria}`}>
                <Table.Td tt="capitalize">{formatMonth(r.mese)}</Table.Td>
                <Table.Td>{r.categoria}</Table.Td>
                <Table.Td>{r.numeroAssegnazioni}</Table.Td>
                <Table.Td>{r.numeroCompletamenti}</Table.Td>
                <Table.Td><Completion value={r.percentualeCompletamento} /></Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
          <Table.Tfoot>
            <Table.Tr fw={700}>
              <Table.Td colSpan={2}>Totale</Table.Td>
              <Table.Td>{assegnati}</Table.Td>
              <Table.Td>{completati}</Table.Td>
              <Table.Td><Completion value={totale} /></Table.Td>
            </Table.Tr>
          </Table.Tfoot>
        </TableCard>
      )}

      <Group component="p" gap={20} mt={28} mb={0} fz={14} c="dimmed">
        {LEGEND.map((item) => (
          <Group key={item.label} component="span" gap={8}>
            <Box component="span" w={12} h={12} bg={item.color} bdrs={3} aria-hidden="true" />
            {item.label}
          </Group>
        ))}
        <span>Le assegnazioni annullate non sono contate.</span>
      </Group>
    </>
  )
}

export default Statistics
