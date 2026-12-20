"use client";

import type { UploadSuccess } from "./types";

interface ChatHeaderProps {
  documents: UploadSuccess[];
  onOpenSidebar: () => void;
  onNewChat: () => void;
}

export function ChatHeader({
  documents,
  onOpenSidebar,
  onNewChat,
}: ChatHeaderProps) {
  return (
    <header className="flex h-16 flex-none items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
            New conversation
          </h1>
          <p className="truncate text-xs text-slate-500">
            {documents.length > 0
              ? `${documents.length} document${documents.length === 1 ? "" : "s"} ready · ${documents.map((d) => d.fileName).join(", ")}`
              : "Upload a PDF in the sidebar to begin"}
          </p>
        </div>
      </div>

      <div className="flex flex-none items-center gap-2">
        <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 sm:inline-flex">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Gemini powered
        </span>
        <button
          type="button"
          onClick={onNewChat}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
          </svg>
          <span className="hidden sm:inline">New chat</span>
        </button>
      </div>
    </header>
  );
}
