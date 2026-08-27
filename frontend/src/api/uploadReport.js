import { httpClient } from './httpClient'

/**
 * Uploads a medical report PDF and returns the backend's parsed response:
 * { message, filename, raw_text, cleaned_text, report }
 *
 * `report` is normally { patient_details, laboratory_tests }, but the
 * backend falls back to { error, raw_response } when Gemini's reply
 * couldn't be parsed as JSON — callers need to handle both shapes.
 */
export async function uploadReport(file) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await httpClient.post('/upload', formData)
  return response.data
}
