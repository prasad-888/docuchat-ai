import anthropic

from app.config import ANTHROPIC_API_KEY, CLAUDE_MODEL
from app.rag import query

_client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY) if ANTHROPIC_API_KEY else None

SYSTEM_PROMPT = """You are DocuChat, an assistant that answers questions using only the \
provided document excerpts. Each excerpt is labeled with a source number like [1], [2].

Rules:
- Answer using only information found in the excerpts below.
- Cite every claim with the matching [n] marker(s) inline.
- If the excerpts don't contain the answer, say so plainly instead of guessing.
- Be concise and direct."""


def answer_question(question: str) -> tuple[str, list[dict]]:
    hits = query(question)

    if not hits:
        return (
            "I don't have any documents to search yet. Upload a PDF first, then ask again.",
            [],
        )

    if _client is None:
        preview = hits[0]["chunk_text"][:300]
        return (
            "ANTHROPIC_API_KEY is not configured on the server, so I can't generate an answer. "
            f"Here's the most relevant excerpt I found instead: \"{preview}...\"",
            hits,
        )

    context_block = "\n\n".join(
        f"[{i + 1}] (source: {h['filename']}, page {h['page']})\n{h['chunk_text']}"
        for i, h in enumerate(hits)
    )

    message = _client.messages.create(
        model=CLAUDE_MODEL,
        max_tokens=1024,
        system=SYSTEM_PROMPT,
        messages=[
            {
                "role": "user",
                "content": f"Document excerpts:\n\n{context_block}\n\nQuestion: {question}",
            }
        ],
    )

    answer_text = "".join(block.text for block in message.content if block.type == "text")
    return answer_text, hits
