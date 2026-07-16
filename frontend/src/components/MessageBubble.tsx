import { useState } from "react";
import { ChevronDown, ChevronUp, FileText, User, Sparkles } from "lucide-react";
import type { Source } from "../lib/api";

export interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

export function MessageBubble({ message }: { message: Message }) {
  const [showSources, setShowSources] = useState(false);
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser ? "bg-slate-800 text-white" : "bg-indigo-100 text-indigo-600"
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
      </div>

      <div className={`flex max-w-[75%] flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? "rounded-tr-sm bg-slate-800 text-white"
              : "rounded-tl-sm bg-white text-slate-800 shadow-sm ring-1 ring-slate-200"
          }`}
        >
          {message.content}
        </div>

        {message.sources && message.sources.length > 0 && (
          <div className="w-full">
            <button
              onClick={() => setShowSources((s) => !s)}
              className="flex items-center gap-1 text-xs font-medium text-indigo-500 hover:text-indigo-700"
            >
              {message.sources.length} source{message.sources.length > 1 ? "s" : ""}
              {showSources ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
            {showSources && (
              <div className="mt-2 space-y-2">
                {message.sources.map((source, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600"
                  >
                    <div className="mb-1 flex items-center gap-1.5 font-medium text-slate-700">
                      <FileText className="h-3.5 w-3.5 text-indigo-500" />
                      [{i + 1}] {source.filename} &middot; page {source.page}
                    </div>
                    <p className="line-clamp-3 text-slate-500">{source.chunk_text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
