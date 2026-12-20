
"use client";

import { useState } from "react";

type ManglishBoxProps = {
  manglish: string;
  onManglishChange: (value: string) => void;
  convertedText: string;
  onConvert: () => void;
  loading?: boolean;
  error?: string;
};

export default function ManglishBox({
  manglish,
  onManglishChange,
  convertedText,
  onConvert,
  loading = false,
  error = "",
}: ManglishBoxProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(convertedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-xl">
          അ
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Manglish Box
          </h2>
          <p className="text-sm text-slate-500">
            Type Malayalam using English letters
          </p>
        </div>
      </div>

      {/* Input */}
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        English-letter typing
      </label>

      <textarea
        value={manglish}
        onChange={(event) => onManglishChange(event.target.value)}
        placeholder="Example: Enikku Malayalam ishtamaanu..."
        maxLength={5000}
        disabled={loading}
        className="min-h-[130px] w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-base outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50 disabled:opacity-60"
      />

      <div className="mt-2 flex justify-between text-xs text-slate-400">
        <span>Enter your Manglish text</span>
        <span>{manglish.length}/5000</span>
      </div>

      {/* Convert button */}
      <button
        type="button"
        onClick={onConvert}
        disabled={loading || !manglish.trim()}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3.5 text-sm font-bold text-white transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Converting...
          </>
        ) : (
          <>Convert to Malayalam →</>
        )}
      </button>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {/* Output */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-semibold text-slate-700">
            Malayalam output
          </label>

          {convertedText && (
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
            >
              {copied ? "✓ Copied!" : "Copy Malayalam"}
            </button>
          )}
        </div>

        <div
          aria-live="polite"
          className="min-h-[110px] whitespace-pre-wrap break-words rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 text-lg leading-9 text-slate-800"
        >
          {convertedText || (
            <span className="text-sm text-slate-400">
              Your Malayalam conversion will appear here.
            </span>
          )}
        </div>
      </div>

      <p className="mt-4 text-xs leading-5 text-slate-400">
        Powered by AI4Bharat IndicXlit transliteration.
      </p>

    </section>
  );
}
