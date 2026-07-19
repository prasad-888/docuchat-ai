<<<<<<< HEAD
# docuchat-ai
=======
# DocuChat AI

A retrieval-augmented generation (RAG) assistant that answers questions about your own PDF documents, with inline citations back to the exact page they came from.

Upload one or more PDFs, ask a question in plain English, and get an answer grounded in your documents — not the model's training data — along with the source excerpts it used.

## Why this project

Built to demonstrate an end-to-end applied GenAI skill set:

- **Document ingestion pipeline** — PDF parsing, page-aware chunking with overlap
- **Vector search** — local sentence-transformer embeddings + a persistent ChromaDB store
- **LLM integration** — retrieval-grounded prompting with the Claude API, including a citation-enforcing system prompt
- **API design** — a clean FastAPI backend with typed request/response models
- **Frontend engineering** — a React + TypeScript chat UI with drag-and-drop upload, source inspection, and streaming-style UX

## Architecture

```
┌─────────────┐      upload PDF       ┌──────────────────┐
│             │ ─────────────────────▶│                   │
│   React     │                       │  FastAPI backend  │
│   frontend  │                       │                   │
│             │◀───────────────────── │  1. Parse PDF     │
└─────────────┘      chat response    │  2. Chunk text    │
                                       │  3. Embed chunks  │──▶ ChromaDB
                                       │     (MiniLM)      │   (persistent
                                       │  4. Retrieve top-k│    vector store)
                                       │     on question   │
                                       │  5. Ask Claude with│──▶ Anthropic API
                                       │     grounded context│
                                       └──────────────────┘
```

## Tech stack

| Layer      | Choice                                              |
| ---------- | ---------------------------------------------------- |
| Frontend   | React 19, TypeScript, Vite, Tailwind CSS 4           |
| Backend    | FastAPI, Python 3.12                                  |
| Embeddings | ChromaDB's built-in ONNX MiniLM embedder (local, free, no PyTorch) |
| Vector DB  | ChromaDB (persistent local store)                     |
| LLM        | Claude (Anthropic API)                                |
| PDF parsing| pypdf                                                 |

## Getting started

### Prerequisites

- Python 3.12 (3.13/3.14 may lack prebuilt wheels for some ML deps)
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/) (optional — the app still runs and returns the top matching excerpt without one, just without generated answers)

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate    # macOS/Linux

pip install -r requirements.txt
cp .env.example .env           # then add your ANTHROPIC_API_KEY

uvicorn app.main:app --reload --port 8000
```

The API is now running at `http://localhost:8000` (docs at `/docs`).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Requests to `/api/*` are proxied to the backend automatically in dev.

## Project structure

```
docuchat-ai/
├── backend/
│   ├── app/
│   │   ├── main.py      # FastAPI routes
│   │   ├── rag.py       # PDF parsing, chunking, embedding, vector search
│   │   ├── chat.py      # Claude prompt construction + generation
│   │   ├── models.py    # Pydantic request/response schemas
│   │   └── config.py    # Environment-driven settings
│   └── requirements.txt
└── frontend/
    └── src/
        ├── components/  # DocumentPanel, ChatWindow, MessageBubble
        ├── lib/api.ts   # Typed fetch client
        └── App.tsx
```

## Deployment

The frontend (static) and backend (stateful Python service) deploy separately.

### Backend — Render, Railway, or Fly.io

The `backend/Dockerfile` is ready to deploy as-is on any of these. Render is the simplest for a portfolio project:

1. Push this repo to GitHub.
2. On [render.com](https://render.com), create a **New Web Service**, point it at the repo, root directory `backend`, and let it detect the Dockerfile.
3. Add environment variables in the Render dashboard: `ANTHROPIC_API_KEY`, `CORS_ORIGINS` (set to your deployed frontend's URL, e.g. `https://docuchat-ai.vercel.app`).
4. Add a **persistent disk** mounted at `/app/chroma_store` (Render → Disks) so uploaded documents survive restarts — otherwise each redeploy wipes the vector store. Set `CHROMA_PERSIST_DIR=/app/chroma_store` to match.
5. Deploy. Note the resulting URL (e.g. `https://docuchat-ai.onrender.com`) — you'll need it for the frontend.

Railway and Fly.io work the same way: build from `backend/Dockerfile`, set the same env vars, attach a persistent volume for `chroma_store`.

> Free tiers on these platforms spin down on inactivity, so the first request after idling will be slow (cold start + re-loading the embedding model). Fine for a portfolio demo; mention it if you link this in interviews.

### Frontend — Vercel or Netlify

1. Import the repo, set the project root to `frontend`.
2. Build command `npm run build`, output directory `dist` (Vercel/Netlify auto-detect this for Vite).
3. Add environment variable `VITE_API_BASE_URL` set to your deployed backend URL from above (no trailing slash).
4. Deploy. Your live app is now at the generated URL (or a custom domain).

Locally, leave `VITE_API_BASE_URL` unset — Vite's dev proxy (configured in `vite.config.ts`) forwards `/api/*` to `localhost:8000` automatically.

### One-host alternative

For a single always-on demo (e.g. a VPS or Fly.io app), run both via `docker-compose` with the backend serving the API and Nginx (or the backend itself) serving the built frontend — useful if you want one URL instead of two.

## Possible extensions

- Swap ChromaDB for a hosted vector DB (Pinecone/Qdrant) for multi-user deployments
- Stream Claude's response token-by-token instead of waiting for the full answer
- Add per-user sessions/auth so documents aren't shared globally
- Support additional file types (docx, txt, markdown)
>>>>>>> 83023dc (Initial commit: DocuChat AI)
