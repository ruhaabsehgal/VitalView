// Maps the backend's lab result status strings to a badge color.
// Kept as its own component/lookup because it's the one place in the UI
// that encodes a business rule (what counts as "needs attention").
const STATUS_STYLES = {
  Normal: 'bg-green-100 text-green-800',
  Borderline: 'bg-yellow-100 text-yellow-800',
  High: 'bg-orange-100 text-orange-800',
  Low: 'bg-orange-100 text-orange-800',
  Critical: 'bg-red-100 text-red-800',
}

const DEFAULT_STYLE = 'bg-slate-100 text-slate-600'

export function StatusBadge({ status }) {
  if (!status) return null

  const style = STATUS_STYLES[status] ?? DEFAULT_STYLE

  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>
      {status}
    </span>
  )
}
