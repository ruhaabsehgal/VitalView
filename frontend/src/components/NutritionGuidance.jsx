import { getNutritionGuidance } from '../nutritionGuidance'

export function NutritionGuidance({ labTests }) {
  if (!labTests.length) return null
  const { critical, electrolytes, guidance } = getNutritionGuidance(labTests)

  return (
    <section aria-labelledby="nutrition-heading" className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 id="nutrition-heading" className="font-semibold text-slate-900">Nutrition guidance</h2>
      <p className="mt-1 text-sm text-slate-600">
        Check these flags against your original report. Ask your clinician before starting or changing supplements.
      </p>

      {critical ? (
        <p className="mt-3 rounded-md bg-red-50 p-3 text-sm font-medium text-red-900">
          A result is marked Critical. Contact your clinician or the lab immediately for instructions.
        </p>
      ) : (
        <>
          {electrolytes.length > 0 && (
            <p className="mt-3 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
              {electrolytes.map(({ parameter, status }) => `${parameter} (${status.toLowerCase()})`).join(', ')}.
              {' '}Contact your clinician promptly for guidance before changing your diet or supplements.
            </p>
          )}
          {guidance.length === 0 && electrolytes.length === 0 && (
            <p className="mt-3 text-sm text-slate-600">
              Food guidance uses low or high flags for ferritin, vitamin B12, folate, and 25-hydroxyvitamin D.
              Ask your clinician about any other flagged results.
            </p>
          )}
          {guidance.length > 0 && (
            <ul className="mt-3 divide-y divide-slate-100">
              {guidance.map(({ name, label, note, foods, source }) => (
                <li key={name} className="space-y-1 py-3 text-sm text-slate-700">
                  <h3 className="font-medium text-slate-900">{name} <span className="text-slate-500">· {label}</span></h3>
                  <p>{note}</p>
                  {foods && <p><strong>Food options</strong> · {foods}</p>}
                  <a href={source} target="_blank" rel="noreferrer" className="text-sky-700 underline">
                    NIH fact sheet on {name}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}
