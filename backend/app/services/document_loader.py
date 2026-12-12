
from pathlib import Path
import fitz
from docx import Document


SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt"}


def extract_text(file_path: str) -> list[dict]:
    """
    Extract text from PDF, DOCX, or TXT.
    Returns text with source metadata.
    """

    path = Path(file_path)
    extension = path.suffix.lower()

    if extension not in SUPPORTED_EXTENSIONS:
        raise ValueError("Unsupported file format")

    pages = []

    if extension == ".pdf":
        pdf = fitz.open(file_path)

        for page_number, page in enumerate(pdf, start=1):
            text = page.get_text("text").strip()

            if text:
                pages.append({
                    "text": text,
                    "page": page_number
                })

        pdf.close()

    elif extension == ".docx":
        document = Document(file_path)

        for index, paragraph in enumerate(document.paragraphs, start=1):
            text = paragraph.text.strip()

            if text:
                pages.append({
                    "text": text,
                    "page": None,
                    "paragraph": index
                })

    elif extension == ".txt":
        content = path.read_text(encoding="utf-8-sig")

        if content.strip():
            pages.append({
                "text": content,
                "page": None
            })

    return pages
