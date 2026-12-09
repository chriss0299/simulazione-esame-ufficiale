import { Paper, Text } from '@mantine/core'

function EmptyState({ children }) {
  return (
    <Paper withBorder p="xl">
      <Text c="dimmed" ta="center">{children}</Text>
    </Paper>
  )
}

export default EmptyState
