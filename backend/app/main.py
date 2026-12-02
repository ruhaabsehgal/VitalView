import logging
import os

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from google.genai.errors import APIError
from httpx import RequestError, TimeoutException

from app.services.gemini_service import MissingGeminiKeyError, ask_gemini
from app.services.pdf_service import InvalidPDFError, extract_text_from_pdf
from app.services.report_parser import clean_report_text

MAX_PDF_SIZE = 10 * 1024 * 1024
logger = logging.getLogger("uvicorn.error")

app = FastAPI(
    title="VitalView API",
    version="1.0.0",
    description="Extract patient details and lab results from a medical report PDF.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_methods=["GET", "POST"],
)


@app.get("/healthz")
def root():
    return {"message": "Welcome to the VitalView API!"}


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    if file.size is not None and file.size > MAX_PDF_SIZE:
        raise HTTPException(413, "Choose a PDF that is 10 MB or smaller.")

    contents = await file.read(MAX_PDF_SIZE + 1)
    if len(contents) > MAX_PDF_SIZE:
        raise HTTPException(413, "Choose a PDF that is 10 MB or smaller.")

    try:
        extracted_text = extract_text_from_pdf(contents)
    except InvalidPDFError as error:
        raise HTTPException(422, str(error)) from error

    cleaned_text = clean_report_text(extracted_text)
    if not cleaned_text:
        raise HTTPException(422, "No readable text found. Upload a PDF with selectable text.")

    try:
        parsed_report = await ask_gemini(cleaned_text)
    except MissingGeminiKeyError as error:
        raise HTTPException(503, str(error)) from error
    except TimeoutException as error:
        logger.warning("Gemini report analysis timed out")
        raise HTTPException(504, "Gemini took too long to analyze this report. Please try again.") from error
    except APIError as error:
        logger.warning("Gemini report analysis failed with HTTP status %s", error.code)
        if error.code == 429:
            raise HTTPException(503, "Gemini's request limit was reached. Please try again later.") from error
        if error.code == 504:
            raise HTTPException(504, "Gemini took too long to analyze this report. Please try again.") from error
        if error.code in (400, 401, 403, 404):
            raise HTTPException(
                502, "Gemini rejected the analysis request. Check the API key and model settings."
            ) from error
        raise HTTPException(502, "Gemini is temporarily unavailable. Please try again later.") from error
    except RequestError as error:
        logger.warning("Gemini connection failed (%s)", type(error).__name__)
        raise HTTPException(502, "VitalView could not connect to Gemini. Please try again.") from error

    return {
        "message": "File uploaded successfully!",
        "filename": file.filename,
        "raw_text": extracted_text,
        "cleaned_text": cleaned_text,
        "report": parsed_report,
    }


web_directory = os.environ.get("VITALVIEW_WEB_DIR")
if web_directory:
    app.mount("/", StaticFiles(directory=web_directory, html=True), name="frontend")
else:
    app.add_api_route("/", root, methods=["GET"])
