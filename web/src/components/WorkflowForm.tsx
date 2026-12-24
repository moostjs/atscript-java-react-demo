import { AsConsentArray, AsPasswordRules, AsQrCode, AsSsoProviders } from '@atscript/react-aooth'
import { createDefaultTypes } from '@atscript/react-form'
import { AsWfForm, type AsWfFormProps } from '@atscript/react-wf'
import { useNavigate, useSearchParams } from 'react-router'

import { request } from '../api'
import { Prefill } from './Prefill'

interface Props {
  path: string
  name: string
  /** the text of the button, where the model of the form says none */
  submit?: string
  /** begins anew after a reload, instead of going on where it was */
  fresh?: boolean
  /** filled in already */
  values?: Record<string, unknown>
  onForm?: (context: Record<string, any>) => void
  onFinished?: (answer: any) => void
  renderFinished?: AsWfFormProps['renderWfFinished']
}

const types = createDefaultTypes()
const components = { AsConsentArray, AsPasswordRules, AsQrCode, AsSsoProviders }

/** The forms of a workflow, one after the other, as the server asks for them. */
export function WorkflowForm({
  path,
  name,
  submit = 'Next',
  fresh,
  values = {},
  onForm,
  onFinished,
  renderFinished,
}: Props) {
  const navigate = useNavigate()
  const [query, setQuery] = useSearchParams()
  // a link in an email has the token of a waiting workflow
  const { wfs: token, ...rest } = Object.fromEntries(query)

  return (
    <AsWfForm
      path={path}
      name={name}
      types={types}
      components={components}
      initialToken={token}
      fetch={request}
      navigate={navigate}
      persistToken={fresh ? undefined : 'session'}
      firstValidation="on-submit"
      onLinkUsed={() => setQuery(rest, { replace: true })}
      onForm={(_def, context) => onForm?.(context)}
      onFinished={onFinished}
      renderBefore={() =>
        Object.entries(values).map(([path, value]) => <Prefill key={path} path={path} value={value} />)
      }
      renderSubmit={({ submitDisabled, loading, text }) => (
        <button
          type="submit"
          disabled={submitDisabled || loading}
          className="c8-filled scope-primary h-fingertip-m px-$l rounded-base font-600 mt-$m disabled:opacity-50"
        >
          {text === 'Submit' ? submit : text}
        </button>
      )}
      renderWfFinished={renderFinished}
    />
  )
}
