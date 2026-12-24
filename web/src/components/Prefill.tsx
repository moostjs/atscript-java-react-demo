import { useAsValueAt } from '@atscript/react-form'
import { useEffect } from 'react'

/** Puts a value into a form that has just come from the server. */
export function Prefill({ path, value }: { path: string; value: unknown }) {
  const [, setValue] = useAsValueAt(path)
  useEffect(() => setValue(value), [setValue, value])
  return null
}
