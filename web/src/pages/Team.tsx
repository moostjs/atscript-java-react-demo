import { Link } from 'react-router'

import { useMe } from '../api'
import { TablePage } from '../components/TablePage'

export default function Team() {
  const me = useMe()
  return (
    <TablePage
      title="Team"
      url="/api/members"
      madeOf="team"
      actions={() =>
        me?.invites && (
          <Link
            to="/team/invite"
            className="c8-filled scope-primary h-fingertip-m px-$m rounded-base font-600 inline-flex items-center gap-$xs no-underline"
          >
            <span className="i-ph:user-plus" />
            Invite
          </Link>
        )
      }
    />
  )
}
