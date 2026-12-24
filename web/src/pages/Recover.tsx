import { Link, useNavigate } from 'react-router'

import { loadMe, me } from '../api'
import { WorkflowForm } from '../components/WorkflowForm'

export default function Recover() {
  const navigate = useNavigate()

  async function done(answer: { sent?: boolean }) {
    if (answer.sent) return
    await loadMe()
    if (me.get()) await navigate('/')
  }

  return (
    <div className="min-h-screen grid place-items-center p-$l">
      <div className="card shadow-popup w-full max-w-[430px] flex flex-col gap-$m">
        <h1 className="page-title">A new password</h1>
        <WorkflowForm path="/api/auth/trigger" name="auth/recovery/flow" submit="Send me a link" onFinished={done} />
        <p className="hint">
          <Link to="/sign-in" className="underline">
            Sign in
          </Link>{' '}
          ·{' '}
          <Link to="/outbox" className="underline">
            Outbox
          </Link>
          , where the emails of this demo are
        </p>
      </div>
    </div>
  )
}
