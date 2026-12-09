import { Loader, Paper, Stack, Text } from '@mantine/core'

function Loading({ text = 'Caricamento…' }) {
  return (
    <Paper withBorder role="status">
      <Stack mih={420} align="center" justify="center" gap="md">
        <Loader size="lg" />
        <Text c="dimmed">{text}</Text>
      </Stack>
    </Paper>
  )
}

export default Loading
