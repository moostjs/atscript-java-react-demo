import { Link } from 'react-router'

import { TablePage } from '../components/TablePage'

export default function Categories() {
  return (
    <TablePage
      title="Categories"
      url="/api/categories"
      madeOf="categories"
      remove
      actions={crud =>
        crud?.insert && (
          <Link
            to="/categories/new"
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
