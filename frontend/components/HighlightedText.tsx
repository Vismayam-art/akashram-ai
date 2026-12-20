
"use client";

type HighlightError = {
  original_word: string;
  suggested_word: string;
  manglish: string;
  reason: string;
  confidence: number;
  start_index: number;
  end_index: number;
};

type HighlightedTextProps = {
  text: string;
  errors: HighlightError[];
  onSelect: (error: HighlightError) => void;
};

export default function HighlightedText({
  text,
  errors,
  onSelect,
}: HighlightedTextProps) {
  const segments: React.ReactNode[] = [];
  let cursor = 0;

  const sortedErrors = [...errors].sort(
    (a, b) => a.start_index - b.start_index
  );

  sortedErrors.forEach((item, index) => {
    const start = item.start_index;
    const end = item.end_index;

    // Validate the position before highlighting.
    if (
      start < cursor ||
      start < 0 ||
      end <= start ||
      end > text.length ||
      text.slice(start, end) !== item.original_word
    ) {
      return;
    }

    if (start > cursor) {
      segments.push(
        <span key={`text-${index}`}>
          {text.slice(cursor, start)}
        </span>
      );
    }

    segments.push(
      <button
        key={`error-${index}`}
        type="button"
        onClick={() => onSelect(item)}
        title="Click to view spelling suggestion"
        className="inline rounded-md bg-red-100 px-1 text-red-700 underline decoration-red-400 decoration-wavy underline-offset-4 transition hover:bg-red-200"
      >
        {text.slice(start, end)}
      </button>
    );

    cursor = end;
  });

  if (cursor < text.length) {
    segments.push(
      <span key="remaining-text">
        {text.slice(cursor)}
      </span>
    );
  }

  return (
    <section className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Spelling mistakes highlighted
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Click a highlighted word to view its correction.
          </p>
        </div>

        <span className="rounded-full bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          {errors.length} issues found
        </span>
      </div>

      <div className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-5 text-lg leading-10 text-slate-800">
        {segments.length > 0 ? (
          segments
        ) : (
          <span>{text || "Your original text will appear here."}</span>
        )}
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Red underline indicates a detected spelling issue.
      </p>
    </section>
  );
}