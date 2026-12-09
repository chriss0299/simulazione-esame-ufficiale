import { Button, Paper } from '@mantine/core'
import classes from './FilterBar.module.css'

function FilterBar({ onReset, children }) {
  return (
    <Paper
      component="form"
      aria-label="Filtri"
      withBorder
      p={20}
      mb={28}
      className={classes.bar}
      onSubmit={(e) => e.preventDefault()}
    >
      {children}
      <Button variant="default" onClick={onReset}>Azzera filtri</Button>
    </Paper>
  )
}

export default FilterBar
