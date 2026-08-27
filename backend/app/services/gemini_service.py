from google import genai
from dotenv import load_dotenv
from pathlib import Path
import os
import json

# Load .env from the backend folder
env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=env_path)

# Read API key
API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY not found. Check your .env file.")

# Create Gemini client
client = genai.Client(api_key=API_KEY)


def ask_gemini(report_text):
    """
    Sends a medical report to Gemini and returns a Python dictionary.
    """

    prompt = f"""
You are an expert medical report parser.

Extract information from the following medical report.

Return ONLY valid JSON.

Use EXACTLY this structure:

{{
  "patient_details": {{
    "name": "",
    "age": "",
    "sex": "",
    "pid": ""
  }},
  "laboratory_tests": [
    {{
      "parameter": "",
      "value": "",
      "unit": "",
      "reference_range": "",
      "status": ""
    }}
  ]
}}

Rules:
1. Return ONLY JSON.
2. Do NOT include markdown.
3. Do NOT include ```json.
4. Do NOT explain anything.
5. If a value is missing, return an empty string.
6. Preserve laboratory parameter names exactly as written.
7. Extract ALL laboratory tests.
8. Status should be one of:
   - High
   - Low
   - Normal
   - Borderline
   - Critical
   - ""
9. Preserve units and reference ranges exactly as written.

Medical Report:

{report_text}
"""

    print("Sending request to Gemini...")

    response = client.models.generate_content(
        model="gemini-3.5-flash",
        contents=prompt
    )

    print("Response received!")

    cleaned_response = (
        response.text
        .replace("```json", "")
        .replace("```", "")
        .strip()
    )

    print("\nGemini Output:\n")
    print(cleaned_response)

    try:
        data = json.loads(cleaned_response)
        return data

    except json.JSONDecodeError:
        return {
            "error": "Gemini returned invalid JSON.",
            "raw_response": cleaned_response
        }


if __name__ == "__main__":

    sample_report = """
Patient Name: Yash M. Patel
Age: 21
Sex: Male
PID: 555

Hemoglobin (Hb): 12.5 Low
Total WBC Count: 9000
Platelet Count: 150000 Borderline
"""

    result = ask_gemini(sample_report)

    print("\nReturned Python Dictionary:\n")
    print(result)

    if "patient_details" in result:
        print("\nPatient Name:")
        print(result["patient_details"]["name"])

        print("\nAge:")
        print(result["patient_details"]["age"])

    if "laboratory_tests" in result and len(result["laboratory_tests"]) > 0:
        print("\nFirst Test:")
        print(result["laboratory_tests"][0]["parameter"])