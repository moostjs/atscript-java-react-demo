import { useTableContext, useTableState } from '@atscript/react-table'

export function Pager() {
  const table = useTableContext()
  const { page, itemsPerPage } = useTableState(state => state.pagination)
  const total = useTableState(state => state.totalCount)
  const pages = Math.max(1, Math.ceil(total / itemsPerPage))
  const go = (to: number) => table.set({ pagination: { page: to, itemsPerPage } })

  if (pages === 1) return null
  return (
    <div className="flex items-center justify-center gap-$m pb-$m text-callout">
      <button className="as-page-toolbar-btn" disabled={page === 1} onClick={() => go(page - 1)}>
        <span className="i-ph:caret-left" />
        <span>Previous</span>
      </button>
      <span>
        Page {page} of {pages}
      </span>
      <button className="as-page-toolbar-btn" disabled={page === pages} onClick={() => go(page + 1)}>
        <span>Next</span>
        <span className="i-ph:caret-right" />
      </button>
    </div>
  )
}
