import { Paper, Table } from '@mantine/core'

function TableCard({ label, minWidth, children }) {
  return (
    <Paper withBorder style={{ overflow: 'hidden' }}>
      <Table.ScrollContainer minWidth={minWidth} type="native">
        <Table aria-label={label}>{children}</Table>
      </Table.ScrollContainer>
    </Paper>
  )
}

export default TableCard
