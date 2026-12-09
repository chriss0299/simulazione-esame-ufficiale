import { useEffect, useState } from 'react'

export function useOptions(load, empty, onError) {
  const [options, setOptions] = useState(empty)

  useEffect(() => {
    load().then(setOptions).catch((err) => onError(err.message))
  }, [load, onError])

  return options
}
