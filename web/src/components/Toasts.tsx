import { useToasts } from '../toasts'

export function Toasts() {
  return (
    <div className="fixed bottom-4 right-4 flex flex-col gap-$xs z-50" role="status">
      {useToasts().map(({ id, ok, text }) => (
        <div
          key={id}
          className={`layer-0 px-$m py-$s rounded-r2 shadow-popup flex items-center gap-$s border-1 ${ok ? 'scope-good' : 'scope-error'}`}
        >
          <span className={`${ok ? 'i-ph:check-circle' : 'i-ph:warning-circle'} text-current-hl text-[1.25em]`} />
          <span className="text-current">{text}</span>
        </div>
      ))}
    </div>
  )
}
