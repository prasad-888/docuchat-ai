import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { api, type DocumentInfo } from "./lib/api";
import { DocumentPanel } from "./components/DocumentPanel";
import { ChatWindow } from "./components/ChatWindow";
import type { Message } from "./components/MessageBubble";

function App() {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isBusy, setIsBusy] = useState(false);

  const refreshDocuments = async () => {
    setDocuments(await api.listDocuments());
  };

  useEffect(() => {
    refreshDocuments();
  }, []);

  const handleUpload = async (file: File) => {
    await api.uploadDocument(file);
    await refreshDocuments();
  };

  const handleDelete = async (filename: string) => {
    await api.deleteDocument(filename);
    await refreshDocuments();
  };

  const handleSend = async (question: string) => {
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setIsBusy(true);
    try {
      const response = await api.chat(question);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response.answer, sources: response.sources },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: e instanceof Error ? `Error: ${e.message}` : "Something went wrong.",
        },
      ]);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="flex h-screen flex-col">
      <header className="flex items-center gap-2 border-b border-slate-200 bg-white px-6 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
          <FileText className="h-4.5 w-4.5" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-slate-900">DocuChat AI</h1>
          <p className="text-xs text-slate-400">Retrieval-augmented Q&A over your documents</p>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        <aside className="w-80 shrink-0 border-r border-slate-200 bg-white px-4 py-5">
          <DocumentPanel
            documents={documents}
            onUpload={handleUpload}
            onDelete={handleDelete}
          />
        </aside>

        <section className="flex-1 overflow-hidden bg-slate-50">
          <ChatWindow
            messages={messages}
            onSend={handleSend}
            isBusy={isBusy}
            hasDocuments={documents.length > 0}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
