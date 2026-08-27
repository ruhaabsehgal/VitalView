from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import shutil
from pathlib import Path

from app.services.pdf_service import extract_text_from_pdf
from app.services.report_parser import clean_report_text
from app.services.gemini_service import ask_gemini

app = FastAPI(
    title="VitalView API",
    version="1.0.0",
    description="Backend API for the VitalView application."
)

# Allow the Vite dev server to call this API directly from the browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_FOLDER = Path("uploads")
UPLOAD_FOLDER.mkdir(exist_ok=True)


@app.get("/")
def root():
    return {
        "message": "Welcome to the VitalView API!"
    }


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    # Save uploaded file
    file_path = UPLOAD_FOLDER / file.filename

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Extract raw text from PDF
    extracted_text = extract_text_from_pdf(file_path)

    # Clean the extracted text
    cleaned_text = clean_report_text(extracted_text)

    # Analyse with Gemini
    parsed_report = ask_gemini(cleaned_text)

    # Return response
    return {
        "message": "File uploaded successfully!",
        "filename": file.filename,
        "raw_text": extracted_text,
        "cleaned_text": cleaned_text,
        "report": parsed_report
    }