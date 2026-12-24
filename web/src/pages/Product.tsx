import { useParams } from 'react-router'

import { RecordPage } from '../components/RecordPage'

export default function Product() {
  const { id = 'new' } = useParams()
  return (
    <RecordPage
      id={id}
      title={id === 'new' ? 'New product' : `Product ${id}`}
      url="/api/products"
      back="/products"
      madeOf="product"
    />
  )
}
