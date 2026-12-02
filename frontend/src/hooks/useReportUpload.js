import { useCallback, useState } from 'react'
import { uploadReport } from '../api/uploadReport'

/**
 * Single source of truth for the upload → analyze → view-results flow.
 * Kept as one hook (instead of scattering useState calls across
 * components) so there is exactly one place that knows the valid status
 * transitions: idle -> loading -> success | error.
 */
export function useReportUpload() {
  const [status, setStatus] = useState('idle')
  const [report, setReport] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  const submitReport = useCallback(async (file) => {
    setStatus('loading')
    setErrorMessage('')

    try {
      const result = await uploadReport(file)
      setReport(result)
      setStatus('success')
    } catch (error) {
      const detail = error.response?.data?.detail
      setErrorMessage(
        typeof detail === 'string'
          ? detail
          : 'Something went wrong while analyzing this report. Please try again.'
      )
      setStatus('error')
    }
  }, [])

  const reset = useCallback(() => {
    setStatus('idle')
    setReport(null)
    setErrorMessage('')
  }, [])

  return { status, report, errorMessage, submitReport, reset }
}
