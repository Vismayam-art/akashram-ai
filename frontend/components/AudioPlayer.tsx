
"use client";

type AudioPlayerProps = {
  audioUrl: string;
  loading?: boolean;
  onGenerate: () => void;
};

export default function AudioPlayer({
  audioUrl,
  loading = false,
  onGenerate,
}: AudioPlayerProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-xl">
          🔊
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Audio Pronunciation
          </h2>
          <p className="text-sm text-slate-500">
            Listen to Malayalam pronunciation
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-indigo-50/70 p-5">
        <p className="mb-4 text-sm text-slate-600">
          Generate audio to hear how your Malayalam text is pronounced.
        </p>

        <button
          type="button"
          onClick={onGenerate}
          disabled={loading}
          className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Generating audio..." : "▶ Generate pronunciation"}
        </button>

        {audioUrl && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold text-slate-700">
              Your pronunciation audio
            </p>

            <audio
              key={audioUrl}
              controls
              preload="metadata"
              className="w-full"
              src={audioUrl}
            >
              Your browser does not support audio playback.
            </audio>

            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={audioUrl}
                download="malayalam-pronunciation.mp3"
                className="rounded-xl border border-indigo-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                ↓ Download audio
              </a>
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 text-xs text-slate-400">
  Powered by Google Text-to-Speech.
</p>
    </section>
  );
}
