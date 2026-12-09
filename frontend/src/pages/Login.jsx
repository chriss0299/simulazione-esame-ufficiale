import { useState } from 'react'
import { Alert, Anchor, Button, PasswordInput, Stack, TextInput } from '@mantine/core'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import AuthCard from '../components/AuthCard'
import Message from '../components/Message'
import { login } from '../api'
import { saveSession } from '../auth'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))

    setError('')
    setLoading(true)
    try {
      saveSession(await login(data))
      navigate('/app', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Accedi"
      subtitle="Entra con il tuo account Academy."
      footer={<>Non hai un account? <Anchor component={Link} to="/register" underline="always">Registrati</Anchor></>}
    >
      {location.state?.registered && !error && <Message>Registrazione completata: ora puoi accedere</Message>}
      {params.has('expired') && !error && (
        <Alert color="yellow" role="status">Sessione scaduta, accedi di nuovo</Alert>
      )}
      {error && <Message error>{error}</Message>}

      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          <TextInput name="email" type="email" required autoComplete="email" label="Email" />
          <PasswordInput name="password" required autoComplete="current-password" label="Password" />
          <Button type="submit" loading={loading} fullWidth h={50} mt={6}>Accedi</Button>
        </Stack>
      </form>
    </AuthCard>
  )
}

export default Login
