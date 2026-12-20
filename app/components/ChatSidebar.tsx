"use client";

import { PdfUpload } from "./PdfUpload";
import type { UploadSuccess } from "./types";

interface ChatSidebarProps {
  onUploaded: (result: UploadSuccess) => void;
  uploadedFiles: UploadSuccess[];
  messageCount: number;
  isOpen: boolean;
  onClose: () => void;
}

export function ChatSidebar({
  onUploaded,
  uploadedFiles,
  messageCount,
  isOpen,
  onClose,
}: ChatSidebarProps) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-40 flex w-[300px] flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:z-auto lg:w-[320px] lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <div className="flex h-16 flex-none items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h6m-6 4h6m-6 4h3M5 3h9l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-slate-900">
                AI PDF Assistant
              </p>
              <p className="text-[11px] text-slate-500">Document chat</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          <PdfUpload onUploaded={onUploaded} />

          <div className="mt-5">
            <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Documents
            </p>
            {uploadedFiles.length === 0 ? (
              <p className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-3 text-xs text-slate-500">
                No documents uploaded yet in this session.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {uploadedFiles.map((doc) => (
                  <li
                    key={doc.documentId}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2"
                    title={doc.fileName}
                  >
                    <span className="flex h-6 w-6 flex-none items-center justify-center rounded bg-rose-50 text-rose-600">
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
                        <path d="M7 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9.828a2 2 0 0 0-.586-1.414l-4.828-4.828A2 2 0 0 0 12.172 3H7Z" />
                      </svg>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-slate-800">
                        {doc.fileName}
                      </span>
                      <span className="block text-[10px] text-slate-500">
                        {doc.totalChunks} chunks · {doc.totalEmbeddings} embeddings
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex-none border-t border-slate-200 px-5 py-4">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>{messageCount} messages</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Ready
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
