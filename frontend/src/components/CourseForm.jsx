import { useState } from 'react'
import { Button, Checkbox, Group, NativeSelect, SimpleGrid, Stack, Text, Textarea, TextInput } from '@mantine/core'
import { categoryOptions } from '../options'
import Message from './Message'

function CourseForm({ course, categories, save, cancel }) {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const data = {
      titolo: form.get('titolo').trim(),
      descrizione: form.get('descrizione').trim(),
      categoriaId: Number(form.get('categoriaId')),
      durataOre: Number(form.get('durataOre')),
      obbligatorio: form.get('obbligatorio') === 'on',
    }

    setError('')
    if (!data.titolo) {
      setError('Il titolo è obbligatorio')
      return
    }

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

        <TextInput name="titolo" required maxLength={150} label="Titolo" defaultValue={course?.titolo ?? ''} />
        <Textarea
          name="descrizione"
          maxLength={2000}
          autosize
          minRows={3}
          label={<>Descrizione <Text span inherit c="dimmed" fw={400}>(facoltativa)</Text></>}
          defaultValue={course?.descrizione ?? ''}
        />
        <SimpleGrid cols={{ base: 1, xs: 2 }}>
          <NativeSelect
            name="categoriaId"
            required
            label="Categoria"
            defaultValue={course ? String(course.categoriaId) : ''}
            data={categoryOptions(categories, { value: '', label: 'Scegli una categoria', disabled: true })}
          />
          <TextInput
            name="durataOre"
            type="number"
            required
            label="Durata in ore"
            min={0.5}
            max={9999}
            step={0.5}
            defaultValue={course?.durataOre ?? ''}
          />
        </SimpleGrid>
        <Checkbox name="obbligatorio" label="Corso obbligatorio" defaultChecked={course?.obbligatorio ?? false} />

        <Group justify="flex-end" mt="sm">
          <Button variant="default" onClick={cancel} disabled={loading}>Annulla</Button>
          <Button type="submit" loading={loading}>Salva corso</Button>
        </Group>
      </Stack>
    </form>
  )
}

export default CourseForm
