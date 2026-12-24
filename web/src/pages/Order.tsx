import { AsTable, AsTableRoot, createDefaultCellTypes } from '@atscript/react-table'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'

import { clientOf } from '../api'
import { MadeOf } from '../components/MadeOf'

const types = createDefaultCellTypes()
const euro = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' })
const preset = {
  url: '/api/presets',
  tableKey: 'order-lines',
  systemPresets: [
    {
      id: 'standard',
      label: 'Standard',
      content: { columns: { columnNames: ['product', 'category', 'quantity', 'price', 'amount'] } },
    },
  ],
}

export default function Order() {
  const id = Number(useParams().id)
  const [order, setOrder] = useState<Record<string, any> | null>()

  useEffect(() => {
    clientOf('/api/orders')
      .one(id as never)
      .then(row => setOrder(row as any))
  }, [id])

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="page-narrow max-w-[860px]">
        <Link to="/orders" className="hint no-underline">
          <span className="i-ph:arrow-left inline-block align-middle mr-$xs" />
          Orders
        </Link>
        {order === null && <p>There is no such order, or it is not for you to see.</p>}
        {order && (
          <>
            <div>
              <h1 className="page-title">Order {id}</h1>
              <MadeOf page="order" />
            </div>
            <dl className="card grid grid-cols-[auto_1fr] gap-x-$l gap-y-$xs m-0">
              <dt className="text-current/70">Customer</dt>
              <dd className="m-0">{order.customerName}</dd>
              <dt className="text-current/70">Status</dt>
              <dd className="m-0">{order.status}</dd>
              {order.total && (
                <>
                  <dt className="text-current/70">Total</dt>
                  <dd className="m-0">{euro.format(Number(order.total))}</dd>
                </>
              )}
              <dt className="text-current/70">Entered</dt>
              <dd className="m-0">
                {new Date(order.createdAt).toLocaleString()} by {order.enteredBy}
              </dd>
              {order.approvedBy && (
                <>
                  <dt className="text-current/70">Approved by</dt>
                  <dd className="m-0">{order.approvedBy}</dd>
                </>
              )}
            </dl>
            {/* another table, of which this page asks only for the rows of the order */}
            <AsTableRoot url="/api/order-lines" types={types} forceFilters={{ orderId: id }} limit={50} preset={preset}>
              <div className="border-1 rounded-r2 layer-0 overflow-hidden">
                <AsTable columnMenu={{}} />
              </div>
            </AsTableRoot>
          </>
        )}
      </div>
    </div>
  )
}
