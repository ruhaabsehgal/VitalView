import { useState } from 'react'
import { FiUploadCloud } from 'react-icons/fi'

/**
 * Bare file picker + submit button. Deliberately has no knowledge of
 * upload/loading/error state — that all lives in useReportUpload, so this
 * component stays reusable and easy to reason about on its own.
 */
export function ReportUploadForm({ onSubmit, isSubmitting }) {
  const [selectedFile, setSelectedFile] = useState(null)

  function handleFileChange(event) {
    setSelectedFile(event.target.files[0] ?? null)
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (selectedFile) {
      onSubmit(selectedFile)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col items-center gap-4">
      <label
        htmlFor="report-file"
        className="flex w-full max-w-md cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-white px-6 py-10 text-center hover:border-slate-400"
      >
        <FiUploadCloud className="h-8 w-8 text-slate-400" />
        <span className="text-sm text-slate-600">
          {selectedFile ? selectedFile.name : 'Click to choose a PDF medical report'}
        </span>
        <input
          id="report-file"
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      <button
        type="submit"
        disabled={!selectedFile || isSubmitting}
        className="rounded-md bg-slate-900 px-5 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isSubmitting ? 'Analyzing...' : 'Analyze Report'}
      </button>
    </form>
  )
}
