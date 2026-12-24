import { useNavigate, useSearchParams } from 'react-router'

import { loadMe, me } from '../api'
import { WorkflowForm } from '../components/WorkflowForm'

// the server makes them when its database is empty, and its roles say what each may do
const people = [
  {
    name: 'ann',
    does: 'Admin',
    sees: 'everything, approves large orders, invites others. Needs a code from the outbox',
  },
  { name: 'sam', does: 'Sales, north', sees: 'customers and orders of one region, and enters orders' },
  { name: 'wim', does: 'Warehouse', sees: 'no prices, restocks and ships' },
]

export default function SignIn() {
  const navigate = useNavigate()
  const [query, setQuery] = useSearchParams()
  const who = query.get('username')

  async function done() {
    await loadMe()
    // without a user the server has sent us on: "Forgot password?" ends this workflow too
    if (me.get()) await navigate(query.get('next') ?? '/')
  }

  return (
    <div className="min-h-screen grid place-items-center p-$l">
      <div className="w-full max-w-[860px] grid md:grid-cols-2 gap-$l items-start">
        <div className="card shadow-popup flex flex-col gap-$m">
          <div className="flex items-center gap-$m">
            <img src="/logo.svg" alt="" className="w-[2.6em] h-[2.6em]" />
            <div>
              <h1 className="page-title">Teahouse</h1>
              <p className="hint">Back office of a small tea trader</p>
            </div>
          </div>
          <WorkflowForm
            key={who}
            path="/api/auth/trigger"
            values={who ? { username: who } : undefined}
            name="auth/login/flow"
            submit="Sign in"
            fresh
            onFinished={done}
          />
        </div>
        <div className="flex flex-col gap-$s">
          <h2 className="m-0 text-[1.15em] font-600">Try it as</h2>
          {people.map(({ name, does, sees }) => (
            <button
              key={name}
              className={`card p-$m text-left cursor-pointer hover:border-current-hl/50 scope-primary ${who === name ? 'border-current-hl/60' : ''}`}
              onClick={() => setQuery({ ...Object.fromEntries(query), username: name }, { replace: true })}
            >
              <span className="flex items-baseline gap-$s">
                <strong>{name}</strong>
                <span className="text-callout">{does}</span>
              </span>
              <span className="hint block">Sees {sees}</span>
            </button>
          ))}
          <p className="hint">
            The password is <code className="font-mono font-600 text-current">teahouse demo</code> for all three. Emails
            are not sent: they are in the{' '}
            <a href="/outbox" target="_blank" className="underline">
              outbox
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
