import { Badge, Box } from '@mantine/core'

const STATUSES = {
  assegnato: { label: 'Assegnato', color: 'blue' },
  completato: { label: 'Completato', color: 'green' },
  scaduto: { label: 'Scaduto', color: 'red' },
  annullato: { label: 'Annullato', color: 'gray' },
  attivo: { label: 'Attivo', color: 'green' },
  nonAttivo: { label: 'Non attivo', color: 'gray' },
}

function StatusBadge({ status }) {
  const { label, color } = STATUSES[status] ?? { label: status, color: 'gray' }
  return (
    <Badge
      color={color}
      size="lg"
      fz={13}
      miw="max-content"
      leftSection={<Box w={6} h={6} bg="currentColor" bdrs="50%" />}
    >
      {label}
    </Badge>
  )
}

export default StatusBadge
