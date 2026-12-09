import { Center, Group, Text } from '@mantine/core'
import { Link } from 'react-router'

function Brand({ to = '/app', name = 'Academy', letter = 'A', size = 30, fz = 19 }) {
  return (
    <Group component={Link} to={to} gap={10} wrap="nowrap" td="none" c="var(--text)">
      <Center
        aria-hidden="true"
        w={size}
        h={size}
        bg="var(--accent)"
        c="var(--bg)"
        ff="heading"
        fw={700}
        fz={size * 0.57}
        bdrs={8}
      >
        {letter}
      </Center>
      <Text ff="heading" fw={700} fz={fz}>{name}</Text>
    </Group>
  )
}

export default Brand
