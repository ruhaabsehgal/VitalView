import { FiLoader } from 'react-icons/fi'

export function LoadingIndicator({ message }) {
  return (
    <div className="flex flex-col items-center gap-2 py-8 text-slate-500">
      <FiLoader className="h-6 w-6 animate-spin" />
      <p className="text-sm">{message}</p>
    </div>
  )
}
