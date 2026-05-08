"use client";

import { FormEvent, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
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
  systemPrompt?: string;
  userPrompt?: string;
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

type DiffLine = {
  index: number;
  leftNumber?: number;
  rightNumber?: number;
  leftText: string;
  rightText: string;
  status: "added" | "removed" | "changed" | "unchanged";
};

type DiffToken = {
  value: string;
  changed: boolean;
};

const STORAGE_KEYS = {
  versions: "prompt-lab:versions",
  history: "prompt-lab:history",
} as const;

const MODEL_OPTIONS = [
  {
    id: "claude-sonnet-4-6",
    label: "Claude Sonnet 4.6",
    provider: "Anthropic",
    speed: "balanced",
  },
  {
    id: "claude-haiku-4-5",
    label: "Claude Haiku 4.5",
    provider: "Anthropic",
    speed: "fast",
  },
  {
    id: "gpt-4o",
    label: "GPT-4o",
    provider: "OpenAI",
    speed: "balanced",
  },
  {
    id: "gpt-4.1-mini",
    label: "GPT-4.1 mini",
    provider: "OpenAI",
    speed: "fast",
  },
] as const;

const DEFAULT_SYSTEM_PROMPT = `You are a precise senior engineer. Explain tradeoffs clearly, keep structure tight, and show your reasoning through concrete recommendations.`;
const DEFAULT_USER_PROMPT = `Review this product idea for risks, implementation steps, and a crisp MVP scope:

Prompt Lab is a side-by-side prompt testing tool for AI engineers.`;

const DEFAULT_MODELS = ["claude-sonnet-4-6", "gpt-4o"];

function findVersionById(versions: PromptVersion[], versionId?: string | null) {
  if (!versionId) return undefined;
  return versions.find((version) => version.id === versionId);
}

function computeDiffStats(left?: PromptVersion, right?: PromptVersion) {
  if (!left || !right) {
    return {
      changedLines: 0,
      leftLines: 0,
      rightLines: 0,
    };
  }

  const leftCombined = `${left.systemPrompt}\n${left.userPrompt}`;
  const rightCombined = `${right.systemPrompt}\n${right.userPrompt}`;
  const leftLines = leftCombined.split("\n");
  const rightLines = rightCombined.split("\n");
  const maxLines = Math.max(leftLines.length, rightLines.length);
  let changedLines = 0;

  for (let index = 0; index < maxLines; index += 1) {
    if ((leftLines[index] ?? "") !== (rightLines[index] ?? "")) {
      changedLines += 1;
    }
  }

  return {
    changedLines,
    leftLines: leftLines.length,
    rightLines: rightLines.length,
  };
}

function buildPromptLines(version: PromptVersion) {
  return [
    "[System Prompt]",
    ...version.systemPrompt.split("\n"),
    "",
    "[User Message]",
    ...version.userPrompt.split("\n"),
  ];
}

function buildDiffLines(left?: PromptVersion, right?: PromptVersion): DiffLine[] {
  if (!left || !right) return [];

  const leftLines = buildPromptLines(left);
  const rightLines = buildPromptLines(right);
  const maxLines = Math.max(leftLines.length, rightLines.length);

  return Array.from({ length: maxLines }, (_, index) => {
    const leftText = leftLines[index] ?? "";
    const rightText = rightLines[index] ?? "";
    const hasLeft = index < leftLines.length;
    const hasRight = index < rightLines.length;

    let status: DiffLine["status"] = "unchanged";

    if (!hasLeft && hasRight) {
      status = "added";
    } else if (hasLeft && !hasRight) {
      status = "removed";
    } else if (leftText !== rightText) {
      status = "changed";
    }

    return {
      index,
      leftNumber: hasLeft ? index + 1 : undefined,
      rightNumber: hasRight ? index + 1 : undefined,
      leftText,
      rightText,
      status,
    };
  });
}

function getDiffLineClass(status: DiffLine["status"], side: "left" | "right") {
  if (status === "added") {
    return side === "right"
      ? "diff-line-added border-[var(--success)]/25"
      : "diff-line-unchanged border-transparent";
  }

  if (status === "removed") {
    return side === "left"
      ? "diff-line-removed border-[var(--danger)]/25"
      : "diff-line-unchanged border-transparent";
  }

  if (status === "changed") {
    return side === "left"
      ? "diff-line-removed border-[var(--danger)]/25"
      : "diff-line-added border-[var(--success)]/25";
  }

  return "diff-line-unchanged border-transparent";
}

function getDiffMarker(status: DiffLine["status"], side: "left" | "right") {
  if (status === "added" && side === "right") return "+";
  if (status === "removed" && side === "left") return "-";
  if (status === "changed") return side === "left" ? "-" : "+";
  return " ";
}

function splitDiffTokens(value: string) {
  return value.split(/(\s+)/).filter((token) => token.length > 0);
}

function buildTokenDiff(leftText: string, rightText: string) {
  const leftTokens = splitDiffTokens(leftText);
  const rightTokens = splitDiffTokens(rightText);
  const rows = Array.from({ length: leftTokens.length + 1 }, () =>
    Array.from<number>({ length: rightTokens.length + 1 }).fill(0),
  );

  for (let leftIndex = leftTokens.length - 1; leftIndex >= 0; leftIndex -= 1) {
    for (let rightIndex = rightTokens.length - 1; rightIndex >= 0; rightIndex -= 1) {
      if (leftTokens[leftIndex] === rightTokens[rightIndex]) {
        rows[leftIndex][rightIndex] = rows[leftIndex + 1][rightIndex + 1] + 1;
      } else {
        rows[leftIndex][rightIndex] = Math.max(
          rows[leftIndex + 1][rightIndex],
          rows[leftIndex][rightIndex + 1],
        );
      }
    }
  }

  const leftDiff: DiffToken[] = [];
  const rightDiff: DiffToken[] = [];
  let leftIndex = 0;
  let rightIndex = 0;

  while (leftIndex < leftTokens.length && rightIndex < rightTokens.length) {
    if (leftTokens[leftIndex] === rightTokens[rightIndex]) {
      leftDiff.push({ value: leftTokens[leftIndex], changed: false });
      rightDiff.push({ value: rightTokens[rightIndex], changed: false });
      leftIndex += 1;
      rightIndex += 1;
      continue;
    }

    if (rows[leftIndex + 1][rightIndex] >= rows[leftIndex][rightIndex + 1]) {
      leftDiff.push({ value: leftTokens[leftIndex], changed: true });
      leftIndex += 1;
      continue;
    }

    rightDiff.push({ value: rightTokens[rightIndex], changed: true });
    rightIndex += 1;
  }

  while (leftIndex < leftTokens.length) {
    leftDiff.push({ value: leftTokens[leftIndex], changed: true });
    leftIndex += 1;
  }

  while (rightIndex < rightTokens.length) {
    rightDiff.push({ value: rightTokens[rightIndex], changed: true });
    rightIndex += 1;
  }

  return {
    left: leftDiff,
    right: rightDiff,
  };
}

function renderDiffText(
  line: DiffLine,
  side: "left" | "right",
) {
  if (line.status !== "changed") {
    return line.leftText || line.rightText || " ";
  }

  const tokenDiff = buildTokenDiff(line.leftText, line.rightText);
  const tokens = side === "left" ? tokenDiff.left : tokenDiff.right;
  const tokenClass = side === "left" ? "diff-token-removed" : "diff-token-added";

  return tokens.map((token, index) => (
    <span
      key={`${side}-${line.index}-${index}`}
      className={token.changed ? tokenClass : undefined}
    >
      {token.value}
    </span>
  ));
}

function readStoredItems<T>(key: string): T[] {
  if (typeof window === "undefined") return [];

  const rawValue = window.localStorage.getItem(key);
  if (!rawValue) return [];

  try {
    return JSON.parse(rawValue) as T[];
  } catch {
    return [];
  }
}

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
  const [savedVersions, setSavedVersions] = useState<PromptVersion[]>(() =>
    readStoredItems<PromptVersion>(STORAGE_KEYS.versions),
  );
  const [runHistory, setRunHistory] = useState<RunHistoryEntry[]>(() =>
    readStoredItems<RunHistoryEntry>(STORAGE_KEYS.history),
  );
  const [modelSelections, setModelSelections] = useState<string[]>(DEFAULT_MODELS);
  const [modelStates, setModelStates] = useState<ModelState[]>(
    DEFAULT_MODELS.map(createIdleModelState),
  );
  const [renamingVersionId, setRenamingVersionId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [compareLeftId, setCompareLeftId] = useState<string | null>(null);
  const [compareRightId, setCompareRightId] = useState<string | null>(null);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const abortControllersRef = useRef<(AbortController | null)[]>([]);
  const latestOutputsRef = useRef<string[]>(DEFAULT_MODELS.map(() => ""));
  const latestUsageRef = useRef<(ModelUsage | undefined)[]>(DEFAULT_MODELS.map(() => undefined));

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.versions, JSON.stringify(savedVersions));
  }, [savedVersions]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(runHistory));
  }, [runHistory]);

  const latestVersion = savedVersions[0];
  const historyPreview = runHistory.slice(0, 8);
  const deferredCompareLeftId = useDeferredValue(compareLeftId);
  const deferredCompareRightId = useDeferredValue(compareRightId);
  const leftCompareVersion = findVersionById(savedVersions, deferredCompareLeftId);
  const rightCompareVersion = findVersionById(savedVersions, deferredCompareRightId);
  const selectedHistoryEntry =
    runHistory.find((entry) => entry.id === selectedHistoryId) ?? runHistory[0];
  const diffStats = useMemo(
    () => computeDiffStats(leftCompareVersion, rightCompareVersion),
    [leftCompareVersion, rightCompareVersion],
  );
  const diffLines = useMemo(
    () => buildDiffLines(leftCompareVersion, rightCompareVersion),
    [leftCompareVersion, rightCompareVersion],
  );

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

  function handleDeleteVersion(versionId: string) {
    setSavedVersions((current) => current.filter((version) => version.id !== versionId));

    if (compareLeftId === versionId) {
      setCompareLeftId(null);
    }

    if (compareRightId === versionId) {
      setCompareRightId(null);
    }

    if (renamingVersionId === versionId) {
      setRenamingVersionId(null);
      setRenameDraft("");
    }
  }

  function beginRenameVersion(version: PromptVersion) {
    setRenamingVersionId(version.id);
    setRenameDraft(version.name);
  }

  function handleRenameVersion(versionId: string) {
    const nextName = renameDraft.trim();
    if (!nextName) return;

    setSavedVersions((current) =>
      current.map((version) =>
        version.id === versionId ? { ...version, name: nextName } : version,
      ),
    );
    setRenamingVersionId(null);
    setRenameDraft("");
  }

  function selectCompareSlot(slot: "left" | "right", versionId: string) {
    if (slot === "left") {
      setCompareLeftId(versionId);
      return;
    }

    setCompareRightId(versionId);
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

  function cancelRuns() {
    abortControllersRef.current.forEach((controller) => controller?.abort());
    abortControllersRef.current = [];
    setIsRunning(false);
    setModelStates((current) =>
      current.map((state) =>
        state.status === "streaming"
          ? {
              ...state,
              status: "idle",
              error: "Run canceled.",
            }
          : state,
      ),
    );
  }

  async function runModel(model: string, slotIndex: number) {
    const controller = new AbortController();
    abortControllersRef.current[slotIndex] = controller;
    latestOutputsRef.current[slotIndex] = "";
    latestUsageRef.current[slotIndex] = undefined;

    const response = await fetch("/api/run", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      signal: controller.signal,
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
          const nextOutput = latestOutputsRef.current[slotIndex] + event.text;
          latestOutputsRef.current[slotIndex] = nextOutput;
          setModelStates((current) =>
            current.map((state, currentIndex) =>
              currentIndex === slotIndex
                ? { ...state, output: nextOutput, status: "streaming" }
                : state,
            ),
          );
        }

        if (event.type === "meta") {
          latestUsageRef.current[slotIndex] = event.usage;
          setModelStates((current) =>
            current.map((state, currentIndex) =>
              currentIndex === slotIndex ? { ...state, usage: event.usage } : state,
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
          ? {
              ...state,
              output: latestOutputsRef.current[slotIndex],
              usage: latestUsageRef.current[slotIndex],
              status: "done",
            }
          : state,
      ),
    );

    startTransition(() => {
      setRunHistory((current) => [
        {
          id: crypto.randomUUID(),
          versionName: versionName.trim() || latestVersion?.name || "Unsaved draft",
          model,
          output: latestOutputsRef.current[slotIndex],
          systemPrompt,
          userPrompt,
          createdAt: new Date().toISOString(),
          latencyMs: latestUsageRef.current[slotIndex]?.latencyMs,
          inputTokens: latestUsageRef.current[slotIndex]?.inputTokens,
          outputTokens: latestUsageRef.current[slotIndex]?.outputTokens,
          estimatedCost: latestUsageRef.current[slotIndex]?.estimatedCost,
        },
        ...current,
      ].slice(0, 24));
    });

    abortControllersRef.current[slotIndex] = null;
  }

  async function handleRunSingle(slotIndex: number) {
    const model = modelSelections[slotIndex];

    setIsRunning(true);
    setModelStates((current) =>
      current.map((state, currentIndex) =>
        currentIndex === slotIndex
          ? {
              model,
              output: "",
              status: "streaming",
            }
          : state,
      ),
    );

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
    } finally {
      setIsRunning(abortControllersRef.current.some(Boolean));
    }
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
        } finally {
          abortControllersRef.current[slotIndex] = null;
        }
      }),
    );

    abortControllersRef.current = [];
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
                  Save intentional prompt snapshots, reload them quickly, and compare
                  prompt revisions line by line.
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
                    <div
                      key={version.id}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] px-4 py-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          {renamingVersionId === version.id ? (
                            <div className="flex gap-2">
                              <input
                                value={renameDraft}
                                onChange={(event) => setRenameDraft(event.target.value)}
                                className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-0)] px-3 py-2 text-sm text-white outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleRenameVersion(version.id)}
                                className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-950"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleLoadVersion(version)}
                              className="text-left text-sm font-medium text-white transition hover:text-[var(--accent-strong)]"
                            >
                              {version.name}
                            </button>
                          )}
                          <span className="mt-1 block font-mono text-[11px] text-[var(--text-muted)]">
                            {formatTimestamp(version.createdAt)}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => selectCompareSlot("left", version.id)}
                            className={`rounded-xl px-2 py-1 font-mono text-[11px] ${
                              compareLeftId === version.id
                                ? "bg-[var(--accent)] text-slate-950"
                                : "border border-[var(--border)] text-[var(--text-secondary)]"
                            }`}
                          >
                            A
                          </button>
                          <button
                            type="button"
                            onClick={() => selectCompareSlot("right", version.id)}
                            className={`rounded-xl px-2 py-1 font-mono text-[11px] ${
                              compareRightId === version.id
                                ? "bg-[var(--accent)] text-slate-950"
                                : "border border-[var(--border)] text-[var(--text-secondary)]"
                            }`}
                          >
                            B
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {renamingVersionId !== version.id ? (
                          <button
                            type="button"
                            onClick={() => beginRenameVersion(version)}
                            className="rounded-xl border border-[var(--border)] px-3 py-2 text-xs text-[var(--text-secondary)]"
                          >
                            Rename
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingVersionId(null);
                              setRenameDraft("");
                            }}
                            className="rounded-xl border border-[var(--border)] px-3 py-2 text-xs text-[var(--text-secondary)]"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteVersion(version.id)}
                          className="rounded-xl border border-[var(--border)] px-3 py-2 text-xs text-[var(--danger)]"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="panel rounded-3xl p-4">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-white">Version Diff</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Pick two saved versions with the `A` and `B` buttons to inspect
                  prompt changes.
                </p>
              </div>

              {leftCompareVersion && rightCompareVersion ? (
                <div className="space-y-4">
                  <div className="grid gap-2 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[var(--border)] bg-black/10 px-3 py-3">
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                        Changed Lines
                      </p>
                      <p className="mt-2 text-lg font-semibold text-white">
                        {diffStats.changedLines}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[var(--border)] bg-black/10 px-3 py-3">
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                        Version A
                      </p>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {leftCompareVersion.name}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[var(--border)] bg-black/10 px-3 py-3">
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                        Version B
                      </p>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {rightCompareVersion.name}
                      </p>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-1)]">
                    <div className="grid grid-cols-2 border-b border-[var(--border)]">
                      <div className="px-4 py-3">
                        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">
                          A | {leftCompareVersion.name}
                        </p>
                      </div>
                      <div className="border-l border-[var(--border)] px-4 py-3">
                        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">
                          B | {rightCompareVersion.name}
                        </p>
                      </div>
                    </div>

                    <div className="scrollbar-subtle max-h-[520px] overflow-auto">
                      {diffLines.map((line) => (
                        <div
                          key={line.index}
                          className="grid grid-cols-2 border-b border-[var(--border)] last:border-b-0"
                        >
                          <div
                            className={`grid grid-cols-[24px_32px_minmax(0,1fr)] gap-3 border-r border-l-2 px-3 py-2 font-mono text-xs leading-6 ${getDiffLineClass(line.status, "left")}`}
                          >
                            <span className="text-[var(--text-muted)]">
                              {getDiffMarker(line.status, "left")}
                            </span>
                            <span className="text-[var(--text-muted)]">
                              {line.leftNumber ?? ""}
                            </span>
                            <span className="whitespace-pre-wrap break-words text-[var(--text-primary)]">
                              {renderDiffText(line, "left")}
                            </span>
                          </div>
                          <div
                            className={`grid grid-cols-[24px_32px_minmax(0,1fr)] gap-3 border-l-2 px-3 py-2 font-mono text-xs leading-6 ${getDiffLineClass(line.status, "right")}`}
                          >
                            <span className="text-[var(--text-muted)]">
                              {getDiffMarker(line.status, "right")}
                            </span>
                            <span className="text-[var(--text-muted)]">
                              {line.rightNumber ?? ""}
                            </span>
                            <span className="whitespace-pre-wrap break-words text-[var(--text-primary)]">
                              {renderDiffText(line, "right")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-2 border-t border-[var(--border)] bg-black/10 px-4 py-3 md:grid-cols-3">
                      <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                        <span className="h-3 w-3 rounded-sm bg-[color:var(--danger)]/25" />
                        Removed or changed in A
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                        <span className="h-3 w-3 rounded-sm bg-[color:var(--success)]/25" />
                        Added or changed in B
                      </div>
                      <div className="text-xs text-[var(--text-muted)] md:text-right">
                        Visual diff is line based
                      </div>
                    </div>
                  </div>

                  <div className="hidden grid gap-4 xl:grid-cols-2">
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-3">
                      <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">
                        A · {leftCompareVersion.name}
                      </p>
                      <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-6 text-[var(--text-primary)]">
                        {`${leftCompareVersion.systemPrompt}\n\n---\n\n${leftCompareVersion.userPrompt}`}
                      </pre>
                    </div>
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-3">
                      <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">
                        B · {rightCompareVersion.name}
                      </p>
                      <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-6 text-[var(--text-primary)]">
                        {`${rightCompareVersion.systemPrompt}\n\n---\n\n${rightCompareVersion.userPrompt}`}
                      </pre>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-[var(--border)] px-4 py-3 text-sm text-[var(--text-secondary)]">
                  Choose two versions to compare. Version A has {diffStats.leftLines} lines
                  and version B has {diffStats.rightLines} lines.
                </p>
              )}
            </section>

            <section className="panel rounded-3xl p-4">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-white">Run History</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Recent model runs are cached locally in the browser, with a detail
                  viewer for full prompts and outputs.
                </p>
              </div>

              <div className="scrollbar-subtle max-h-[320px] space-y-2 overflow-auto pr-1">
                {historyPreview.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[var(--border)] px-4 py-3 text-sm text-[var(--text-secondary)]">
                    Your past runs will appear here once you start streaming.
                  </p>
                ) : (
                  historyPreview.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => setSelectedHistoryId(entry.id)}
                      className={`w-full rounded-2xl border bg-[var(--surface-1)] px-4 py-3 text-left ${
                        selectedHistoryEntry?.id === entry.id
                          ? "border-[var(--accent)]"
                          : "border-[var(--border)]"
                      }`}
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
                    </button>
                  ))
                )}
              </div>

              {selectedHistoryEntry ? (
                <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {selectedHistoryEntry.versionName}
                      </p>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]">
                        {selectedHistoryEntry.model}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {formatTimestamp(selectedHistoryEntry.createdAt)}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-2 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[var(--border)] bg-black/10 px-3 py-3">
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                        Input
                      </p>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {selectedHistoryEntry.inputTokens ?? "--"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[var(--border)] bg-black/10 px-3 py-3">
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                        Output
                      </p>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {selectedHistoryEntry.outputTokens ?? "--"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[var(--border)] bg-black/10 px-3 py-3">
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                        Cost
                      </p>
                      <p className="mt-2 text-sm font-semibold text-white">
                        {formatCurrency(selectedHistoryEntry.estimatedCost)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
                        System Prompt
                      </p>
                      <pre className="whitespace-pre-wrap break-words rounded-2xl border border-[var(--border)] bg-[var(--surface-0)] px-3 py-3 font-mono text-xs leading-6 text-[var(--text-primary)]">
                        {selectedHistoryEntry.systemPrompt || "Not captured in older runs."}
                      </pre>
                    </div>
                    <div>
                      <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
                        User Prompt
                      </p>
                      <pre className="whitespace-pre-wrap break-words rounded-2xl border border-[var(--border)] bg-[var(--surface-0)] px-3 py-3 font-mono text-xs leading-6 text-[var(--text-primary)]">
                        {selectedHistoryEntry.userPrompt || "Not captured in older runs."}
                      </pre>
                    </div>
                    <div>
                      <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
                        Output
                      </p>
                      <pre className="whitespace-pre-wrap break-words rounded-2xl border border-[var(--border)] bg-[var(--surface-0)] px-3 py-3 font-mono text-xs leading-6 text-[var(--text-primary)]">
                        {selectedHistoryEntry.output}
                      </pre>
                    </div>
                  </div>
                </div>
              ) : null}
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
                    onClick={cancelRuns}
                    disabled={!isRunning}
                    className="rounded-2xl border border-[var(--border)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Cancel Runs
                  </button>
                  <button
                    type="button"
                    onClick={handleRunAll}
                    className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:bg-slate-400"
                  >
                    {isRunning ? "Running..." : "Run All Selected"}
                  </button>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--text-secondary)]">
                Add `ANTHROPIC_API_KEY` and `OPENAI_API_KEY` to your
                environment to enable live model streaming as you expand beyond
                Anthropic.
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
                          <button
                            type="button"
                            onClick={() => handleRunSingle(index)}
                            className="rounded-full border border-[var(--border)] px-3 py-1 font-mono text-[11px] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)]"
                          >
                            Run This
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRunSingle(index)}
                            className="rounded-full border border-[var(--border)] px-3 py-1 font-mono text-[11px] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)]"
                          >
                            Retry
                          </button>
                          <span className="rounded-full border border-[var(--border)] px-3 py-1 font-mono text-[11px] text-[var(--accent)]">
                            {option?.provider || "Provider"}
                          </span>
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
