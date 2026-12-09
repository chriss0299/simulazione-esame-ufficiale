import { useState } from 'react'
import { Anchor, Button, PasswordInput, SimpleGrid, Stack, TextInput } from '@mantine/core'
import { Link, useNavigate } from 'react-router'
import AuthCard from '../components/AuthCard'
import Message from '../components/Message'
import { register } from '../api'

function Register() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))

    setError('')
    setLoading(true)
    try {
      await register(data)
      navigate('/login', { state: { registered: true } })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Crea il tuo account"
      subtitle="Ti registri come studente."
      footer={<>Hai già un account? <Anchor component={Link} to="/login" underline="always">Accedi</Anchor></>}
    >
      {error && <Message error>{error}</Message>}

      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          <SimpleGrid cols={{ base: 1, xs: 2 }}>
            <TextInput name="nome" required maxLength={50} autoComplete="given-name" label="Nome" />
            <TextInput name="cognome" required maxLength={50} autoComplete="family-name" label="Cognome" />
          </SimpleGrid>
          <TextInput name="email" type="email" required maxLength={100} autoComplete="email" label="Email" />
          <PasswordInput
            name="password"
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            label="Password"
            description="Almeno 8 caratteri"
          />
          <Button type="submit" loading={loading} fullWidth h={50} mt={6}>Registrati</Button>
        </Stack>
      </form>
    </AuthCard>
  )
}

export default Register
