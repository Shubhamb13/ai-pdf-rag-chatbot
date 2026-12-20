"use client";

import { useRef, useState } from "react";
import type { DragEvent, ChangeEvent } from "react";
import type { ApiErrorResponse, UploadSuccess } from "./types";

interface PdfUploadProps {
  onUploaded: (result: UploadSuccess) => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function PdfUpload({ onUploaded }: PdfUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UploadSuccess | null>(null);

  function validateFile(file: File): string | null {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) return "Only PDF files are allowed.";
    if (file.size === 0) return "The selected file is empty.";
    if (file.size > MAX_FILE_SIZE) return "File size must be 10 MB or less.";
    return null;
  }

  function handleFile(file: File | null) {
    setError(null);
    setResult(null);
    setProgress(0);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const validationError = validateFile(file);
    if (validationError) {
      setSelectedFile(null);
      setError(validationError);
      return;
    }
    setSelectedFile(file);
  }

  function onInputChange(e: ChangeEvent<HTMLInputElement>) {
    handleFile(e.target.files?.[0] ?? null);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0] ?? null);
  }

  function onDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(true);
  }

  function onDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
  }

  async function upload() {
    if (!selectedFile || isUploading) return;
    const validationError = validateFile(selectedFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsUploading(true);
    setError(null);
    setProgress(10);

    // Simulated progress while the server processes the PDF.
    const timer = window.setInterval(() => {
      setProgress((p) => (p < 90 ? p + Math.max(2, (90 - p) * 0.08) : p));
    }, 250);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json().catch(() => ({}))) as
        | UploadSuccess
        | ApiErrorResponse;

      if (!res.ok) {
        const message =
          ("error" in data && data.error) ||
          "Upload failed. Please try again.";
        throw new Error(message);
      }

      const success = data as UploadSuccess;
      setProgress(100);
      setResult(success);
      onUploaded(success);
      setSelectedFile(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setProgress(0);
      setError(
        err instanceof Error ? err.message : "Upload failed. Please try again."
      );
    } finally {
      window.clearInterval(timer);
      setIsUploading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Document</h2>
          <p className="text-xs text-slate-500">Upload a PDF to chat with it</p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
          PDF · 10 MB max
        </span>
      </div>

      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Upload a PDF file"
        className={[
          "group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition-colors",
          isDragging
            ? "border-sky-400 bg-sky-50"
            : "border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-50",
          isUploading ? "pointer-events-none opacity-70" : "",
        ].join(" ")}
      >
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-slate-200">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 16V4m0 0 4 4m-4-4-4 4M4 20h16"
            />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-800">
          <span className="text-sky-700">Click to upload</span> or drag and drop
        </p>
        <p className="mt-1 text-xs text-slate-500">PDF documents only</p>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={onInputChange}
          disabled={isUploading}
        />
      </div>

      {selectedFile && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-8 w-8 flex-none items-center justify-center rounded-md bg-rose-50 text-rose-600 ring-1 ring-rose-100">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <path d="M7 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9.828a2 2 0 0 0-.586-1.414l-4.828-4.828A2 2 0 0 0 12.172 3H7Zm5 1.5 5.5 5.5H13a1 1 0 0 1-1-1V4.5Z" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-800">
                {selectedFile.name}
              </p>
              <p className="text-xs text-slate-500">
                {formatBytes(selectedFile.size)}
              </p>
            </div>
          </div>
          {!isUploading && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleFile(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              aria-label="Remove selected file"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          )}
        </div>
      )}

      {isUploading && (
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
            <span>Processing PDF…</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-sky-600 transition-[width] duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            Extracting text, generating embeddings, and storing in ChromaDB.
          </p>
        </div>
      )}

      {error && (
        <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {error}
        </div>
      )}

      {result && !error && (
        <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5">
          <div className="flex items-start gap-2">
            <div className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4 10-10" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-emerald-900">
                PDF processed successfully
              </p>
              <p className="mt-0.5 truncate text-xs text-emerald-800/90" title={result.fileName}>
                {result.fileName}
              </p>
              <dl className="mt-2 grid grid-cols-3 gap-2 text-[11px]">
                <div className="rounded-md bg-white/70 px-2 py-1.5 ring-1 ring-emerald-100">
                  <dt className="text-emerald-700/80">Chunks</dt>
                  <dd className="font-semibold text-emerald-950">{result.totalChunks}</dd>
                </div>
                <div className="rounded-md bg-white/70 px-2 py-1.5 ring-1 ring-emerald-100">
                  <dt className="text-emerald-700/80">Embeddings</dt>
                  <dd className="font-semibold text-emerald-950">{result.totalEmbeddings}</dd>
                </div>
                <div className="rounded-md bg-white/70 px-2 py-1.5 ring-1 ring-emerald-100">
                  <dt className="text-emerald-700/80">Records</dt>
                  <dd className="font-semibold text-emerald-950">{result.totalRecords}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {selectedFile && !isUploading && (
        <button
          type="button"
          onClick={upload}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          Upload and process PDF
        </button>
      )}
    </div>
  );
}
