import { useCellText, type AsCellComponentProps } from '@atscript/react-table'

const scopes: Record<string, string> = { open: 'scope-warn', shipped: 'scope-good', cancelled: 'scope-error' }

/** A cell of its own: a model asks for it with @ui.table.component 'status'. */
export function StatusCell({ row, column, value, cellProps }: AsCellComponentProps) {
  const text = useCellText(row, column)
  return (
    <td {...cellProps}>
      <span className={`as-status-badge ${scopes[String(value)] ?? 'scope-neutral'}`}>{text}</span>
    </td>
  )
}
