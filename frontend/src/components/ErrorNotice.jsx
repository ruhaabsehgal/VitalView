import { FiAlertTriangle } from 'react-icons/fi'

/**
 * `rawResponse` is optional and only ever set for the "Gemini returned
 * invalid JSON" failure mode (see backend gemini_service.py) — showing it
 * lets the user see what Gemini actually said instead of just "it failed".
 */
export function ErrorNotice({ message, rawResponse }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
      <div className="flex items-center gap-2">
        <FiAlertTriangle className="h-5 w-5 shrink-0" />
        <p className="text-sm font-medium">{message}</p>
      </div>
      {rawResponse && (
        <pre className="max-h-48 overflow-auto rounded bg-white/60 p-2 text-xs whitespace-pre-wrap">
          {rawResponse}
        </pre>
      )}
    </div>
  )
}
