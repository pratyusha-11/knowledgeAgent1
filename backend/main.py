from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
from pypdf import PdfReader
import io
from fastapi.middleware.cors import CORSMiddleware

from rag import (
    create_chunks,
    store_chunks,
    search_chunks,
    generate_answer
)


app = FastAPI(title="Knowledge Agent API")

current_filename = None

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SearchRequest(BaseModel):
    query: str


@app.get("/")
def home():
    return {
        "message": "Knowledge Agent API is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    if not file.filename.endswith(".pdf"):
        return {
            "error": "Only PDF files are supported"
        }

    file_content = await file.read()

    pdf = PdfReader(
        io.BytesIO(file_content)
    )

    pages = []

    for page_number, page in enumerate(pdf.pages, start=1):

        page_text = page.extract_text()

        if page_text:
            pages.append((page_number, page_text))


    chunks = create_chunks(pages)

    stored = store_chunks(
        chunks,
        file.filename
    )
    global current_filename
    current_filename = file.filename

    return {
        "filename": file.filename,
        "pages": len(pdf.pages),
        "chunks_created": len(chunks),
        "chunks_stored": stored
    }


@app.post("/search")
def search(request: SearchRequest):

    results = search_chunks(
        request.query
    )

    return {
        "query": request.query,
        "results": results
    }


@app.post("/ask")
def ask(request: SearchRequest):

    if current_filename is None:
        return {
            "error": "Please upload a document first."
        }

    return generate_answer(
        request.query,
        current_filename
    )