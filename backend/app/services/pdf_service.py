import pymupdf


class InvalidPDFError(ValueError):
    pass


def extract_text_from_pdf(contents: bytes) -> str:
    try:
        with pymupdf.open(stream=contents) as document:
            if not document.is_pdf:
                raise InvalidPDFError("Choose a valid PDF file.")
            if document.needs_pass:
                raise InvalidPDFError("Upload a PDF without password protection.")
            return "\n".join(page.get_text() for page in document)
    except (pymupdf.FileDataError, pymupdf.EmptyFileError) as error:
        raise InvalidPDFError("Choose a valid PDF file.") from error
