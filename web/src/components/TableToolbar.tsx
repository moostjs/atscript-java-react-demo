import {
  AsFilters,
  AsPresetPicker,
  AsTableActions,
  useTableContext,
  useTableSearch,
  useTableState,
} from '@atscript/react-table'
import type { ReactNode } from 'react'

export function TableToolbar({ title, files, actions }: { title: string; files: ReactNode; actions: ReactNode }) {
  const table = useTableContext()
  const { inputProps } = useTableSearch()
  const searchable = useTableState(state => state.tableDef?.searchable)
  const total = useTableState(state => state.totalCount)

  return (
    <>
      <header className="as-page-header">
        <div className="as-page-header-titles">
          <h1 className="as-page-header-title">{title}</h1>
          {files}
        </div>
        <div className="as-page-header-actions">
          <AsPresetPicker />
          <AsTableActions />
          <div className="as-page-toolbar-island">
            <button
              className="as-page-toolbar-island-btn"
              title="Columns"
              onClick={() => table.showConfigDialog('columns')}
            >
              <span className="i-as-columns" />
            </button>
            <button
              className="as-page-toolbar-island-btn"
              title="Filters"
              onClick={() => table.showConfigDialog('filters')}
            >
              <span className="i-as-filter" />
            </button>
            <button
              className="as-page-toolbar-island-btn"
              title="Sorting"
              onClick={() => table.showConfigDialog('sorters')}
            >
              <span className="i-as-sorters" />
            </button>
          </div>
          {actions}
        </div>
      </header>
      <div className="as-page-toolbar">
        <div className="as-page-search">
          {searchable && (
            <>
              <span className="as-page-search-icon i-ph:magnifying-glass" />
              <input
                type="search"
                className="as-page-search-input"
                placeholder="Search"
                aria-label="Search"
                {...inputProps}
              />
            </>
          )}
        </div>
        <div className="as-page-toolbar-right">
          <span className="as-page-pill">
            <strong className="as-page-pill-strong">{total}</strong> in all
          </span>
        </div>
        <div className="as-page-filters-row">
          <AsFilters />
        </div>
      </div>
    </>
  )
}
