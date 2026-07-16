import { useRef, useState } from "react";
import { FileText, Trash2, Upload, Loader2 } from "lucide-react";
import type { DocumentInfo } from "../lib/api";

interface Props {
  documents: DocumentInfo[];
  onUpload: (file: File) => Promise<void>;
  onDelete: (filename: string) => Promise<void>;
}

export function DocumentPanel({ documents, onUpload, onDelete }: Props) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        await onUpload(file);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex h-full flex-col gap-4">
      <div>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
          Documents
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Upload PDFs to build your knowledge base.
        </p>
      </div>

      <label
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/50"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
      >
        {isUploading ? (
          <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        ) : (
          <Upload className="h-6 w-6 text-slate-400" />
        )}
        <span className="text-sm font-medium text-slate-600">
          {isUploading ? "Processing..." : "Drop a PDF or click to upload"}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={isUploading}
        />
      </label>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}

      <div className="flex-1 space-y-2 overflow-y-auto">
        {documents.length === 0 && (
          <p className="rounded-lg bg-slate-100 px-3 py-4 text-center text-sm text-slate-400">
            No documents yet.
          </p>
        )}
        {documents.map((doc) => (
          <div
            key={doc.filename}
            className="group flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5"
          >
            <FileText className="h-5 w-5 shrink-0 text-indigo-500" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800">{doc.filename}</p>
              <p className="text-xs text-slate-400">
                {doc.page_count} pages &middot; {doc.chunk_count} chunks
              </p>
            </div>
            <button
              onClick={() => onDelete(doc.filename)}
              className="shrink-0 rounded-md p-1.5 text-slate-300 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"
              aria-label={`Remove ${doc.filename}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
