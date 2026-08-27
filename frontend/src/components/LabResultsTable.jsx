import { StatusBadge } from './StatusBadge'

export function LabResultsTable({ labTests }) {
  if (labTests.length === 0) {
    return <p className="text-sm text-slate-500">No lab results were found in this report.</p>
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-2">Parameter</th>
            <th className="px-4 py-2">Value</th>
            <th className="px-4 py-2">Unit</th>
            <th className="px-4 py-2">Reference Range</th>
            <th className="px-4 py-2">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {labTests.map((test, index) => (
            // Parameter names aren't guaranteed unique across a report
            // (e.g. repeated panels), so index is the only stable key here.
            <tr key={index}>
              <td className="px-4 py-2 font-medium text-slate-900">{test.parameter}</td>
              <td className="px-4 py-2">{test.value}</td>
              <td className="px-4 py-2 text-slate-500">{test.unit}</td>
              <td className="px-4 py-2 text-slate-500">{test.reference_range}</td>
              <td className="px-4 py-2">
                <StatusBadge status={test.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
