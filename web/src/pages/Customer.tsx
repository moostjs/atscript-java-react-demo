import { useParams } from 'react-router'

import { RecordPage } from '../components/RecordPage'

export default function Customer() {
  const { id = 'new' } = useParams()
  return (
    <RecordPage
      id={id}
      title={id === 'new' ? 'New customer' : `Customer ${id}`}
      url="/api/customers"
      back="/customers"
      madeOf="customer"
    />
  )
}
