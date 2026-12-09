import { useState } from 'react'
import { Button, Group, PasswordInput, SimpleGrid, Stack, TextInput } from '@mantine/core'
import Message from './Message'

function StudentForm({ save, cancel }) {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))

    setError('')
    setLoading(true)
    try {
      await save(data)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        {error && <Message error>{error}</Message>}

        <SimpleGrid cols={{ base: 1, xs: 2 }}>
          <TextInput name="nome" required maxLength={50} label="Nome" />
          <TextInput name="cognome" required maxLength={50} label="Cognome" />
        </SimpleGrid>
        <TextInput name="email" type="email" required maxLength={100} label="Email" />
        <PasswordInput
          name="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          label="Password"
          description="Almeno 8 caratteri"
        />

        <Group justify="flex-end" mt="sm">
          <Button variant="default" onClick={cancel} disabled={loading}>Annulla</Button>
          <Button type="submit" loading={loading}>Crea studente</Button>
        </Group>
      </Stack>
    </form>
  )
}

export default StudentForm
