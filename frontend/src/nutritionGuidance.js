const ods = 'https://ods.od.nih.gov/factsheets'
const nutrients = [
  {
    name: 'Iron',
    tests: /^(?:serum )?ferritin$/,
    foods: 'Lentils, chickpeas, iron-fortified cereal, or lean meat. Pair plant sources with bell peppers or citrus to help absorb iron.',
    low: 'Low ferritin can indicate low iron stores. Ask your clinician about the cause and whether you need treatment.',
    high: 'Ferritin can rise with inflammation and other conditions. Ask your clinician to interpret this result before changing how much iron you eat.',
    source: `${ods}/Iron-HealthProfessional/`,
  },
  {
    name: 'Vitamin B12',
    tests: /^(?:serum )?(?:vitamin )?b\s*12$|^(?:serum )?cobalamin$/,
    foods: 'Fish, eggs, dairy, or plant milks and cereals labeled as fortified with B12.',
    low: 'Ask your clinician whether absorption or another cause could explain the low result and what treatment is appropriate.',
    source: `${ods}/VitaminB12-HealthProfessional/`,
  },
  {
    name: 'Folate (vitamin B9)',
    tests: /^(?:(?:serum|rbc|red blood cell) )?folate$|^(?:serum )?(?:folic acid|vitamin b9)$/,
    foods: 'Lentils, spinach, asparagus, or fortified cereals.',
    low: 'Ask your clinician about checking B12 before taking folic acid. Folic acid can improve the anemia caused by B12 deficiency while nerve damage continues.',
    source: `${ods}/Folate-HealthProfessional/`,
  },
  {
    name: 'Vitamin D',
    tests: /^(?:(?:serum )?(?:total )?)?(?:(?:25\s*\(?oh\)?|25 hydroxy)\s*(?:vitamin )?d|(?:vitamin )?d\s*(?:25\s*\(?oh\)?|25 hydroxy))(?: total)?$/,
    foods: 'Salmon, trout, or milk or plant milk labeled as fortified with vitamin D.',
    low: 'Ask your clinician whether the level and your health history call for supplementation.',
    source: `${ods}/VitaminD-HealthProfessional/`,
  },
]

function normalizeTestName(parameter) {
  return parameter.toLowerCase().replace(/[-–—,]/g, ' ').replace(/\s+/g, ' ').trim()
}

export function getNutritionGuidance(tests) {
  const critical = tests.some(({ status }) => status === 'Critical')
  const electrolytes = tests.filter(({ parameter, status }) =>
    ['Low', 'High'].includes(status) &&
    /^(?:serum |plasma )?(?:potassium|sodium|calcium|ionized calcium|magnesium)$/.test(normalizeTestName(parameter)),
  )

  const guidance = nutrients.flatMap((nutrient) => {
    const matchingTests = tests.filter(({ parameter }) => nutrient.tests.test(normalizeTestName(parameter)))
    const flaggedTests = matchingTests.filter(({ status }) => status === 'Low' || status === 'High')
    const firstFlag = flaggedTests[0]
    if (!firstFlag) return []

    const conflicting = matchingTests.some(({ status }) => status && status !== firstFlag.status)
    const low = firstFlag.status === 'Low'
    return [{
      name: nutrient.name,
      label: conflicting ? 'Mixed results' : firstFlag.status,
      note: conflicting
        ? 'Ask your clinician to review these results together before making diet or supplement changes.'
        : low
          ? nutrient.low
          : nutrient.high || 'Ask your clinician to interpret the high result and review any supplements you take.',
      foods: low && !conflicting && !critical && !electrolytes.length ? nutrient.foods : null,
      source: nutrient.source,
    }]
  })

  return { critical, electrolytes, guidance }
}
