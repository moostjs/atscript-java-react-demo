import { WorkflowForm } from '../components/WorkflowForm'

export default function Password() {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="page-narrow">
        <h1 className="page-title">Change password</h1>
        <div className="card">
          <WorkflowForm path="/api/auth/change-password" name="auth/change-password/flow" submit="Change it" />
        </div>
      </div>
    </div>
  )
}
