import { VersionMismatchError } from '@atscript/db-client'
import { AsForm, createDefaultTypes } from '@atscript/react-form'
import { createFormData, createFormDef, deserializeServedType, type FormDef } from '@atscript/ui'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { clientOf } from '../api'
import type { PageName } from '../source'
import { toast } from '../toasts'
import { MadeOf } from './MadeOf'

interface Props {
  title: string
  url: string
  back: string
  id: string
  madeOf: PageName
}

interface RecordForm {
  def: FormDef
  formData: { value: unknown }
  mayWrite: boolean
}

const types = createDefaultTypes()

async function load(url: string, id: string): Promise<RecordForm> {
  const isNew = id === 'new'
  const client = clientOf(url)
  const meta = await client.meta()
  const type = deserializeServedType(meta.type)
  const stored = isNew ? undefined : await client.one(id as never)
  if (!isNew && !stored) throw new Error('There is no such row, or it is not for you to see.')
  return {
    def: createFormDef(type, {
      mode: isNew ? 'create' : 'edit',
      versionColumn: meta.versionColumn,
      metaFields: meta.fields,
    }),
    formData: isNew ? createFormData(type) : { value: stored },
    mayWrite: !!(isNew ? meta.crud.insert : meta.crud.update),
  }
}

/** A page with the form of any table, for a new row ("new") or a stored one. */
export function RecordPage({ title, url, back, id, madeOf }: Props) {
  const navigate = useNavigate()
  const [form, setForm] = useState<RecordForm>()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [problem, setProblem] = useState('')

  useEffect(() => {
    let current = true
    load(url, id).then(
      loaded => current && setForm(loaded),
      error => current && setProblem(error.message)
    )
    return () => {
      current = false
    }
  }, [url, id])

  async function save(row: unknown) {
    setErrors({})
    try {
      const client = clientOf(url)
      await (id === 'new' ? client.insert(row as never) : client.update(row as never))
      toast(true, 'Saved')
      await navigate(back)
    } catch (error: any) {
      if (error instanceof VersionMismatchError) {
        setProblem('Someone else has changed this in the meantime. Load the page again to see it.')
        return
      }
      // the server names the field each error is about
      const list: { path: string; message: string }[] = error.body?.errors ?? error.errors ?? []
      setErrors(Object.fromEntries(list.map(one => [one.path, one.message])))
      if (list.length === 0) setProblem(error.message)
    }
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="page-narrow">
        <Link to={back} className="hint no-underline">
          <span className="i-ph:arrow-left inline-block align-middle mr-$xs" />
          Back
        </Link>
        <div>
          <h1 className="page-title">{title}</h1>
          <MadeOf page={madeOf} />
        </div>
        {problem && (
          <p className="scope-error text-current-hl m-0" role="alert">
            {problem}
          </p>
        )}
        {form && (
          <div className="card">
            <fieldset disabled={!form.mayWrite} className="border-0 p-0 m-0 min-w-0">
              <AsForm
                def={form.def}
                formData={form.formData}
                types={types}
                errors={errors}
                hideSubmit={!form.mayWrite}
                hideRootTitle
                defaultOpenSections
                firstValidation="on-submit"
                onSubmit={save}
                renderSubmit={() => (
                  <button
                    type="submit"
                    className="c8-filled scope-primary h-fingertip-m px-$l rounded-base font-600 mt-$m"
                  >
                    Save
                  </button>
                )}
              />
            </fieldset>
          </div>
        )}
      </div>
    </div>
  )
}
