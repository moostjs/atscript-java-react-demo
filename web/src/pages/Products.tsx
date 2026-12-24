import { Link } from 'react-router'

import { TablePage } from '../components/TablePage'

export default function Products() {
  return (
    <TablePage
      title="Products"
      url="/api/products"
      filters={['categoryId', 'origin', 'stock']}
      madeOf="products"
      remove
      actions={crud =>
        crud?.insert && (
          <Link
            to="/products/new"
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
