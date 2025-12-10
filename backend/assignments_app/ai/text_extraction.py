"""
Text extraction utilities for various file formats.
Extracts text from PDF, DOCX, PPTX, and images.
"""

import os
from PyPDF2 import PdfReader
from docx import Document
from pptx import Presentation


def extract_text_from_pdf(file_path):
    """
    Extract text from PDF file.
    
    Args:
        file_path: Path to PDF file
    
    Returns:
        str: Extracted text
    """
    try:
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text.strip()
    except Exception as e:
        print(f"Error extracting text from PDF: {e}")
        return ""


def extract_text_from_docx(file_path):
    """
    Extract text from DOCX file.
    
    Args:
        file_path: Path to DOCX file
    
    Returns:
        str: Extracted text
    """
    try:
        doc = Document(file_path)
        text = ""
        for paragraph in doc.paragraphs:
            text += paragraph.text + "\n"
        return text.strip()
    except Exception as e:
        print(f"Error extracting text from DOCX: {e}")
        return ""


def extract_text_from_pptx(file_path):
    """
    Extract text from PPTX file.
    
    Args:
        file_path: Path to PPTX file
    
    Returns:
        str: Extracted text
    """
    try:
        prs = Presentation(file_path)
        text = ""
        for slide in prs.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    text += shape.text + "\n"
        return text.strip()
    except Exception as e:
        print(f"Error extracting text from PPTX: {e}")
        return ""


def extract_text_from_image(file_path):
    """
    Extract text from image using OCR.
    
    TODO: Implement OCR using pytesseract or similar library.
    For now, returns a placeholder message.
    
    Args:
        file_path: Path to image file
    
    Returns:
        str: Extracted text or placeholder
    """
    return "[OCR NOT YET IMPLEMENTED - Image uploaded successfully]"


def extract_text_from_txt(file_path):
    """
    Extract text from plain text file.
    
    Args:
        file_path: Path to text file
    
    Returns:
        str: File contents
    """
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        print(f"Error reading text file: {e}")
        return ""


def extract_text(file_path):
    """
    Main function to extract text from any supported file format.
    
    Args:
        file_path: Path to file
    
    Returns:
        str: Extracted text
    """
    _, ext = os.path.splitext(file_path)
    ext = ext.lower()
    
    extractors = {
        '.pdf': extract_text_from_pdf,
        '.doc': extract_text_from_docx,  # Note: .doc requires additional library
        '.docx': extract_text_from_docx,
        '.ppt': extract_text_from_pptx,
        '.pptx': extract_text_from_pptx,
        '.txt': extract_text_from_txt,
        '.jpg': extract_text_from_image,
        '.jpeg': extract_text_from_image,
        '.png': extract_text_from_image,
    }
    
    extractor = extractors.get(ext)
    if extractor:
        return extractor(file_path)
    else:
        return f"[Unsupported file format: {ext}]"
