
"use client";

type DiffViewProps = {
  originalText: string;
  correctedText: string;
};

function getChangedWords(original: string, corrected: string) {
  const oldWords = original.split(/(\s+)/);
  const newWords = corrected.split(/(\s+)/);

  const rows = Array.from({ length: oldWords.length + 1 }, () =>
    Array(newWords.length + 1).fill(0)
  );

  for (let i = oldWords.length - 1; i >= 0; i--) {
    for (let j = newWords.length - 1; j >= 0; j--) {
      rows[i][j] =
        oldWords[i] === newWords[j]
          ? 1 + rows[i + 1][j + 1]
          : Math.max(rows[i + 1][j], rows[i][j + 1]);
    }
  }

  const oldChanged = new Set<number>();
  const newChanged = new Set<number>();
  let i = 0;
  let j = 0;

  while (i < oldWords.length && j < newWords.length) {
    if (oldWords[i] === newWords[j]) {
      i++;
      j++;
    } else if (rows[i + 1][j] >= rows[i][j + 1]) {
      oldChanged.add(i++);
    } else {
      newChanged.add(j++);
    }
  }

  while (i < oldWords.length) oldChanged.add(i++);
  while (j < newWords.length) newChanged.add(j++);

  return { oldWords, newWords, oldChanged, newChanged };
}

export default function DiffView({
  originalText,
  correctedText,
}: DiffViewProps) {
  const diff = getChangedWords(originalText, correctedText);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl">
            ⇄
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Before & After
            </h2>
            <p className="text-sm text-slate-500">
              Compare your original and corrected writing
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-red-100">
          <div className="border-b border-red-100 bg-red-50 px-4 py-3">
            <span className="text-sm font-bold text-red-700">
              Original text
            </span>
          </div>
          <div className="min-h-[180px] whitespace-pre-wrap p-5 text-lg leading-9 text-slate-700">
            {diff.oldWords.map((word, index) => (
              <span
                key={index}
                className={
                  diff.oldChanged.has(index)
                    ? "rounded bg-red-100 text-red-700 line-through"
                    : ""
                }
              >
                {word}
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-emerald-100">
          <div className="border-b border-emerald-100 bg-emerald-50 px-4 py-3">
            <span className="text-sm font-bold text-emerald-700">
              Corrected text
            </span>
          </div>
          <div className="min-h-[180px] whitespace-pre-wrap p-5 text-lg leading-9 text-slate-700">
            {diff.newWords.map((word, index) => (
              <span
                key={index}
                className={
                  diff.newChanged.has(index)
                    ? "rounded bg-emerald-100 font-semibold text-emerald-800"
                    : ""
                }
              >
                {word}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
        <span>
          <span className="mr-1 inline-block h-3 w-3 rounded bg-red-200" />
          Removed or changed
        </span>
        <span>
          <span className="mr-1 inline-block h-3 w-3 rounded bg-emerald-200" />
          Added or corrected
        </span>
      </div>
    </section>
  );
}
