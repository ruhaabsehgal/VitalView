import { useReportUpload } from '../hooks/useReportUpload'
import { ReportUploadForm } from '../components/ReportUploadForm'
import { LoadingIndicator } from '../components/LoadingIndicator'
import { ErrorNotice } from '../components/ErrorNotice'
import { PatientDetailsCard } from '../components/PatientDetailsCard'
import { LabResultsTable } from '../components/LabResultsTable'
import { NutritionGuidance } from '../components/NutritionGuidance'

export function ReportAnalyzerPage() {
  const { status, report, errorMessage, submitReport, reset } = useReportUpload()

  // Gemini occasionally can't be coerced into valid JSON; the backend still
  // returns 200 in that case, so this has to be checked separately from
  // the request-level `status === 'error'` case.
  const geminiParseFailed = status === 'success' && Boolean(report.report.error)

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
      <header className="text-center">
        <h1 className="text-2xl font-semibold text-slate-900">VitalView</h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload a medical report PDF to get a structured summary of patient details and lab results.
        </p>
      </header>

      {status !== 'success' && (
        <ReportUploadForm onSubmit={submitReport} isSubmitting={status === 'loading'} />
      )}

      {status === 'loading' && <LoadingIndicator message="Reading and analyzing your report..." />}

      {status === 'error' && <ErrorNotice message={errorMessage} />}

      {status === 'success' && geminiParseFailed && (
        <ErrorNotice
          message="We couldn't automatically structure this report."
          rawResponse={report.report.raw_response}
        />
      )}

      {status === 'success' && !geminiParseFailed && (
        <div className="flex flex-col gap-4">
          <PatientDetailsCard patientDetails={report.report.patient_details} />
          <LabResultsTable labTests={report.report.laboratory_tests} />
          <NutritionGuidance labTests={report.report.laboratory_tests} />
        </div>
      )}

      {status === 'success' && (
        <button
          type="button"
          onClick={reset}
          className="self-center text-sm font-medium text-slate-500 underline hover:text-slate-700"
        >
          Analyze another report
        </button>
      )}
    </main>
  )
}
