
"use client";

import { useState } from "react";
import ManglishBox from "../components/ManglishBox";
import AudioPlayer from "../components/AudioPlayer";
import DiffView from "../components/DiffView";
import HighlightedText from "../components/HighlightedText";
import WordPopover from "../components/WordPopover";

type SpellingError = {
  original_word: string;
  suggested_word: string;
  manglish: string;
  reason: string;
  confidence: number;
  start_index: number;
  end_index: number;
};

type CheckResult = {
  success: boolean;
  original_text: string;
  corrected_text: string;
  errors: SpellingError[];
  total_errors: number;
  model: string;
};

export default function Home() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiMode, setAiMode] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [selectedError, setSelectedError] =
  useState<SpellingError | null>(null);

  const [manglish, setManglish] = useState("");
  const [convertedText, setConvertedText] = useState("");
  const [manglishLoading, setManglishLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioLoading, setAudioLoading] = useState(false);
  const [featureMessage, setFeatureMessage] = useState("");
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);

  const wordCount = text.trim()
    ? text.trim().split(/\s+/).length
    : 0;

  async function checkText() {
    if (!text.trim()) {
      setError("Please enter Malayalam text first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        process.env.NEXT_PUBLIC_API_URL ||
          "http://127.0.0.1:8000/api/check",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Spelling analysis failed."
        );
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to Akashram AI."
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyCorrectedText() {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(
        result.corrected_text
      );

      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(
        "Unable to copy text. Please copy it manually."
      );
    }
  }

  function clearEditor() {
    setText("");
    setResult(null);
    setError("");
    setCopied(false);
    setFeatureMessage("");
  }

  async function handleManglishConvert() {
  if (!manglish.trim()) {
    setConvertedText("");
    setFeatureMessage("Please enter Manglish text first.");
    return;
  }

  setManglishLoading(true);
  setConvertedText("");
  setFeatureMessage("");
  setError("");

  try {
    const apiBaseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
    )
      .replace(/\/api\/check\/?$/, "")
      .replace(/\/api\/?$/, "")
      .replace(/\/+$/, "");

    const response = await fetch(
      `${apiBaseUrl}/api/transliterate`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: manglish.trim(),
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Manglish conversion failed.");
    }

    if (!data.converted_text) {
      throw new Error("No Malayalam output received.");
    }

    setConvertedText(data.converted_text);
    setFeatureMessage("✓ Manglish conversion completed successfully!");

  } catch (err) {
    setFeatureMessage(
      err instanceof Error
        ? err.message
        : "Unable to connect to transliteration service."
    );
  } finally {
    setManglishLoading(false);
  }
}

  
async function handleAudioGenerate() {
  
  const textToSpeak =
  result?.corrected_text?.trim() ||
  text.trim();


  if (!textToSpeak) {
    setFeatureMessage(
      "Please enter Malayalam text before generating audio."
    );
    return;
  }

  setAudioLoading(true);
  setFeatureMessage("");

  try {
    const apiBaseUrl = (
      process.env.NEXT_PUBLIC_API_URL ||
      "http://127.0.0.1:8000"
    )
      .replace(/\/api\/check\/?$/, "")
      .replace(/\/api\/?$/, "")
      .replace(/\/+$/, "");

    const response = await fetch(
      `${apiBaseUrl}/api/tts`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: textToSpeak,
        }),
      }
    );

    if (!response.ok) {
      let message = "Audio generation failed.";

      try {
        const data = await response.json();
        message = data.detail || message;
      } catch {
        // Use the default error message.
      }

      throw new Error(message);
    }

    const audioBlob = await response.blob();

    if (!audioBlob.size) {
      throw new Error("Received empty audio.");
    }

    const newAudioUrl = URL.createObjectURL(audioBlob);

    setAudioUrl((previousUrl) => {
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
      }

      return newAudioUrl;
    });

    setFeatureMessage(
      "✓ Malayalam pronunciation generated successfully!"
    );

  } catch (err) {
    setFeatureMessage(
      err instanceof Error
        ? err.message
        : "Unable to generate Malayalam audio."
    );
  } finally {
    setAudioLoading(false);
  }
}


  

  function handleVoiceInput() {
    type SpeechResultEvent = {
      results: {
        [index: number]: {
          [index: number]: {
            transcript: string;
          };
        };
      };
    };

    type SpeechRecognitionInstance = {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onresult: ((event: SpeechResultEvent) => void) | null;
      onerror: ((event: { error: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
    };

    type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

    const speechWindow = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };

    const SpeechRecognition =
      speechWindow.SpeechRecognition ||
      speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setFeatureMessage(
        "Speech recognition is not supported in this browser. Please use Google Chrome."
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "ml-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();

      if (transcript) {
        setText(transcript);
        setResult(null);
        setFeatureMessage("Malayalam voice recognized successfully!");
      }
    };

    recognition.onerror = (event) => {
      setFeatureMessage(`Voice recognition error: ${event.error}`);
    };

    recognition.onend = () => {
      console.log("Malayalam voice recognition ended.");
    };

    setFeatureMessage("Listening... Speak in Malayalam.");

    try {
      recognition.start();
    } catch {
      setFeatureMessage("Unable to start microphone. Please try again.");
    }
  }

  function handleUndo() {
    if (undoStack.length === 0) return;

    const previousText = undoStack[undoStack.length - 1];

    setRedoStack((prev) => [...prev, text]);
    setUndoStack((prev) => prev.slice(0, -1));
    setText(previousText);
    setResult(null);
  }

  function handleRedo() {
    if (redoStack.length === 0) return;

    const nextText = redoStack[redoStack.length - 1];

    setUndoStack((prev) => [...prev, text]);
    setRedoStack((prev) => prev.slice(0, -1));
    setText(nextText);
    setResult(null);
  }

  function applyCorrection(item: SpellingError) {
    const start = item.start_index;
    const end = item.end_index;

    if (
      start < 0 ||
      end <= start ||
      end > text.length ||
      text.slice(start, end) !== item.original_word
    ) {
      setFeatureMessage(
        "Could not apply this correction automatically. Please check the word manually."
      );
      return;
    }

    setUndoStack((prev) => [...prev, text]);
    setRedoStack([]);

    const updatedText =
      text.slice(0, start) +
      item.suggested_word +
      text.slice(end);

    setText(updatedText);
    setResult(null);
    setFeatureMessage("✓ Correction applied. Analyse your text again.");
  }

  function previewSampleAnalysis() {
    const sampleText =
      "എനിക്ക് മലയാളം എഴുതാൻ ഇഷ്ടമാണ. ഞാൻ എല്ലാ ദിവസവും പഠിക്കുന്നു.";

    const incorrectWord = "ഇഷ്ടമാണ";
    const correctedWord = "ഇഷ്ടമാണ്";

    const startIndex = sampleText.indexOf(incorrectWord);

    if (startIndex === -1) return;

    const correctedText =
      sampleText.slice(0, startIndex) +
      correctedWord +
      sampleText.slice(startIndex + incorrectWord.length);

    setText(sampleText);
    setError("");
    setSelectedError(null);

    setResult({
      success: true,
      original_text: sampleText,
      corrected_text: correctedText,
      errors: [
        {
          original_word: incorrectWord,
          suggested_word: correctedWord,
          manglish: "ishtamaanu",
          reason: "This word needs the correct spelling.",
          confidence: 0.98,
          start_index: startIndex,
          end_index: startIndex + incorrectWord.length,
        },
      ],
      total_errors: 1,
      model: "Frontend Demo",
    });
  }


  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f8fd] text-slate-900">

      {/* NAVIGATION */}

      <nav className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 md:px-10">

          <a href="#" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-700 text-2xl font-bold text-white shadow-lg shadow-indigo-200">
              അ
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-tight">
                Akashram AI
              </h1>

              <p className="text-[11px] font-medium tracking-wide text-slate-500">
                MALAYALAM WRITING ASSISTANT
              </p>
            </div>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#editor" className="transition hover:text-indigo-600">
              Workspace
            </a>

            <a href="#tools" className="transition hover:text-indigo-600">
              Tools
            </a>

            <a href="#features" className="transition hover:text-indigo-600">
              Features
            </a>

            <span className="rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700">
              ✦ AI Powered
            </span>
          </div>

          <a
            href="#editor"
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Start writing →
          </a>

        </div>
      </nav>

      {/* HERO */}

      <section className="relative px-5 pb-12 pt-20 md:pb-20 md:pt-28">

        <div className="pointer-events-none absolute left-1/2 top-0 -z-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-indigo-200/30 blur-[110px]" />

        <div className="relative mx-auto max-w-4xl text-center">

          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-5 py-2.5 text-xs font-semibold text-indigo-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            YOUR INTELLIGENT MALAYALAM WRITING PARTNER
          </div>

          <h2 className="text-4xl font-black leading-[1.15] tracking-tight text-slate-900 sm:text-5xl md:text-7xl">
            Every word matters.

            <span className="mt-2 block bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 bg-clip-text text-transparent">
              Write it beautifully.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-slate-500 md:text-lg">
            Write Malayalam with confidence. Discover spelling
            mistakes, understand corrections and make every
            sentence better with intelligent AI proofreading.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-slate-500">
            <span>✦ Context-aware proofreading</span>
            <span>✦ Smart suggestions</span>
            <span>✦ Simple explanations</span>
          </div>

        </div>
      </section>

      {/* EDITOR WORKSPACE */}

      <section
        id="editor"
        className="mx-auto max-w-[1100px] scroll-mt-24 px-4 pb-24 md:px-8"
      >

        <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_25px_80px_-30px_rgba(54,49,110,0.20)]">

          {/* EDITOR HEADER */}

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-6 py-6 md:px-9">

            <div className="flex items-center gap-4">

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-2xl text-indigo-600">
                ✎
              </div>

              <div>
                <h3 className="text-lg font-bold tracking-tight">
                  Writing workspace
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Your personal Malayalam proofreading studio
                </p>
              </div>

            </div>

            <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              AI Engine
            </div>

          </div>

          {/* TOOLBAR */}

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-[#fcfcff] px-6 py-4 md:px-9">

            <div className="flex items-center gap-3">

              <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2">
                <span className="font-bold text-indigo-700">
                  അ
                </span>

                <span className="text-xs font-semibold text-indigo-700">
                  Malayalam
                </span>

                <span className="text-xs text-indigo-400">
                  ⌄
                </span>
              </div>

              <button
  type="button"
  onClick={() => setAiMode((prev) => !prev)}
  aria-pressed={aiMode}
  className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
    aiMode
      ? "border-indigo-200 bg-indigo-50 text-indigo-700"
      : "border-slate-200 bg-white text-slate-600"
  }`}
>
  {aiMode ? "✦ AI Writing Mode" : "✎ Manual Writing Mode"}
</button>

            </div>

            <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
              <span>{wordCount} words</span>

              <span className="h-4 w-px bg-slate-200" />

              <span>{text.length}/5000 characters</span>
            </div>

          </div>

          {/* TEXT AREA */}

          <div className="p-5 md:p-9">

            <div className="mb-4 flex items-center justify-between">

              <label
                htmlFor="malayalam-input"
                className="text-sm font-bold text-slate-700"
              >
                Your Malayalam text
              </label>

              <span className="text-xs text-slate-400">
                Maximum 5000 characters
              </span>

            </div>

            <textarea
              id="malayalam-input"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setResult(null);
                setError("");
              }}
              maxLength={5000}
              placeholder="ഇവിടെ മലയാളത്തിൽ നിങ്ങളുടെ വാചകം എഴുതുക..."
              className="min-h-[300px] w-full resize-y rounded-2xl border border-slate-200 bg-[#fafaff] p-6 text-lg leading-10 text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50 md:min-h-[340px]"
              spellCheck={false}
            />

            {/* EDITOR ACTIONS */}
            <button
  type="button"
  onClick={async () => {
    try {
      await navigator.clipboard.writeText(text);
      setFeatureMessage("✓ Original text copied!");
    } catch {
      setFeatureMessage("Unable to copy text.");
    }
  }}
  disabled={!text.trim()}
  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-indigo-50 disabled:opacity-50"
>
  Copy original text
</button>

            <div className="mt-6 flex flex-col-reverse items-stretch justify-between gap-4 sm:flex-row sm:items-center">

              <div className="flex flex-wrap gap-2">

                <button
                  type="button"
                  onClick={clearEditor}
                  className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                >
                  ✕ Clear editor
                </button>

                <button
                  type="button"
                  onClick={handleVoiceInput}
                  className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                >
                  🎙 Voice input
                </button>
                <button
  type="button"
  onClick={handleUndo}
  disabled={undoStack.length === 0}
  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
>
  ↶ Undo
</button>

<button
  type="button"
  onClick={handleRedo}
  disabled={redoStack.length === 0}
  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
>
  ↷ Redo
</button>

              </div>
              <button
  type="button"
  onClick={previewSampleAnalysis}
  className="rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
>
  ✦ Preview Demo Results
</button>

              <button
                type="button"
                onClick={checkText}
                  
                disabled={loading || !text.trim()}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-8 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-200 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {loading
                  ? "◌ Analysing your writing..."
                  : "✦ Analyse my Malayalam"}
              </button>

            </div>

            {/* LOADING */}

            {loading && (
              <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5">

                <div className="flex items-center gap-3">

                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />

                  <div>
                    <p className="text-sm font-bold text-indigo-800">
                      Analysing your paragraph
                    </p>

                    <p className="mt-1 text-xs text-indigo-600">
                      Waiting for the AI proofreading service. This can
                      take some time if the model is busy.
                    </p>
                  </div>

                </div>
              </div>
            )}

            {/* ERROR */}

            {error && (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                <p className="font-bold">
                  Something went wrong
                </p>

                <p className="mt-1">{error}</p>
              </div>
            )}

          </div>
        </div>

        {/* RESULTS */}

        {result && (
          <div className="mt-8 space-y-6">

            {/* SUMMARY */}

            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm md:p-9">

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
                    AI ANALYSIS COMPLETE
                  </p>

                  <h3 className="mt-2 text-2xl font-extrabold">
                    Your writing report
                  </h3>
                </div>

                <div className="rounded-2xl bg-indigo-50 px-5 py-3 text-center">
                  <p className="text-2xl font-black text-indigo-700">
                    {result.total_errors}
                  </p>

                  <p className="text-[11px] font-semibold text-indigo-600">
                    Issues found
                  </p>
                </div>

              </div>

              {/* CORRECTED PARAGRAPH */}
            {result.total_errors > 0 && (

              <div className="mt-8 overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50/50">

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 px-5 py-4">

                  <div className="flex items-center gap-2">
                    <span className="text-emerald-600">✓</span>

                    <h4 className="text-sm font-bold text-emerald-800">
                      Corrected paragraph
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={copyCorrectedText}
                    className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-emerald-700 shadow-sm transition hover:bg-emerald-100"
                  >
                    {copied ? "✓ Copied" : "Copy text"}
                  </button>

                </div>

                <div className="p-6">
                  <p className="text-lg leading-10 text-slate-800">
                    {result.corrected_text}
                  </p>
                </div>

              </div>
              )}
              {/* HIGHLIGHTED SPELLING MISTAKES */}

{result.errors.length > 0 && (
  <div className="mt-8">
    <HighlightedText
      text={result.original_text}
      errors={result.errors}
      onSelect={(item) => setSelectedError(item)}
    />
  </div>
)}

              {/* NO ERRORS */}

              {result.errors.length === 0 && (
                <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-6">

                  <p className="font-bold text-emerald-800">
                    ✓ No spelling errors identified
                  </p>

                  <p className="mt-2 text-sm text-emerald-700">
                    The AI did not identify any spelling mistakes
                    in this paragraph.
                  </p>

                </div>
              )}

              {/* CORRECTION CARDS */}

              {result.errors.length > 0 && (
                <div className="mt-9">

                  <div className="mb-5 flex items-center justify-between">

                    <h4 className="text-lg font-extrabold">
                      Suggested corrections
                    </h4>

                    <span className="text-xs font-medium text-slate-400">
                      {result.errors.length} suggestions
                    </span>

                  </div>

                  <div className="space-y-4">

                    {result.errors.map((item, index) => (
                      <div
                        key={`${item.start_index}-${index}`}
                        className="rounded-2xl border border-slate-200 p-5 transition hover:border-indigo-200 hover:shadow-md md:p-6"
                      >

                        <div className="mb-5 flex items-center justify-between">

                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Correction {index + 1}
                          </span>

                          <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                            {(item.confidence * 100).toFixed(0)}% confidence
                          </span>

                        </div>

                        <div className="flex flex-wrap items-center gap-3">

                          <span className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-600 line-through">
                            {item.original_word}
                          </span>

                          <span className="text-xl text-slate-300">
                            →
                          </span>

                          <span className="rounded-xl bg-emerald-50 px-4 py-3 font-bold text-emerald-700">
                            {item.suggested_word}
                          </span>

                        </div>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">

                          <div className="rounded-xl bg-slate-50 p-4">

                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              Manglish
                            </p>

                            <p className="mt-2 text-sm font-semibold text-slate-700">
                              {item.manglish}
                            </p>

                          </div>
                          <button
  type="button"
  onClick={() => applyCorrection(item)}
  className="mt-5 w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
>
  ✓ Apply correction
</button>
<button
  type="button"
  onClick={() => setSelectedError(item)}
  className="mt-3 w-full rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
>
  View suggestion details
</button>

                          <div className="rounded-xl bg-slate-50 p-4">

                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              Explanation
                            </p>

                            <p className="mt-2 text-sm leading-6 text-slate-600">
                              {item.reason}
                            </p>

                          </div>

                        </div>

                      </div>
                    ))}

                  </div>
                </div>
              )}

              <p className="mt-7 border-t border-slate-100 pt-5 text-xs text-slate-400">
                Powered by {result.model}
              </p>
              {selectedError && (
  <div className="mt-6 flex justify-center">
    <WordPopover
      originalWord={selectedError.original_word}
      suggestedWord={selectedError.suggested_word}
      manglish={selectedError.manglish}
      reason={selectedError.reason}
      confidence={selectedError.confidence}
      onApply={() => {
        applyCorrection(selectedError);
        setSelectedError(null);
      }}
      onClose={() => setSelectedError(null)}
    />
  </div>
)}

            </div>
          </div>
        )}
        

        {/* ADDITIONAL WRITING TOOLS */}

        <div id="tools" className="mt-12 space-y-8 scroll-mt-24">

          {/* MANGLISH INPUT */}

          <div>
            <div className="mb-5">
              <h3 className="text-2xl font-extrabold">
                Manglish to Malayalam
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Type Malayalam using English letters.
              </p>
            </div>

            <ManglishBox
  manglish={manglish}
  onManglishChange={setManglish}
  convertedText={convertedText}
  onConvert={handleManglishConvert}
  loading={manglishLoading}
/>
          </div>

          {/* AUDIO PLAYER */}

          <div>
            <div className="mb-5">
              <h3 className="text-2xl font-extrabold">
                Malayalam Audio Assistant
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Listen to the pronunciation of your Malayalam text.
              </p>
            </div>

            <AudioPlayer
  audioUrl={audioUrl}
  loading={audioLoading}
  onGenerate={handleAudioGenerate}
/>
          </div>

          {/* BEFORE AND AFTER */}

          {/* BEFORE AND AFTER */}
{(result?.errors?.length ?? 0) > 0 && (
  <div>
    <DiffView
      originalText={result?.original_text || text}
      correctedText={result?.corrected_text || ""}
    />
  </div>
)}

          {/* FEATURE STATUS MESSAGE */}

          {featureMessage && (
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-700">
              {featureMessage}
            </div>
          )}

        </div>

      </section>

      {/* FEATURES */}

      <section
        id="features"
        className="border-t border-slate-200/70 bg-white px-5 py-24 md:px-10"
      >

        <div className="mx-auto max-w-6xl">

          <div className="mx-auto mb-14 max-w-2xl text-center">

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
              WHY AKASHRAM AI
            </span>

            <h3 className="mt-4 text-3xl font-black tracking-tight md:text-4xl">
              A better way to write Malayalam.
            </h3>

            <p className="mt-4 leading-7 text-slate-500">
              Thoughtful AI assistance to help make Malayalam
              proofreading easier and more understandable.
            </p>

          </div>

          <div className="grid gap-6 md:grid-cols-3">

            {[
              {
                icon: "✦",
                number: "01",
                title: "Intelligent proofreading",
                description:
                  "Analyse Malayalam writing with contextual AI-powered spelling detection.",
              },
              {
                icon: "↗",
                number: "02",
                title: "Meaningful suggestions",
                description:
                  "See original words, suggested corrections and Manglish transliterations.",
              },
              {
                icon: "◎",
                number: "03",
                title: "Understand every correction",
                description:
                  "Get simple explanations and confidence scores for detected errors.",
              },
            ].map((feature) => (

              <div
                key={feature.number}
                className="group rounded-3xl border border-slate-200 bg-[#fafaff] p-8 transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:bg-white hover:shadow-xl hover:shadow-indigo-100/50"
              >

                <div className="flex items-center justify-between">

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-2xl text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                    {feature.icon}
                  </div>

                  <span className="text-sm font-bold text-slate-300">
                    {feature.number}
                  </span>

                </div>

                <h4 className="mt-7 text-lg font-extrabold">
                  {feature.title}
                </h4>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>

              </div>
            ))}

          </div>
        </div>

      </section>

      {/* FOOTER */}

      <footer className="bg-[#17172b] px-5 py-12 text-white md:px-10">

        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">

          <div>
            <div className="flex items-center justify-center gap-3 sm:justify-start">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold">
                അ
              </div>

              <span className="text-lg font-extrabold">
                Akashram AI
              </span>

            </div>

            <p className="mt-3 text-sm text-slate-400">
              Making Malayalam writing easier with AI.
            </p>
          </div>

          <p className="text-xs text-slate-500">
            Malayalam Writing Assistant · AI-powered proofreading
          </p>

        </div>

      </footer>

    </main>
  );
}