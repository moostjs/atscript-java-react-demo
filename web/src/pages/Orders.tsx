import { Link } from 'react-router'

import { useMe } from '../api'
import { TablePage } from '../components/TablePage'

export default function Orders() {
  const me = useMe()
  return (
    <TablePage
      title="Orders"
      url="/api/orders"
      newest="createdAt"
      filters={['status', 'customerName', 'createdAt']}
      madeOf="orders"
      actions={() =>
        me?.orders && (
          <Link
            to="/orders/new"
            className="c8-filled scope-primary h-fingertip-m px-$m rounded-base font-600 inline-flex items-center gap-$xs no-underline"
          >
            <span className="i-ph:plus" />
            New order
          </Link>
        )
      }
    />
  )
}
