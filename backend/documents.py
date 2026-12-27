import logging
from io import BytesIO
from zipfile import ZipFile

from defusedxml import ElementTree
from pypdf import PdfReader

MAX_BYTES = 5 * 1024**2
MAX_TEXT = 100_000
logging.getLogger("pypdf").disabled = True


def extract(data: bytes, kind: str) -> str:
    if not 0 < len(data) <= MAX_BYTES:
        raise ValueError
    source = BytesIO(data)
    if kind == "pdf" and data.startswith(b"%PDF-"):
        pdf = PdfReader(source)
        if pdf.is_encrypted or len(pdf.pages) > 30:
            raise ValueError
        text = "\n".join(page.extract_text() for page in pdf.pages)
    elif kind == "docx":
        with ZipFile(source) as archive:
            info = archive.getinfo("word/document.xml")
            if info.file_size > 8 * 1024**2:
                raise ValueError
            root = ElementTree.fromstring(archive.read(info), forbid_dtd=True)
        ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
        text = "\n".join(
            "".join(t.text or "" for t in para.iter(ns + "t"))
            for para in root.iter(ns + "p")
        )
    else:
        raise ValueError
    if not text.strip() or len(text) > MAX_TEXT:
        raise ValueError
    return text
