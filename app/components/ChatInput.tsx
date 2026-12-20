"use client";

import { useEffect, useRef } from "react";
import type { KeyboardEvent } from "react";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
  isSending?: boolean;
}

export function ChatInput({
  value,
  onChange,
  onSend,
  disabled = false,
  isSending = false,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0px";
    const next = Math.min(el.scrollHeight, 180);
    el.style.height = `${next}px`;
  }, [value]);

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && !isSending && value.trim()) {
        onSend();
      }
    }
  }

  const canSend = !disabled && !isSending && value.trim().length > 0;

  return (
    <div className="border-t border-slate-200 bg-white/90 px-4 py-4 backdrop-blur sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-slate-300 bg-white shadow-sm focus-within:border-slate-400 focus-within:ring-2 focus-within:ring-slate-200">
          <label htmlFor="chat-input" className="sr-only">
            Ask a question about your document
          </label>
          <textarea
            id="chat-input"
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your PDF..."
            disabled={disabled}
            className="block max-h-[180px] min-h-[52px] w-full resize-none rounded-2xl bg-transparent px-4 py-3.5 text-sm leading-6 text-slate-900 placeholder:text-slate-400 outline-none disabled:cursor-not-allowed disabled:text-slate-500"
          />
          <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-3 py-2">
            <p className="hidden text-[11px] text-slate-400 sm:block">
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 font-sans text-[10px]">Enter</kbd> to send
              <span className="mx-1.5 text-slate-300">·</span>
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 font-sans text-[10px]">Shift</kbd> + <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 font-sans text-[10px]">Enter</kbd> for new line
            </p>
            <p className="text-[11px] text-slate-400 sm:hidden">Enter to send</p>
            <button
              type="button"
              onClick={onSend}
              disabled={!canSend}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
              aria-label="Send message"
            >
              {isSending ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  <span className="hidden sm:inline">Sending</span>
                </>
              ) : (
                <>
                  <span className="hidden sm:inline">Send</span>
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.77 59.77 0 0 1 21.485 12 59.77 59.77 0 0 1 3.27 20.875L6 12Zm0 0h7.5" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
        <p className="mt-2 text-center text-[11px] text-slate-400">
          Answers are generated from your uploaded document content.
        </p>
      </div>
    </div>
  );
}
