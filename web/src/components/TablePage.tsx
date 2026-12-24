import {
  AsTable,
  AsTableRoot,
  createDefaultCellTypes,
  useTable,
  useTableState,
  useTableUrlQuery,
  type ActionResult,
  type TableDef,
} from '@atscript/react-table'
import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'

import type { PageName } from '../source'
import { toast } from '../toasts'
import { MadeOf } from './MadeOf'
import { Pager } from './Pager'
import { StatusCell } from './StatusCell'
import { TableToolbar } from './TableToolbar'

interface Props {
  title: string
  url: string
  madeOf: PageName
  filters?: string[]
  newest?: string
  remove?: boolean
  /** buttons above the table; `crud` says what this user may do */
  actions?: (crud: TableDef['crud'] | undefined) => ReactNode
}

const types = createDefaultCellTypes()
const components = { status: StatusCell }

function onAction(action: { label?: string; name: string }, _ids: unknown[], result: ActionResult) {
  if (result.ok) {
    if (result.kind !== 'navigate') toast(true, `${action.label ?? action.name}: done`)
  } else {
    toast(false, result.error.message)
  }
}

/**
 * A whole page for any table. It knows only the address: columns, labels, filters and buttons come from the
 * server, and are those this user has.
 */
export function TablePage({ title, url, madeOf, filters = [], newest, remove, actions }: Props) {
  // filters, sorting and page are in the address, so that a link shows the same
  const { search } = useLocation()
  const navigate = useNavigate()
  const urlQuery = useTableUrlQuery({ search, replace: search => void navigate({ search }, { replace: true }) })

  const table = useTable({
    ...urlQuery,
    url,
    limit: 25,
    preset: {
      url: '/api/presets',
      tableKey: url,
      systemPresets: [
        {
          id: 'standard',
          label: 'Standard',
          content: { filters, sorters: newest ? [{ field: newest, direction: 'desc' }] : [] },
        },
      ],
    },
    onAction,
  })
  const crud = useTableState(state => state.tableDef?.crud, table)

  return (
    <AsTableRoot table={table} types={types} components={components}>
      <div className="flex-1 flex flex-col min-h-0 min-w-0">
        <TableToolbar title={title} files={<MadeOf page={madeOf} />} actions={actions?.(crud)} />
        <div className="flex flex-col flex-1 mx-$l mb-$m min-h-0 min-w-0 border-1 rounded-r2 layer-0 overflow-hidden">
          <AsTable rowDelete={remove && !!crud?.remove} rowActionsColumn="first" />
        </div>
        <Pager />
      </div>
    </AsTableRoot>
  )
}
