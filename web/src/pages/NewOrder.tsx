import { useState } from 'react'
import { Link, useLocation } from 'react-router'

import { MadeOf } from '../components/MadeOf'
import { WorkflowForm } from '../components/WorkflowForm'

const steps = ['Customer', 'Products', 'Confirm']

/**
 * This page shows a new order, and the link in the email with which an admin approves one: it is the same
 * workflow, which goes on where it waits.
 */
export default function NewOrder() {
  const approving = useLocation().pathname === '/approve'
  const [context, setContext] = useState<Record<string, any>>({})
  const { step = 1, customer, enteredBy, needsApproval } = context

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="page-narrow">
        <div>
          <h1 className="page-title">{approving ? 'Approve an order' : 'New order'}</h1>
          <MadeOf page="newOrder" />
        </div>
        {!approving && (
          <ol className="flex gap-$m list-none p-0 m-0 text-callout">
            {steps.map((name, i) => (
              <li
                key={name}
                className={`flex-1 border-t-2 pt-$xs scope-primary ${i < step ? 'border-current-hl text-current' : 'text-current/60'}`}
                aria-current={i + 1 === step ? 'step' : undefined}
              >
                {i + 1}. {name}
              </li>
            ))}
          </ol>
        )}
        {customer && (
          <p className="hint">
            For {customer}
            {enteredBy && `, entered by ${enteredBy}`}
          </p>
        )}
        <div className="card">
          <WorkflowForm
            path="/api/workflows"
            name="orders/new"
            fresh={!approving}
            onForm={setContext}
            renderFinished={needsApproval ? sentForApproval : undefined}
          />
        </div>
      </div>
    </div>
  )
}

const sentForApproval = () => (
  <>
    <p className="m-0 font-600">Sent to an admin for approval</p>
    <p className="hint mt-$s">
      The order waits for up to three days. In this demo the email is in the{' '}
      <Link to="/outbox" className="underline">
        outbox
      </Link>
      : sign in as ann and open its link.
    </p>
  </>
)
