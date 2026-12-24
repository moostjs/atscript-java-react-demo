import { useParams } from 'react-router'

import { RecordPage } from '../components/RecordPage'

export default function Category() {
  const { id = 'new' } = useParams()
  return (
    <RecordPage
      id={id}
      title={id === 'new' ? 'New category' : `Category ${id}`}
      url="/api/categories"
      back="/categories"
      madeOf="categories"
    />
  )
}
