
"use client";

type WordPopoverProps = {
  originalWord: string;
  suggestedWord: string;
  manglish: string;
  reason: string;
  confidence: number;
  onApply: () => void;
  onClose: () => void;
};

export default function WordPopover({
  originalWord,
  suggestedWord,
  manglish,
  reason,
  confidence,
  onApply,
  onClose,
}: WordPopoverProps) {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-indigo-100 bg-white p-5 shadow-xl">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-bold text-slate-900">
          Spelling suggestion
        </h3>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close suggestion"
          className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100"
        >
          ✕
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-lg bg-red-50 px-3 py-2 text-red-600 line-through">
          {originalWord}
        </span>

        <span className="text-slate-400">→</span>

        <span className="rounded-lg bg-emerald-50 px-3 py-2 font-bold text-emerald-700">
          {suggestedWord}
        </span>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <p className="text-xs font-semibold text-slate-400">
            MANGLISH
          </p>
          <p className="mt-1 text-sm text-slate-700">
            {manglish || "Not available"}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-400">
            EXPLANATION
          </p>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            {reason}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-400">
            CONFIDENCE
          </p>
          <p className="mt-1 text-sm font-semibold text-indigo-600">
            {(confidence * 100).toFixed(0)}%
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onApply}
        className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
      >
        ✓ Apply correction
      </button>
    </div>
  );
}