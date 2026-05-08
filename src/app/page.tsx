"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { startTransition } from "react";

type PromptVersion = {
  id: string;
  name: string;
  systemPrompt: string;
  userPrompt: string;
  createdAt: string;
};

type RunHistoryEntry = {
  id: string;
  versionName: string;
  model: string;
  output: string;
  createdAt: string;
  latencyMs?: number;
  inputTokens?: number;
  outputTokens?: number;
  estimatedCost?: number;
};

type ModelUsage = {
  inputTokens?: number;
  outputTokens?: number;
  estimatedCost?: number;
  latencyMs?: number;
};

type ModelState = {
  model: string;
  status: "idle" | "streaming" | "done" | "error";
  output: string;
  error?: string;
  usage?: ModelUsage;
};

type StreamEvent =
  | { type: "delta"; text: string }
  | { type: "meta"; usage: ModelUsage }
  | { type: "done" }
  | { type: "error"; error: string };

const STORAGE_KEYS = {
  versions: "prompt-lab:versions",
  history: "prompt-lab:history",
} as const;

const MODEL_OPTIONS = [
  {
    id: "claude-sonnet-4-6",
    label: "Claude Sonnet 4.6",
    speed: "balanced",
  },
  {
    id: "claude-haiku-4-5",
    label: "Claude Haiku 4.5",
    speed: "fast",
  },
] as const;

const DEFAULT_SYSTEM_PROMPT = `You are a precise senior engineer. Explain tradeoffs clearly, keep structure tight, and show your reasoning through concrete recommendations.`;
const DEFAULT_USER_PROMPT = `Review this product idea for risks, implementation steps, and a crisp MVP scope:

Prompt Lab is a side-by-side prompt testing tool for AI engineers.`;

const DEFAULT_MODELS = MODEL_OPTIONS.map((option) => option.id);

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatCurrency(value?: number) {
  if (value === undefined) return "--";
  if (value < 0.01) return `$${value.toFixed(4)}`;
  return `$${value.toFixed(2)}`;
}

function formatLatency(value?: number) {
  if (value === undefined) return "--";
  if (value < 1000) return `${value} ms`;
  return `${(value / 1000).toFixed(2)} s`;
}

function createIdleModelState(model: string): ModelState {
  return {
    model,
    status: "idle",
    output: "",
  };
}

export default function Home() {
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_SYSTEM_PROMPT);
  const [userPrompt, setUserPrompt] = useState(DEFAULT_USER_PROMPT);
  const [versionName, setVersionName] = useState("v1 - basic");
  const [savedVersions, setSavedVersions] = useState<PromptVersion[]>([]);
  const [runHistory, setRunHistory] = useState<RunHistoryEntry[]>([]);
  const [modelSelections, setModelSelections] = useState<string[]>(DEFAULT_MODELS);
  const [modelStates, setModelStates] = useState<ModelState[]>(
    DEFAULT_MODELS.map(createIdleModelState),
  );
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    const storedVersions = window.localStorage.getItem(STORAGE_KEYS.versions);
    const storedHistory = window.localStorage.getItem(STORAGE_KEYS.history);

    if (storedVersions) {
      setSavedVersions(JSON.parse(storedVersions) as PromptVersion[]);
    }

    if (storedHistory) {
      setRunHistory(JSON.parse(storedHistory) as RunHistoryEntry[]);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.versions, JSON.stringify(savedVersions));
  }, [savedVersions]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(runHistory));
  }, [runHistory]);

  const latestVersion = savedVersions[0];
  const historyPreview = runHistory.slice(0, 8);

  const draftStats = useMemo(() => {
    const combined = `${systemPrompt}\n${userPrompt}`;
    return {
      characters: combined.length,
      lines: combined.split("\n").length,
    };
  }, [systemPrompt, userPrompt]);

  function handleSaveVersion(event: FormEvent) {
    event.preventDefault();

    const nextVersion: PromptVersion = {
      id: crypto.randomUUID(),
      name: versionName.trim() || `Version ${savedVersions.length + 1}`,
      systemPrompt,
      userPrompt,
      createdAt: new Date().toISOString(),
    };

    startTransition(() => {
      setSavedVersions((current) => [nextVersion, ...current].slice(0, 20));
    });
  }

  function handleLoadVersion(version: PromptVersion) {
    setSystemPrompt(version.systemPrompt);
    setUserPrompt(version.userPrompt);
    setVersionName(version.name);
  }

  function handleModelChange(index: number, nextModel: string) {
    setModelSelections((current) =>
      current.map((model, currentIndex) => (currentIndex === index ? nextModel : model)),
    );
    setModelStates((current) =>
      current.map((state, currentIndex) =>
        currentIndex === index ? createIdleModelState(nextModel) : state,
      ),
    );
  }

  function clearOutputs() {
    setModelStates(modelSelections.map(createIdleModelState));
  }

  async function runModel(model: string, slotIndex: number) {
    const response = await fetch("/api/run", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        systemPrompt,
        userPrompt,
      }),
    });

    if (!response.ok || !response.body) {
      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      throw new Error(payload?.error || "Unable to start model run.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffered = "";
    let usage: ModelUsage | undefined;
    let output = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffered += decoder.decode(value, { stream: true });
      const lines = buffered.split("\n");
      buffered = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.trim()) continue;

        const event = JSON.parse(line) as StreamEvent;

        if (event.type === "delta") {
          output += event.text;
          setModelStates((current) =>
            current.map((state, currentIndex) =>
              currentIndex === slotIndex
                ? { ...state, output, status: "streaming" }
                : state,
            ),
          );
        }

        if (event.type === "meta") {
          usage = event.usage;
          setModelStates((current) =>
            current.map((state, currentIndex) =>
              currentIndex === slotIndex ? { ...state, usage } : state,
            ),
          );
        }

        if (event.type === "error") {
          throw new Error(event.error);
        }
      }
    }

    setModelStates((current) =>
      current.map((state, currentIndex) =>
        currentIndex === slotIndex
          ? { ...state, output, usage, status: "done" }
          : state,
      ),
    );

    startTransition(() => {
      setRunHistory((current) => [
        {
          id: crypto.randomUUID(),
          versionName: versionName.trim() || latestVersion?.name || "Unsaved draft",
          model,
          output,
          createdAt: new Date().toISOString(),
          latencyMs: usage?.latencyMs,
          inputTokens: usage?.inputTokens,
          outputTokens: usage?.outputTokens,
          estimatedCost: usage?.estimatedCost,
        },
        ...current,
      ].slice(0, 24));
    });
  }

  async function handleRunAll() {
    setIsRunning(true);
    setModelStates(
      modelSelections.map((model) => ({
        model,
        output: "",
        status: "streaming",
      })),
    );

    await Promise.all(
      modelSelections.map(async (model, slotIndex) => {
        try {
          await runModel(model, slotIndex);
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "The model run failed.";

          setModelStates((current) =>
            current.map((state, currentIndex) =>
              currentIndex === slotIndex
                ? {
                    ...state,
                    status: "error",
                    error: message,
                  }
                : state,
            ),
          );
        }
      }),
    );

    setIsRunning(false);
  }

  return (
    <main className="flex min-h-screen flex-col">
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-4 lg:px-6 lg:py-6">
        <header className="panel rounded-3xl px-5 py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">
                Prompt Lab
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-white">
                Side-by-side prompt testing for fast iteration
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-[var(--text-secondary)]">
                Compare the same prompt across multiple models, stream output in
                parallel, and keep named prompt versions close to the work.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
              <div className="rounded-full border border-[var(--border)] bg-black/10 px-3 py-2 font-mono">
                {draftStats.characters} chars
              </div>
              <div className="rounded-full border border-[var(--border)] bg-black/10 px-3 py-2 font-mono">
                {draftStats.lines} lines
              </div>
              <div className="rounded-full border border-[var(--border)] bg-black/10 px-3 py-2 font-mono">
                {savedVersions.length} saved versions
              </div>
            </div>
          </div>
        </header>

        <div className="grid flex-1 gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
          <aside className="flex min-h-[75vh] flex-col gap-6">
            <section className="panel rounded-3xl p-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-white">Prompt Draft</h2>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Keep system and user roles separate on purpose.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block space-y-2">
                  <span className="text-xs font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]">
                    System Prompt
                  </span>
                  <textarea
                    value={systemPrompt}
                    onChange={(event) => setSystemPrompt(event.target.value)}
                    className="scrollbar-subtle min-h-44 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] px-4 py-3 font-mono text-sm leading-6 text-[var(--text-primary)] outline-none transition focus:border-[var(--border-strong)]"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-xs font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]">
                    User Message
                  </span>
                  <textarea
                    value={userPrompt}
                    onChange={(event) => setUserPrompt(event.target.value)}
                    className="scrollbar-subtle min-h-56 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] px-4 py-3 font-mono text-sm leading-6 text-[var(--text-primary)] outline-none transition focus:border-[var(--border-strong)]"
                  />
                </label>
              </div>
            </section>

            <section className="panel rounded-3xl p-4">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-white">Versioning</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Save intentional prompt snapshots and reload them quickly.
                </p>
              </div>

              <form onSubmit={handleSaveVersion} className="space-y-3">
                <input
                  value={versionName}
                  onChange={(event) => setVersionName(event.target.value)}
                  placeholder="v2 - with examples"
                  className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--border-strong)]"
                />
                <button
                  type="submit"
                  className="w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-[var(--accent-strong)]"
                >
                  Save Current Version
                </button>
              </form>

              <div className="mt-4 space-y-2">
                {savedVersions.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[var(--border)] px-4 py-3 text-sm text-[var(--text-secondary)]">
                    No saved versions yet. Save this draft to start comparing
                    prompt iterations.
                  </p>
                ) : (
                  savedVersions.map((version) => (
                    <button
                      key={version.id}
                      type="button"
                      onClick={() => handleLoadVersion(version)}
                      className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] px-4 py-3 text-left transition hover:border-[var(--border-strong)]"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-white">
                          {version.name}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          {formatTimestamp(version.createdAt)}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </section>

            <section className="panel rounded-3xl p-4">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-white">Run History</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Recent model runs are cached locally in the browser.
                </p>
              </div>

              <div className="scrollbar-subtle max-h-[320px] space-y-2 overflow-auto pr-1">
                {historyPreview.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[var(--border)] px-4 py-3 text-sm text-[var(--text-secondary)]">
                    Your past runs will appear here once you start streaming.
                  </p>
                ) : (
                  historyPreview.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] px-4 py-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-white">
                          {entry.versionName}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          {formatTimestamp(entry.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">
                        {entry.model}
                      </p>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--text-secondary)]">
                        {entry.output || "No output captured."}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </aside>

          <section className="flex min-h-[75vh] flex-col gap-6">
            <div className="panel rounded-3xl p-4">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div className="grid gap-3 md:grid-cols-2">
                  {modelSelections.map((selection, index) => (
                    <label key={`${selection}-${index}`} className="space-y-2">
                      <span className="text-xs font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]">
                        Model Slot {index + 1}
                      </span>
                      <select
                        value={selection}
                        onChange={(event) =>
                          handleModelChange(index, event.target.value)
                        }
                        className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--border-strong)]"
                      >
                        {MODEL_OPTIONS.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={clearOutputs}
                    className="rounded-2xl border border-[var(--border)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
                  >
                    Clear Output
                  </button>
                  <button
                    type="button"
                    onClick={handleRunAll}
                    disabled={isRunning}
                    className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:bg-slate-400"
                  >
                    {isRunning ? "Running..." : "Run Both Models"}
                  </button>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--text-secondary)]">
                Add `ANTHROPIC_API_KEY` to your environment to enable live
                streaming through the local API route.
              </div>
            </div>

            <div className="grid flex-1 gap-6 2xl:grid-cols-2">
              {modelStates.map((state, index) => {
                const option = MODEL_OPTIONS.find((item) => item.id === state.model);

                return (
                  <article
                    key={`${state.model}-${index}`}
                    className="panel flex min-h-[560px] flex-col rounded-3xl"
                  >
                    <div className="border-b border-[var(--border)] px-5 py-4">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <p className="text-base font-semibold text-white">
                            {option?.label || state.model}
                          </p>
                          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--text-muted)]">
                            {state.model}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full border border-[var(--border)] px-3 py-1 font-mono text-[11px] text-[var(--text-secondary)]">
                            {state.status}
                          </span>
                          <span className="rounded-full border border-[var(--border)] px-3 py-1 font-mono text-[11px] text-[var(--text-secondary)]">
                            {option?.speed || "custom"}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-2xl border border-[var(--border)] bg-black/10 px-3 py-3">
                          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                            Input Tokens
                          </p>
                          <p className="mt-2 text-lg font-semibold text-white">
                            {state.usage?.inputTokens ?? "--"}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-[var(--border)] bg-black/10 px-3 py-3">
                          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                            Output Tokens
                          </p>
                          <p className="mt-2 text-lg font-semibold text-white">
                            {state.usage?.outputTokens ?? "--"}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-[var(--border)] bg-black/10 px-3 py-3">
                          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                            Latency
                          </p>
                          <p className="mt-2 text-lg font-semibold text-white">
                            {formatLatency(state.usage?.latencyMs)}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-[var(--border)] bg-black/10 px-3 py-3">
                          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                            Est. Cost
                          </p>
                          <p className="mt-2 text-lg font-semibold text-white">
                            {formatCurrency(state.usage?.estimatedCost)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 px-5 py-4">
                      <div className="scrollbar-subtle h-full min-h-[380px] overflow-auto rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] px-4 py-4">
                        {state.error ? (
                          <div className="rounded-2xl border border-[color:var(--danger)]/30 bg-[color:var(--danger)]/8 px-4 py-3 text-sm text-[var(--danger)]">
                            {state.error}
                          </div>
                        ) : state.output ? (
                          <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-7 text-[var(--text-primary)]">
                            {state.output}
                          </pre>
                        ) : (
                          <div className="flex h-full min-h-[300px] items-center justify-center">
                            <p className="max-w-sm text-center text-sm leading-6 text-[var(--text-secondary)]">
                              {state.status === "streaming"
                                ? "Waiting for the first streamed tokens..."
                                : "Run a prompt to start comparing outputs in parallel."}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
