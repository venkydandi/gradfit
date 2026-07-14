"""
resume_extractor.py
Extracts plain text from PDF and DOCX resume files.
"""

import os
import re


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract text from PDF file bytes using PyMuPDF, falling back to pypdf if unavailable."""
    try:
        try:
            import fitz  # PyMuPDF
            doc = fitz.open(stream=file_bytes, filetype="pdf")
            text = ""
            for page in doc:
                text += page.get_text()
            doc.close()
            return clean_text(text)
        except ImportError:
            # Fallback to pure Python pypdf library
            import io
            from pypdf import PdfReader
            reader = PdfReader(io.BytesIO(file_bytes))
            text = ""
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
            return clean_text(text)
    except Exception as e:
        raise ValueError(f"Failed to extract text from PDF: {str(e)}")


def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract text from DOCX file bytes using python-docx."""
    try:
        import io
        from docx import Document
        doc = Document(io.BytesIO(file_bytes))
        text = "\n".join([para.text for para in doc.paragraphs])
        return clean_text(text)
    except Exception as e:
        raise ValueError(f"Failed to extract text from DOCX: {str(e)}")


def clean_text(text: str) -> str:
    """Clean and normalize extracted text."""
    # Remove excessive whitespace
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r' {2,}', ' ', text)
    # Remove non-printable characters
    text = re.sub(r'[^\x20-\x7E\n]', ' ', text)
    return text.strip()


def extract_text(file_bytes: bytes, filename: str) -> str:
    """
    Main extractor — detects file type from extension and extracts text.
    Supports PDF and DOCX formats.
    """
    ext = os.path.splitext(filename)[1].lower()

    if ext == ".pdf":
        return extract_text_from_pdf(file_bytes)
    elif ext in [".docx", ".doc"]:
        return extract_text_from_docx(file_bytes)
    else:
        raise ValueError(f"Unsupported file type: {ext}. Please upload PDF or DOCX.")


def extract_candidate_name(filename: str) -> str:
    """Extract a display name from the filename (used in recruiter mode)."""
    name = os.path.splitext(filename)[0]
    # Replace underscores/hyphens with spaces and title case
    name = name.replace("_", " ").replace("-", " ").title()
    return name
