import { Link } from 'react-router'

import { TablePage } from '../components/TablePage'

export default function Customers() {
  return (
    <TablePage
      title="Customers"
      url="/api/customers"
      filters={['region', 'address.country']}
      madeOf="customers"
      remove
      actions={crud =>
        crud?.insert && (
          <Link
            to="/customers/new"
            className="c8-filled scope-primary h-fingertip-m px-$m rounded-base font-600 inline-flex items-center gap-$xs no-underline"
          >
            <span className="i-ph:plus" />
            New
          </Link>
        )
      }
    />
  )
}
