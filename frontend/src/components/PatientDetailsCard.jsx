const FIELDS = [
  { key: 'name', label: 'Name' },
  { key: 'age', label: 'Age' },
  { key: 'sex', label: 'Sex' },
  { key: 'pid', label: 'Patient ID' },
]

export function PatientDetailsCard({ patientDetails }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 text-sm font-semibold text-slate-500 uppercase tracking-wide">
        Patient Details
      </h2>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
        {FIELDS.map(({ key, label }) => (
          <div key={key}>
            <dt className="text-xs text-slate-400">{label}</dt>
            <dd className="text-sm text-slate-900">{patientDetails[key] || '—'}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
