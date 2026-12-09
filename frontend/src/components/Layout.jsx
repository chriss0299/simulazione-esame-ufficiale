import { useEffect, useState } from 'react'
import { ActionIcon, AppShell, Avatar, Button, Group, NavLink, Stack, Text } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router'
import { getProfile } from '../api'
import { clearSession, readToken, readUser, saveUser } from '../auth'
import { ROLE_LABELS } from '../format'
import Brand from './Brand'
import Icon from './Icon'

const MENU_ITEMS = [
  { to: '/app', label: 'Home', icon: 'home' },
  { to: '/app/i-miei-corsi', label: 'I miei corsi', icon: 'book', role: 'studente' },
  { to: '/app/corsi', label: 'Catalogo corsi', icon: 'book', role: 'docente' },
  { to: '/app/assegnazioni', label: 'Assegnazioni', icon: 'list', role: 'docente' },
  { to: '/app/studenti', label: 'Studenti', icon: 'users', role: 'docente' },
  { to: '/app/statistiche', label: 'Statistiche', icon: 'chart', role: 'docente' },
]

function Layout() {
  const [opened, { toggle, close }] = useDisclosure()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState(readUser)

  useEffect(() => {
    if (!readToken()) return
    getProfile()
      .then((profile) => {
        saveUser(profile)
        setUser(profile)
      })
      .catch(() => {})
  }, [])

  function logout() {
    clearSession()
    navigate('/login', { replace: true })
  }

  if (!user) return <Navigate to="/login" replace />

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{ width: 260, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding={{ base: 20, sm: 40 }}
    >
      <AppShell.Header px={{ base: 16, sm: 24 }}>
        <Group h="100%" justify="space-between" wrap="nowrap">
          <Group gap={12} wrap="nowrap">
            <ActionIcon
              hiddenFrom="sm"
              size={44}
              radius={12}
              variant={opened ? 'light' : 'default'}
              onClick={toggle}
              aria-label={opened ? 'Chiudi il menu' : 'Apri il menu'}
              aria-expanded={opened}
              aria-controls="menu"
            >
              <Icon name={opened ? 'close' : 'menu'} size={20} />
            </ActionIcon>
            <Brand />
          </Group>
          <Button variant="default" fw={500} fz={14} px={16} leftSection={<Icon name="logout" />} onClick={logout}>
            Esci
          </Button>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar id="menu" aria-label={`Menu ${user.ruolo}`} py={24} px={16}>
        <Group gap={12} p={12} mb={24} wrap="nowrap" bg="var(--surface)" bd="1px solid var(--border)" bdrs={14}>
          <Avatar size={44} variant="filled" color="dark.5" fz={15} aria-hidden="true">
            {user.nome[0]}{user.cognome[0]}
          </Avatar>
          <Stack gap={0} miw={0}>
            <Text fw={600} truncate>{user.nome} {user.cognome}</Text>
            <Text fz={13} c="var(--accent)">{ROLE_LABELS[user.ruolo] ?? user.ruolo}</Text>
          </Stack>
        </Group>
        <Stack gap={4}>
          {MENU_ITEMS.filter((item) => !item.role || item.role === user.ruolo).map((item) => {
            const active = pathname === item.to
            return (
              <NavLink
                key={item.to}
                component={Link}
                to={item.to}
                label={item.label}
                leftSection={<Icon name={item.icon} size={20} />}
                active={active}
                aria-current={active ? 'page' : undefined}
                onClick={close}
              />
            )
          })}
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}

export default Layout
