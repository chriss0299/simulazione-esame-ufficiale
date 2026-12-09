import { useState } from 'react'
import { Button, Group, Modal, Text } from '@mantine/core'

function ConfirmModal({
  opened,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel = 'Conferma',
  cancelLabel = 'Annulla',
  confirmColor = 'red',
}) {
  const [loading, setLoading] = useState(false)

  async function confirm() {
    setLoading(true)
    await onConfirm()
    setLoading(false)
  }

  return (
    <Modal opened={opened} onClose={onClose} title={title}>
      {typeof children === 'string' ? <Text c="var(--text-soft)">{children}</Text> : children}
      <Group justify="flex-end" mt={28}>
        <Button variant="default" onClick={onClose} disabled={loading}>{cancelLabel}</Button>
        <Button color={confirmColor} onClick={confirm} loading={loading}>{confirmLabel}</Button>
      </Group>
    </Modal>
  )
}

export default ConfirmModal
