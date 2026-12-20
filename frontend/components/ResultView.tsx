
"use client";

type SpellingError = {
  original_word: string;
  suggested_word: string;
  manglish: string;
  reason: string;
  confidence: number;
  start_index: number;
  end_index: number;
};

type ResultViewProps = {
  originalText: string;
  correctedText: string;
  errors: SpellingError[];
};

export default function ResultView({
  originalText,
  correctedText,
  errors,
}: ResultViewProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Result View
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review your Malayalam corrections
          </p>
        </div>

        <span className="rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
          {errors.length} issues found
        </span>
      </div>

      {/* Highlighted original text */}

      <div className="mb-6">
        <h3 className="mb-3 text-sm font-bold text-slate-700">
          Highlighted mistakes
        </h3>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-lg leading-10">
          {originalText ? (
            originalText.split(/(\s+)/).map((part, index) => {
              const isError = errors.some(
                (item) => item.original_word === part
              );

              return (
                <span
                  key={index}
                  className={
                    isError
                      ? "rounded bg-red-100 px-1 text-red-700 underline decoration-red-400 decoration-wavy"
                      : ""
                  }
                >
                  {part}
                </span>
              );
            })
          ) : (
            <span className="text-sm text-slate-400">
              Your highlighted text will appear here.
            </span>
          )}
        </div>
      </div>

      {/* Corrected text */}

      <div className="mb-6">
        <h3 className="mb-3 text-sm font-bold text-slate-700">
          Corrected paragraph
        </h3>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5 text-lg leading-10 text-slate-800">
          {correctedText || "Your corrected paragraph will appear here."}
        </div>
      </div>

      {/* Error list */}

      <div>
        <h3 className="mb-3 text-sm font-bold text-slate-700">
          Correction suggestions
        </h3>

        {errors.length === 0 ? (
          <div className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
            ✓ No spelling mistakes identified yet.
          </div>
        ) : (
          <div className="space-y-3">
            {errors.map((item, index) => (
              <div
                key={`${item.start_index}-${index}`}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-red-600 line-through">
                    {item.original_word}
                  </span>
                  <span className="text-slate-400">→</span>
                  <span className="font-bold text-emerald-700">
                    {item.suggested_word}
                  </span>
                </div>

                <p className="mt-3 text-sm text-slate-600">
                  {item.reason}
                </p>

                <p className="mt-2 text-xs text-indigo-600">
                  Manglish: {item.manglish}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  Confidence: {(item.confidence * 100).toFixed(0)}%
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
