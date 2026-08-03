"use client";

import {
  ArrowLeftRight,
  Check,
  Copy,
  Eraser,
  History,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import Image from "next/image";
import { cloneElement, useEffect, useMemo, useState } from "react";
import type { ReactElement, ReactNode } from "react";

const modes = [
  { id: "standard", label: "Standard" },
  { id: "fluency", label: "Fluency" },
  { id: "formal", label: "Formal" },
  { id: "creative", label: "Creative" },
  { id: "shorten", label: "Shorten" },
  { id: "expand", label: "Expand" },
] as const;

const tones = ["Neutral", "Confident", "Friendly", "Academic", "Professional", "Simple"];
const historyKey = "rewrite-studio-history";

type Mode = (typeof modes)[number]["id"];

type HistoryItem = {
  id: string;
  input: string;
  output: string;
  mode: Mode;
  tone: string;
  strength: number;
  createdAt: string;
};

type TokenUsage = {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
};

type ApiResponse = {
  output?: string;
  model?: string;
  usage?: TokenUsage;
  error?: string;
};

const sampleText =
  "Clear writing helps readers understand ideas faster. A strong paraphrasing tool should preserve meaning while improving tone, structure, and flow.";

function countWords(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function readHistory() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(historyKey);
    return raw ? (JSON.parse(raw) as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function ParaphraserApp() {
  const [input, setInput] = useState(sampleText);
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<Mode>("standard");
  const [tone, setTone] = useState("Neutral");
  const [strength, setStrength] = useState(3);
  const [history, setHistory] = useState<HistoryItem[]>(() => readHistory());
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [model, setModel] = useState("");
  const [usage, setUsage] = useState<TokenUsage | null>(null);

  const inputStats = useMemo(() => ({ words: countWords(input), chars: input.length }), [input]);
  const outputStats = useMemo(() => ({ words: countWords(output), chars: output.length }), [output]);
  const canSubmit = input.trim().length > 0 && status !== "loading";

  useEffect(() => {
    window.localStorage.setItem(historyKey, JSON.stringify(history));
  }, [history]);

  async function paraphrase() {
    if (!input.trim()) {
      setStatus("error");
      setError("Enter text to paraphrase.");
      return;
    }

    setStatus("loading");
    setError("");
    setCopied(false);
    setUsage(null);

    try {
      const response = await fetch("/api/paraphrase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input, mode, tone, strength }),
      });
      const data = (await response.json()) as ApiResponse;

      if (!response.ok || !data.output) {
        throw new Error(data.error || "Unable to paraphrase this text.");
      }

      setOutput(data.output);
      setModel(data.model || "");
      setUsage(data.usage ?? null);
      setStatus("success");

      const item: HistoryItem = {
        id: crypto.randomUUID(),
        input,
        output: data.output,
        mode,
        tone,
        strength,
        createdAt: new Date().toISOString(),
      };

      setHistory((items) => [item, ...items.filter((existing) => existing.output !== data.output)].slice(0, 8));
    } catch (caught) {
      setStatus("error");
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    }
  }

  async function copyOutput() {
    if (!output) {
      return;
    }

    await navigator.clipboard.writeText(output);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  function restoreItem(item: HistoryItem) {
    setInput(item.input);
    setOutput(item.output);
    setMode(item.mode);
    setTone(item.tone);
    setStrength(item.strength);
    setStatus("success");
    setError("");
    setUsage(null);
  }

  return (
    <main className="min-h-screen px-4 py-6 text-[#352F44] sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="rounded-lg border border-[#B9B4C7]/70 bg-[#FAF0E6]/82 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="w-full max-w-24 shrink-0 sm:max-w-26">
                <Image
                  src="/sa-a-ku-logo-full.png"
                  alt="Sa A-ku"
                  width={606}
                  height={703}
                  priority
                  className="h-auto w-full"
                />
              </div>
              <div className="min-w-0">
                <div className="mb-3 inline-flex items-center gap-2 rounded-md border border-[#B9B4C7] bg-[#B9B4C7]/28 px-3 py-1.5 text-sm font-semibold text-[#352F44]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  AI paraphrasing workspace
                </div>
                <p className="max-w-2xl text-sm leading-6 text-[#5C5470] sm:text-base">
                  Rewrite text with controlled tone, mode, and strength while keeping your original meaning intact.
                </p>
              </div>
            </div>
            <div className="grid gap-2 rounded-lg border border-[#B9B4C7]/80 bg-[#352F44] p-4 text-white shadow-[0_18px_50px_rgba(15,23,42,0.22)] sm:min-w-64 lg:max-w-xs">
              <span className="text-xs font-medium uppercase tracking-normal text-[#B9B4C7]">Provider status</span>
              <span className="truncate text-sm font-semibold">{model ? model : "OpenRouter-ready"}</span>
            </div>
          </div>
        </header>

        <section className="grid gap-4 rounded-lg border border-[#B9B4C7]/70 bg-[#FAF0E6]/82 p-3 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-4 lg:grid-cols-[1fr_auto]">
          <div className="flex flex-wrap gap-2" aria-label="Rewrite modes">
            {modes.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`h-10 rounded-md border px-3 text-sm font-medium transition ${
                  mode === item.id
                    ? "border-[#352F44] bg-[#352F44] text-white shadow-[0_10px_24px_rgba(53,47,68,0.22)]"
                    : "border-[#B9B4C7]/80 bg-[#FAF0E6]/82 text-[#5C5470] hover:border-[#5C5470] hover:bg-[#B9B4C7]/28 hover:text-[#352F44]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(10rem,12rem)_minmax(12rem,16rem)]">
            <label className="grid gap-1 text-xs font-medium uppercase tracking-normal text-[#5C5470]">
              Tone
              <select
                value={tone}
                onChange={(event) => setTone(event.target.value)}
                className="h-10 rounded-md border border-[#B9B4C7]/80 bg-[#FAF0E6] px-3 text-sm font-medium normal-case text-[#352F44] shadow-sm outline-none transition focus:border-[#5C5470] focus:ring-4 focus:ring-[#B9B4C7]/40"
              >
                {tones.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="grid gap-1 text-xs font-medium uppercase tracking-normal text-[#5C5470]">
              Strength: {strength}
              <input
                type="range"
                min="1"
                max="5"
                value={strength}
                onChange={(event) => setStrength(Number(event.target.value))}
                className="h-10 accent-[#5C5470]"
              />
            </label>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <EditorPanel
            title="Original"
            value={input}
            placeholder="Paste or type text to rewrite..."
            stats={inputStats}
            onChange={setInput}
            actions={
              <>
                <IconButton label="Use sample text" onClick={() => setInput(sampleText)} icon={<RotateCcw />} />
                <IconButton label="Clear input" onClick={() => setInput("")} icon={<Eraser />} />
              </>
            }
          />

          <EditorPanel
            title="Rewrite"
            value={output}
            placeholder="Your rewritten text will appear here."
            stats={outputStats}
            onChange={setOutput}
            readOnly={status === "loading"}
            actions={
              <>
                <IconButton label="Copy rewrite" onClick={copyOutput} disabled={!output} icon={copied ? <Check /> : <Copy />} />
                <IconButton
                  label="Swap input and rewrite"
                  onClick={() => {
                    setInput(output);
                    setOutput(input);
                  }}
                  disabled={!output}
                  icon={<ArrowLeftRight />}
                />
              </>
            }
          />
        </section>

        <div className="flex flex-col gap-3 rounded-lg border border-[#B9B4C7]/70 bg-[#FAF0E6]/88 p-3 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-h-6 flex-col gap-2 text-sm">
            {status === "error" ? <p className="font-medium text-red-700">{error}</p> : null}
            {status === "success" ? <p className="font-medium text-[#352F44]">Rewrite complete. Saved to local history.</p> : null}
            {status === "idle" ? <p className="text-[#5C5470]">Your text stays in this browser unless you send it for rewriting.</p> : null}
            {status === "loading" ? <p className="text-[#5C5470]">Rewriting with OpenRouter...</p> : null}
            {status === "success" && usage ? <TokenUsageBadge usage={usage} /> : null}
          </div>

          <button
            type="button"
            onClick={paraphrase}
            disabled={!canSubmit}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#352F44] via-[#5C5470] to-[#352F44] px-5 text-sm font-semibold text-white shadow-[0_16px_36px_rgba(53,47,68,0.24)] transition hover:brightness-110 disabled:from-[#B9B4C7] disabled:via-[#B9B4C7] disabled:to-[#B9B4C7] sm:min-w-40"
          >
            {status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
            Paraphrase
          </button>
        </div>

        <aside className="rounded-lg border border-[#B9B4C7]/70 bg-[#FAF0E6]/82 p-4 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#5C5470]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#352F44]">Local history</h2>
            </div>
            <button
              type="button"
              onClick={() => setHistory([])}
              disabled={history.length === 0}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-[#B9B4C7]/80 bg-[#FAF0E6] px-3 text-xs font-medium text-[#5C5470] shadow-sm transition hover:bg-[#B9B4C7]/20 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>

          {history.length ? (
            <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => restoreItem(item)}
                  className="min-h-32 rounded-md border border-[#B9B4C7]/80 bg-[#FAF0E6] p-3 text-left shadow-sm transition hover:border-[#5C5470] hover:bg-[#B9B4C7]/28"
                >
                  <div className="mb-2 flex items-center justify-between gap-2 text-xs text-[#5C5470]">
                    <span>{modes.find((entry) => entry.id === item.mode)?.label}</span>
                    <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="line-clamp-4 text-sm leading-6 text-[#5C5470]">{item.output}</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex min-h-28 items-center justify-center rounded-md border border-dashed border-[#B9B4C7]/80 bg-[#FAF0E6]/70 text-sm text-[#5C5470]">
              Completed rewrites will appear here.
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

function EditorPanel({
  title,
  value,
  placeholder,
  stats,
  actions,
  onChange,
  readOnly = false,
}: {
  title: string;
  value: string;
  placeholder: string;
  stats: { words: number; chars: number };
  actions: ReactNode;
  onChange: (value: string) => void;
  readOnly?: boolean;
}) {
  return (
    <div className="flex min-h-[28rem] flex-col rounded-lg border border-[#B9B4C7]/70 bg-[#FAF0E6]/88 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
      <div className="flex h-14 items-center justify-between gap-3 border-b border-[#B9B4C7]/70 px-4">
        <h2 className="text-sm font-semibold text-[#352F44]">{title}</h2>
        <div className="flex items-center gap-1">{actions}</div>
      </div>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        className="min-h-0 flex-1 resize-none border-0 bg-transparent p-4 text-base leading-7 text-[#352F44] outline-none placeholder:text-[#B9B4C7]"
      />
      <div className="flex h-11 items-center justify-between border-t border-[#B9B4C7]/70 px-4 text-xs font-medium text-[#5C5470]">
        <span>{stats.words} words</span>
        <span>{stats.chars} characters</span>
      </div>
    </div>
  );
}

function IconButton({
  label,
  icon,
  disabled = false,
  onClick,
}: {
  label: string;
  icon: ReactElement<{ className?: string; "aria-hidden"?: string }>;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#B9B4C7]/80 bg-[#FAF0E6] text-[#5C5470] shadow-sm transition hover:border-[#5C5470] hover:bg-[#B9B4C7]/28 hover:text-[#352F44] disabled:opacity-40"
    >
      {cloneElement(icon, { className: "h-4 w-4", "aria-hidden": "true" })}
    </button>
  );
}

function formatTokenCount(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "—";
  }

  return value.toLocaleString();
}

function TokenUsageBadge({ usage }: { usage: TokenUsage }) {
  const total = formatTokenCount(usage.totalTokens);
  const prompt = formatTokenCount(usage.promptTokens);
  const completion = formatTokenCount(usage.completionTokens);

  return (
    <div
      className="inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1.5 rounded-md border border-[#5FA8A3]/55 bg-[#E7F6F4] px-3 py-2 text-[#1F5C58] shadow-[0_8px_20px_rgba(31,92,88,0.08)]"
      aria-label={`Token usage for this rewrite: ${total} total, ${prompt} prompt, ${completion} completion`}
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide">
        <Zap className="h-3.5 w-3.5 text-[#2F8A84]" aria-hidden="true" />
        Token usage
      </span>
      <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium">
        <span className="rounded bg-[#2F8A84]/12 px-1.5 py-0.5 font-semibold text-[#17665F]">
          {total} total
        </span>
        <span className="text-[#3A7D78]">
          {prompt} prompt · {completion} completion
        </span>
      </span>
    </div>
  );
}
