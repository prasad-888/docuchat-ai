from pydantic import BaseModel


class DocumentInfo(BaseModel):
    filename: str
    chunk_count: int
    page_count: int


class ChatRequest(BaseModel):
    question: str


class Source(BaseModel):
    filename: str
    page: int
    chunk_text: str
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[Source]
