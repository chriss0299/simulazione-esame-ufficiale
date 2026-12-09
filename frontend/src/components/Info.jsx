import { Text } from '@mantine/core'

function Info({ label, value }) {
  return (
    <div>
      <Text fz={13} c="dimmed">{label}</Text>
      <Text fw={600}>{value}</Text>
    </div>
  )
}

export default Info
