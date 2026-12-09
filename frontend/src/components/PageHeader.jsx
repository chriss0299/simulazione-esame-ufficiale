import { Group, Stack, Text, Title } from '@mantine/core'

function PageHeader({ title, subtitle, action }) {
  return (
    <Group justify="space-between" align="flex-end" gap="md" mb={28}>
      <Stack gap={6}>
        <Title order={1}>{title}</Title>
        {subtitle && <Text c="dimmed">{subtitle}</Text>}
      </Stack>
      {action}
    </Group>
  )
}

export default PageHeader
