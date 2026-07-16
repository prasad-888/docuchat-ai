const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

export interface DocumentInfo {
  filename: string;
  chunk_count: number;
  page_count: number;
}

export interface Source {
  filename: string;
  page: number;
  chunk_text: string;
  score: number;
}

export interface ChatResponse {
  answer: string;
  sources: Source[];
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(body.detail ?? `Request failed with ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  listDocuments: () =>
    fetch(`${API_BASE}/api/documents`).then((r) => handle<DocumentInfo[]>(r)),

  uploadDocument: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return fetch(`${API_BASE}/api/documents`, { method: "POST", body: form }).then((r) =>
      handle<DocumentInfo>(r),
    );
  },

  deleteDocument: (filename: string) =>
    fetch(`${API_BASE}/api/documents/${encodeURIComponent(filename)}`, {
      method: "DELETE",
    }).then((r) => handle<{ deleted_chunks: number }>(r)),

  chat: (question: string) =>
    fetch(`${API_BASE}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    }).then((r) => handle<ChatResponse>(r)),
};
