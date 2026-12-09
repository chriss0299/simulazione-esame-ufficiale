import { Center, Paper, Stack, Text, Title } from '@mantine/core'
import Brand from './Brand'

const GLOW = { backgroundImage: 'radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--accent) 8%, transparent), transparent 60%)' }

function AuthCard({ title, subtitle, footer, children }) {
  return (
    <Center mih="100vh" px={24} py={48} style={GLOW}>
      <Stack component="main" w="100%" maw={440} gap={28}>
        <Center>
          <Brand to="/" size={36} fz={22} />
        </Center>
        <Paper withBorder p={{ base: 24, xs: 36 }}>
          <Stack gap={22}>
            <Stack gap={6}>
              <Title order={1} fz={30} lh={1.15}>{title}</Title>
              <Text c="dimmed">{subtitle}</Text>
            </Stack>
            {children}
          </Stack>
        </Paper>
        <Text ta="center" c="dimmed">{footer}</Text>
      </Stack>
    </Center>
  )
}

export default AuthCard
