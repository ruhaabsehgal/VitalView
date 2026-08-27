import re


def clean_report_text(text):
    """
    Performs light cleaning of extracted PDF text.
    Only removes obvious noise while preserving medical information.
    """

    # Normalize spaces
    text = re.sub(r"[ \t]+", " ", text)

    # Normalize line endings
    text = re.sub(r"\n{2,}", "\n", text)

    # Remove page numbers
    text = re.sub(
        r"Generated on.*?Page\s+\d+\s+of\s+\d+",
        "",
        text,
        flags=re.IGNORECASE
    )

    # Remove website URLs
    text = re.sub(
        r"www\.\S+",
        "",
        text,
        flags=re.IGNORECASE
    )

    # Remove email addresses
    text = re.sub(
        r"\S+@\S+",
        "",
        text
    )

    return text.strip()