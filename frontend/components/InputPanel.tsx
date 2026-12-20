
"use client";

type InputPanelProps = {
  text: string;
  onTextChange: (value: string) => void;
  onCheck: () => void;
  loading: boolean;
  onVoiceClick: () => void;
};

export default function InputPanel({
  text,
  onTextChange,
  onCheck,
  loading,
  onVoiceClick,
}: InputPanelProps) {
  const wordCount = text.trim()
    ? text.trim().split(/\s+/).length
    : 0;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Input Panel
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Write, paste or speak Malayalam
          </p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700">
          Malayalam
        </span>
      </div>

      <div className="mb-4 flex gap-3">
        <button
          type="button"
          onClick={onVoiceClick}
          className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
        >
          🎙 Voice input
        </button>
        <span className="self-center text-xs text-slate-400">
          Or type / paste below
        </span>
      </div>

      <textarea
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
        maxLength={5000}
        placeholder="ഇവിടെ മലയാളത്തിൽ എഴുതുക..."
        className="min-h-[280px] w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-5 text-lg leading-9 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
      />

      <div className="mt-3 flex justify-between text-xs text-slate-500">
        <span>{wordCount} words</span>
        <span>{text.length}/5000 characters</span>
      </div>

      <button
        type="button"
        onClick={onCheck}
        disabled={loading || !text.trim()}
        className="mt-6 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-4 font-bold text-white shadow-lg shadow-indigo-100 transition hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Analysing..." : "✦ Check Malayalam"}
      </button>
    </section>
  );
}
