import { Link } from 'react-router'

import { WorkflowForm } from '../components/WorkflowForm'

export default function Invite() {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="page-narrow">
        <h1 className="page-title">Invite someone</h1>
        <div className="card">
          <WorkflowForm path="/api/auth/trigger" name="auth/invite/start" submit="Invite" />
        </div>
        <p className="hint">
          The link goes to the{' '}
          <Link to="/outbox" className="underline">
            outbox
          </Link>
          . Open it in a private window, and choose a password there.
        </p>
      </div>
    </div>
  )
}
