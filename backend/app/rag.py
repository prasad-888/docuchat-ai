import io
import uuid

import chromadb
from chromadb.utils import embedding_functions
from pypdf import PdfReader

from app.config import (
    CHROMA_PERSIST_DIR,
    CHUNK_OVERLAP,
    CHUNK_SIZE,
    COLLECTION_NAME,
    EMBEDDING_MODEL,
    TOP_K,
)

_embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name=EMBEDDING_MODEL
)
_client = chromadb.PersistentClient(path=CHROMA_PERSIST_DIR)
_collection = _client.get_or_create_collection(
    name=COLLECTION_NAME, embedding_function=_embedding_fn
)


def _chunk_text(text: str, size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> list[str]:
    words = text.split()
    if not words:
        return []
    chunks = []
    step = max(size - overlap, 1)
    for start in range(0, len(words), step):
        chunk = " ".join(words[start : start + size])
        if chunk.strip():
            chunks.append(chunk)
        if start + size >= len(words):
            break
    return chunks


def ingest_pdf(filename: str, file_bytes: bytes) -> tuple[int, int]:
    """Parse a PDF, chunk it per page, embed, and store in the vector collection.

    Returns (chunk_count, page_count).
    """
    reader = PdfReader(io.BytesIO(file_bytes))
    page_count = len(reader.pages)

    ids, documents, metadatas = [], [], []
    for page_num, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        for chunk in _chunk_text(text):
            ids.append(str(uuid.uuid4()))
            documents.append(chunk)
            metadatas.append({"filename": filename, "page": page_num})

    if documents:
        _collection.add(ids=ids, documents=documents, metadatas=metadatas)

    return len(documents), page_count


def list_documents() -> list[dict]:
    data = _collection.get(include=["metadatas"])
    stats: dict[str, dict] = {}
    for meta in data["metadatas"]:
        fname = meta["filename"]
        entry = stats.setdefault(fname, {"filename": fname, "chunk_count": 0, "page_count": 0})
        entry["chunk_count"] += 1
        entry["page_count"] = max(entry["page_count"], meta["page"])
    return list(stats.values())


def delete_document(filename: str) -> int:
    existing = _collection.get(where={"filename": filename})
    ids = existing["ids"]
    if ids:
        _collection.delete(ids=ids)
    return len(ids)


def query(question: str, top_k: int = TOP_K) -> list[dict]:
    if _collection.count() == 0:
        return []
    results = _collection.query(query_texts=[question], n_results=min(top_k, _collection.count()))
    hits = []
    for doc, meta, distance in zip(
        results["documents"][0], results["metadatas"][0], results["distances"][0]
    ):
        hits.append(
            {
                "filename": meta["filename"],
                "page": meta["page"],
                "chunk_text": doc,
                "score": 1 - distance,
            }
        )
    return hits
