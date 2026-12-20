import type { ChatSource } from "./types";

interface SourceDocumentsProps {
  sources: ChatSource[];
}

export function SourceDocuments({ sources }: SourceDocumentsProps) {
  if (sources.length === 0) return null;

  // Deduplicate by id+fileName for a clean display while keeping references.
  const unique = Array.from(
    new Map(sources.map((s) => [`${s.id}::${s.fileName}`, s])).values()
  );

  return (
    <div className="mt-3 border-t border-slate-200/80 pt-3">
      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h6m-6 4h6m-6 4h3M5 3h9l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        </svg>
        Sources
      </p>
      <ul className="flex flex-wrap gap-2">
        {unique.map((source) => (
          <li
            key={`${source.id}-${source.fileName}`}
            className="group relative flex min-w-0 max-w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            title={`${source.fileName} (${source.id})`}
          >
            <span className="flex h-5 w-5 flex-none items-center justify-center rounded bg-slate-100 text-slate-500">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor">
                <path d="M7 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9.828a2 2 0 0 0-.586-1.414l-4.828-4.828A2 2 0 0 0 12.172 3H7Z" />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block truncate font-medium text-slate-800">
                {source.fileName}
              </span>
              <span className="block truncate font-mono text-[10px] text-slate-400">
                {source.id}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
