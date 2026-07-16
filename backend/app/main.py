from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.chat import answer_question
from app.config import CORS_ORIGINS
from app.models import ChatRequest, ChatResponse, DocumentInfo, Source
from app.rag import delete_document, ingest_pdf, list_documents

app = FastAPI(title="DocuChat AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/documents", response_model=list[DocumentInfo])
def get_documents():
    return list_documents()


@app.post("/api/documents", response_model=DocumentInfo)
async def upload_document(file: UploadFile):
    if file.content_type != "application/pdf" and not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    file_bytes = await file.read()
    chunk_count, page_count = ingest_pdf(file.filename, file_bytes)

    if chunk_count == 0:
        raise HTTPException(
            status_code=422,
            detail="No extractable text found in this PDF (it may be scanned/image-only).",
        )

    return DocumentInfo(filename=file.filename, chunk_count=chunk_count, page_count=page_count)


@app.delete("/api/documents/{filename}")
def remove_document(filename: str):
    deleted = delete_document(filename)
    if deleted == 0:
        raise HTTPException(status_code=404, detail="Document not found.")
    return {"deleted_chunks": deleted}


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    answer, hits = answer_question(request.question)
    sources = [Source(**hit) for hit in hits]
    return ChatResponse(answer=answer, sources=sources)
