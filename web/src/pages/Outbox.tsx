import { useEffect, useState } from 'react'

import { MadeOf } from '../components/MadeOf'

interface Email {
  to: string
  subject: string
  text: string
  link: string | null
  sentAt: number
}

export default function Outbox() {
  const [emails, setEmails] = useState<Email[]>()

  useEffect(() => {
    fetch('/api/outbox')
      .then(answer => answer.json())
      .then(setEmails)
  }, [])

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="page-narrow">
        <div>
          <h1 className="page-title">Outbox</h1>
          <MadeOf page="outbox" />
        </div>
        <p className="hint">
          This demo sends no emails: they are shown here, to everyone. Forget a password, invite someone or enter an
          order over €&nbsp;500, and look again.
        </p>
        {emails?.length === 0 && <p className="card text-center text-current/70">No emails yet</p>}
        {emails?.map(({ to, subject, text, link, sentAt }) => (
          <article key={sentAt} className="card flex flex-col gap-$xs">
            <div className="flex justify-between gap-$m text-callout text-current/70">
              <span>To {to}</span>
              <time>{new Date(sentAt).toLocaleTimeString()}</time>
            </div>
            <strong>{subject}</strong>
            {text && <p className="m-0">{text}</p>}
            {link && (
              <a href={link} className="underline scope-primary text-current-hl">
                Open the link
              </a>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
