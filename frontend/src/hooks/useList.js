import { useEffect, useState } from 'react'

export function useList(load, emptyFilters = {}) {
  const [items, setItems] = useState(null)
  const [filters, setFilters] = useState(emptyFilters)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    load(filters).then(setItems).catch((err) => setError(err.message))
  }, [load, filters])

  function clearMessages() {
    setError('')
    setMessage('')
  }

  function changeFilter(name, value) {
    clearMessages()
    setFilters((current) => ({ ...current, [name]: value }))
  }

  function resetFilters() {
    clearMessages()
    setFilters(emptyFilters)
  }

  async function reload() {
    try {
      setItems(await load(filters))
    } catch (err) {
      setError(err.message)
    }
  }

  async function act(action) {
    clearMessages()
    try {
      setMessage(await action())
    } catch (err) {
      setError(err.message)
    }
    await reload()
  }

  return { items, filters, error, message, setError, setMessage, clearMessages, changeFilter, resetFilters, reload, act }
}
