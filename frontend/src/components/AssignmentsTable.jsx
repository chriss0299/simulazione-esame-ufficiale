import { Badge, Group, Table } from '@mantine/core'
import { formatDate } from '../format'
import EmptyState from './EmptyState'
import StatusBadge from './StatusBadge'
import TableCard from './TableCard'

function AssignmentsTable({ assignments, actions, emptyText, label, showStudent = false }) {
  if (assignments.length === 0) {
    return <EmptyState>{emptyText}</EmptyState>
  }

  return (
    <TableCard label={label} minWidth={1100}>
      <Table.Thead>
        <Table.Tr>
          {showStudent && <Table.Th>Studente</Table.Th>}
          <Table.Th>Corso</Table.Th>
          <Table.Th>Categoria</Table.Th>
          {!showStudent && <Table.Th>Durata (ore)</Table.Th>}
          <Table.Th>Assegnato il</Table.Th>
          <Table.Th>Scadenza</Table.Th>
          <Table.Th>Completato il</Table.Th>
          <Table.Th>Stato</Table.Th>
          <Table.Th>Azioni</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {assignments.map((a) => (
          <Table.Tr key={a.id}>
            {showStudent && <Table.Td>{a.studente}</Table.Td>}
            <Table.Td>
              {a.corso}
              {a.obbligatorio && <Badge radius={6} size="md" fz={12} ml={8}>Obbligatorio</Badge>}
            </Table.Td>
            <Table.Td>{a.categoria}</Table.Td>
            {!showStudent && <Table.Td>{a.durataOre.toLocaleString('it-IT')}</Table.Td>}
            <Table.Td>{formatDate(a.dataAssegnazione)}</Table.Td>
            <Table.Td>{formatDate(a.dataScadenza)}</Table.Td>
            <Table.Td>{a.dataCompletamento ? formatDate(a.dataCompletamento) : '—'}</Table.Td>
            <Table.Td><StatusBadge status={a.stato} /></Table.Td>
            <Table.Td>
              <Group gap={8} wrap="nowrap">{actions(a)}</Group>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </TableCard>
  )
}

export default AssignmentsTable
