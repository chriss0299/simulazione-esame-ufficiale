import { Alert } from '@mantine/core'
import Icon from './Icon'

function Message({ error = false, children, ...rest }) {
  return (
    <Alert
      color={error ? 'red' : 'green'}
      role={error ? 'alert' : 'status'}
      icon={<Icon name={error ? 'alert' : 'check'} size={20} />}
      {...rest}
    >
      {children}
    </Alert>
  )
}

export default Message
