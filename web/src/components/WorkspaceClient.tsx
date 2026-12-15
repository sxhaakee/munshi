"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ApiError,
  askThreadStream,
  clearStoredToken,
  createThread,
  deleteDataset,
  getMe,
  getStoredToken,
  getThreadMessages,
  getThreadTraces,
  listDatasets,
  listThreads,
  loadDemoDatasets,
  uploadDataset,
  extractTableFromPhoto,
  type TableExtraction,
} from "@/lib/api";
import { formatNumber, formatPlanName } from "@/lib/plans";
import type {
  AgentResult,
  DatasetResponse,
  MeResponse,
  MessageResponse,
  ThreadResponse,
  TraceStep,
} from "@/lib/types";
import { PhotoTableReview } from "./PhotoTableReview";
import { VoiceButton } from "./VoiceButton";
import { BrandLogo } from "./BrandLogo";
import { ChatMessage, type ChatTurn } from "./ChatMessage";
import { UpgradeModal } from "./UpgradeModal";

const EXAMPLE_QUESTIONS = [
  "Which city had the highest total sales?",
  "Show monthly revenue trend",
  "What are the top 5 products by revenue?",
];

function messageToTurn(msg: MessageResponse, steps: TraceStep[] = []): ChatTurn {
  return {
    id: msg.id,
    question: msg.question,
    answer: msg.answer,
    sql: msg.sql,
    chart: msg.chart,
    result: null,
    steps,
    error: msg.error,
  };
}

export function WorkspaceClient() {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [datasets, setDatasets] = useState<DatasetResponse[]>([]);
  const [threads, setThreads] = useState<ThreadResponse[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([]);

  const [loadingWorkspace, setLoadingWorkspace] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [uploadingDataset, setUploadingDataset] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [creatingThread, setCreatingThread] = useState(false);
  const [streaming, setStreaming] = useState(false);

  const [questionInput, setQuestionInput] = useState("");
  const [sidebarError, setSidebarError] = useState<string | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [upgradeModalMessage, setUpgradeModalMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [readingPhoto, setReadingPhoto] = useState(false);
  const [photoTable, setPhotoTable] = useState<TableExtraction | null>(null);
  const [photoSaving, setPhotoSaving] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const activeStreamAbortRef = useRef<AbortController | null>(null);
  const turnSeqRef = useRef(0);

  useLayoutEffect(() => {
    return () => {
      setMobileSidebarOpen(false);
      setUpgradeModalMessage(null);
      activeStreamAbortRef.current?.abort();
    };
  }, []);

  const loadThreadConversation = useCallback(async (threadId: string) => {
    setLoadingMessages(true);
    try {
      const [messages, traces] = await Promise.all([
        getThreadMessages(threadId),
        getThreadTraces(threadId),
      ]);
      const mapped = messages.map((msg, idx) =>
        messageToTurn(msg, idx === messages.length - 1 ? traces : []),
      );
      setTurns(mapped);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        return;
      }
      setTurns([]);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const refreshMeAndDatasets = useCallback(async () => {
    const [meRes, dsRes] = await Promise.all([getMe(), listDatasets()]);
    setMe(meRes);
    setDatasets(dsRes);
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      const token = getStoredToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const [meRes, dsRes, thRes] = await Promise.all([
          getMe(),
          listDatasets(),
          listThreads(),
        ]);
        if (!active) {
          return;
        }
        setMe(meRes);
        setDatasets(dsRes);
        setThreads(thRes);

        if (thRes.length > 0) {
          const initialThreadId = thRes[0].id;
          setActiveThreadId(initialThreadId);
          await loadThreadConversation(initialThreadId);
        }
      } catch {
        // 401 redirects to /login via api.ts
      } finally {
        if (active) {
          setLoadingWorkspace(false);
        }
      }
    }

    void init();
    return () => {
      active = false;
    };
  }, [router, loadThreadConversation]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns]);

  async function handleSelectThread(threadId: string) {
    if (streaming) {
      return;
    }
    setActiveThreadId(threadId);
    setMobileSidebarOpen(false);
    await loadThreadConversation(threadId);
  }

  async function handleCreateThread() {
    if (streaming || creatingThread) {
      return;
    }
    setCreatingThread(true);
    setSidebarError(null);
    try {
      const thread = await createThread({ title: "New chat" });
      setThreads((prev) => [thread, ...prev]);
      setActiveThreadId(thread.id);
      setTurns([]);
      setMobileSidebarOpen(false);
    } catch (err) {
      setSidebarError(err instanceof ApiError ? err.detail : "Failed to create thread");
    } finally {
      setCreatingThread(false);
    }
  }

  async function handleUploadFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    setSidebarError(null);
    setUploadingDataset(true);
    try {
      await uploadDataset(file);
      await refreshMeAndDatasets();
    } catch (err) {
      if (err instanceof ApiError && err.status === 402) {
        setUpgradeModalMessage(err.detail);
      } else {
        setSidebarError(err instanceof ApiError ? err.detail : "Failed to upload dataset");
      }
    } finally {
      setUploadingDataset(false);
    }
  }

  async function handlePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setSidebarError(null);
    setReadingPhoto(true);
    try {
      setPhotoError(null);
      setPhotoTable(await extractTableFromPhoto(file));
      setMobileSidebarOpen(false);
    } catch (err) {
      setSidebarError(err instanceof ApiError ? err.detail : "Couldn't read that photo. Please try again.");
    } finally {
      setReadingPhoto(false);
    }
  }

  async function savePhotoTable(file: File) {
    setPhotoSaving(true);
    setPhotoError(null);
    try {
      await uploadDataset(file);
      await refreshMeAndDatasets();
      setPhotoTable(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 402) {
        setPhotoTable(null);
        setUpgradeModalMessage(err.detail);
      } else {
        setPhotoError(err instanceof ApiError ? err.detail : "Couldn't save the table.");
      }
    } finally {
      setPhotoSaving(false);
    }
  }

  async function handleLoadDemo() {
    setSidebarError(null);
    setLoadingDemo(true);
    try {
      await loadDemoDatasets();
      await refreshMeAndDatasets();
    } catch (err) {
      setSidebarError(err instanceof ApiError ? err.detail : "Failed to load demo datasets");
    } finally {
      setLoadingDemo(false);
    }
  }

  async function handleDeleteDataset(name: string) {
    setSidebarError(null);
    try {
      await deleteDataset(name);
      await refreshMeAndDatasets();
    } catch (err) {
      setSidebarError(err instanceof ApiError ? err.detail : "Failed to delete dataset");
    }
  }

  function handleSignOut() {
    activeStreamAbortRef.current?.abort();
    clearStoredToken();
    router.replace("/login");
  }

  async function submitQuestion(rawQuestion: string) {
    const question = rawQuestion.trim();
    if (!question || streaming) {
      return;
    }

    setQuestionInput("");
    let targetThreadId = activeThreadId;

    if (!targetThreadId) {
      try {
        const title = question.length > 60 ? `${question.slice(0, 57)}...` : question;
        const created = await createThread({ title });
        setThreads((prev) => [created, ...prev]);
        setActiveThreadId(created.id);
        targetThreadId = created.id;
      } catch (err) {
        setSidebarError(err instanceof ApiError ? err.detail : "Could not start chat thread");
        return;
      }
    }

    turnSeqRef.current += 1;
    const turnId = `live-${turnSeqRef.current}`;
    const optimisticTurn: ChatTurn = {
      id: turnId,
      question,
      answer: "",
      sql: null,
      chart: null,
      result: null,
      steps: [],
      error: null,
      streaming: true,
    };

    setTurns((prev) => [...prev, optimisticTurn]);
    setStreaming(true);

    const controller = new AbortController();
    activeStreamAbortRef.current = controller;
    let receivedFinal = false;

    try {
      await askThreadStream(targetThreadId, question, {
        signal: controller.signal,
        onStep: (step: TraceStep) => {
          setTurns((prev) =>
            prev.map((t) =>
              t.id === turnId ? { ...t, steps: [...t.steps, step] } : t,
            ),
          );
        },
        onFinal: (result: AgentResult) => {
          receivedFinal = true;
          setTurns((prev) =>
            prev.map((t) =>
              t.id === turnId
                ? {
                    ...t,
                    answer: result.answer,
                    sql: result.sql,
                    result: result.result,
                    chart: result.chart,
                    steps: result.steps.length > 0 ? result.steps : t.steps,
                    error: result.error,
                    streaming: false,
                  }
                : t,
            ),
          );
        },
      });

      if (!receivedFinal) {
        setTurns((prev) =>
          prev.map((t) =>
            t.id === turnId
              ? {
                  ...t,
                  streaming: false,
                  error: t.error ?? "The response stream ended unexpectedly.",
                }
              : t,
          ),
        );
      } else {
        try {
          const updatedMe = await getMe();
          setMe(updatedMe);
        } catch {
          // Ignore secondary usage refresh failure.
        }
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 402) {
        setTurns((prev) => prev.filter((t) => t.id !== turnId));
        setUpgradeModalMessage(err.detail);
      } else if (!(err instanceof DOMException && err.name === "AbortError")) {
        const message =
          err instanceof ApiError
            ? err.detail
            : err instanceof Error
              ? err.message
              : "Something went wrong while running your question.";
        setTurns((prev) =>
          prev.map((t) =>
            t.id === turnId ? { ...t, streaming: false, error: message } : t,
          ),
        );
      }
    } finally {
      activeStreamAbortRef.current = null;
      setStreaming(false);
    }
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitQuestion(questionInput);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitQuestion(questionInput);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-ivory">
      <div className="border-b border-zari/40 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neel">
            Datasets
          </h2>
          {me && (
            <span
              className="font-mono text-xs text-ink-soft"
              title="Your own uploads on this plan. Demo tables don't count."
            >
              {me.usage.datasets_used} / {me.usage.datasets_limit} uploads
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-col gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx"
            onChange={handleUploadFile}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadingDataset}
            onClick={() => fileInputRef.current?.click()}
            className="btn-sindoor inline-flex w-full items-center justify-center rounded-[2px] px-3 py-2 text-xs font-medium disabled:opacity-60"
          >
            {uploadingDataset ? "Uploading..." : "Upload CSV or Excel"}
          </button>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhoto}
            className="hidden"
          />
          <button
            type="button"
            disabled={readingPhoto}
            onClick={() => photoInputRef.current?.click()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] border border-sindoor/60 bg-ivory px-3 py-2 text-xs font-medium text-sindoor transition-colors hover:bg-sindoor/5 disabled:opacity-60"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 7h3l2-3h6l2 3h3v13H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            {readingPhoto ? "Reading your photo…" : "Photo of a bill or register"}
          </button>
          <button
            type="button"
            disabled={loadingDemo}
            onClick={handleLoadDemo}
            className="inline-flex w-full items-center justify-center rounded-[2px] border border-zari/55 bg-khadi px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-sindoor hover:bg-khadi-deep disabled:opacity-60"
          >
            {loadingDemo ? "Loading demo data..." : "Load demo retail data"}
          </button>
        </div>

        {sidebarError && (
          <div className="mt-3 rounded-[2px] border border-sindoor/35 bg-sindoor/10 px-3 py-2 text-xs text-sindoor">
            {sidebarError}
          </div>
        )}

        <ul className="mt-3 max-h-52 space-y-1.5 overflow-y-auto">
          {datasets.length === 0 ? (
            <li className="rounded-[2px] border border-dashed border-zari/50 px-3 py-2.5 text-xs text-ink-soft">
              No datasets uploaded yet.
            </li>
          ) : (
            datasets.map((ds) => (
              <li
                key={ds.id}
                className="flex items-center justify-between gap-2 rounded-[2px] border border-zari/45 bg-khadi/65 px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-medium text-ink">
                      {ds.name}
                    </span>
                    {ds.is_demo && (
                      <span className="shrink-0 rounded border border-zari/40 bg-haldi/20 px-1.5 py-0.5 text-[10px] font-medium text-ink">
                        Demo
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-[11px] text-ink-soft">
                    {formatNumber(ds.row_count)} rows · {ds.columns.length} cols
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteDataset(ds.name)}
                  aria-label={`Delete dataset ${ds.name}`}
                  className="shrink-0 rounded-[2px] p-1 text-ink-soft transition-colors hover:bg-khadi-deep hover:text-sindoor"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                  </svg>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neel">
            Threads
          </h2>
          <button
            type="button"
            disabled={creatingThread || streaming}
            onClick={handleCreateThread}
            className="rounded-[2px] border border-zari/50 bg-khadi/60 px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-sindoor hover:bg-khadi-deep disabled:opacity-50"
          >
            New chat
          </button>
        </div>

        <ul className="mt-3 flex-1 space-y-1 overflow-y-auto">
          {threads.length === 0 ? (
            <li className="px-2 py-2 text-xs text-ink-soft">
              Ask a question to start a thread.
            </li>
          ) : (
            threads.map((thread) => {
              const selected = thread.id === activeThreadId;
              return (
                <li key={thread.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectThread(thread.id)}
                    className={`w-full truncate rounded-[2px] px-3 py-2 text-left text-xs font-medium transition-colors ${
                      selected
                        ? "bg-mor/12 text-mor ring-1 ring-mor/30"
                        : "text-ink-soft hover:bg-khadi hover:text-ink"
                    }`}
                  >
                    {thread.title}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );

  if (loadingWorkspace) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-khadi text-sm text-ink-soft">
        Loading workspace...
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-khadi text-ink">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-ink/15 bg-transparent px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open sidebar"
            className="rounded-[2px] p-1.5 text-ink-soft hover:bg-khadi md:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <BrandLogo href="/" />
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {me && (
            <div className="flex items-center gap-2 text-xs text-ink-soft">
              <span className="hidden rounded-full border border-zari/50 bg-khadi px-2.5 py-1 font-medium text-neel min-[420px]:inline">
                {formatPlanName(me.plan)}
              </span>
              <span className="hidden font-mono sm:inline">
                {formatNumber(me.usage.questions_used)} / {formatNumber(me.usage.questions_limit)} questions
              </span>
            </div>
          )}

          <Link
            href="/billing"
            className="btn-sindoor whitespace-nowrap rounded-[2px] px-3 py-1.5 text-xs font-medium"
          >
            Upgrade
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            className="whitespace-nowrap rounded-[2px] border border-zari/55 bg-khadi px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-sindoor hover:bg-khadi-deep sm:px-3"
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-72 shrink-0 border-r border-zari/40 md:block">
          {sidebarContent}
        </aside>

        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-40 flex md:hidden">
            <div
              className="fixed inset-0 bg-ink/45"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <aside className="relative z-50 h-full w-72 max-w-[85vw] border-r border-zari/45 bg-ivory shadow-xl">
              {sidebarContent}
            </aside>
          </div>
        )}

        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            <div className="mx-auto max-w-3xl space-y-6">
              {loadingMessages ? (
                <div className="py-12 text-center text-sm text-ink-soft">
                  Loading conversation...
                </div>
              ) : turns.length === 0 ? (
                <div className="rounded-[2px] border border-zari/55 bg-ivory p-6 shadow-2xs sm:p-8">
                  <h1 className="font-display text-xl font-semibold text-neel">
                    Ask your business data anything.
                  </h1>
                  <p className="mt-2 text-sm leading-6 text-ink-soft">
                    {datasets.length === 0
                      ? "Upload a CSV or Excel sheet from the sidebar, or load the sample retail dataset to try Munshi right away."
                      : "Ask a question in plain English. Munshi writes read-only SQL, verifies safety, and charts the result."}
                  </p>

                  {datasets.length === 0 ? (
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={loadingDemo}
                        onClick={handleLoadDemo}
                        className="btn-sindoor rounded-[2px] px-4 py-2 text-sm font-medium disabled:opacity-60"
                      >
                        {loadingDemo ? "Loading demo data..." : "Load demo retail data"}
                      </button>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-[2px] border border-zari/60 bg-khadi px-4 py-2 text-sm font-medium text-ink hover:border-sindoor hover:bg-khadi-deep"
                      >
                        Upload CSV or Excel
                      </button>
                    </div>
                  ) : (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {EXAMPLE_QUESTIONS.map((sample) => (
                        <button
                          key={sample}
                          type="button"
                          onClick={() => void submitQuestion(sample)}
                          className="rounded-[2px] border border-zari/50 bg-khadi px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-mor/50 hover:bg-mor/10 hover:text-mor"
                        >
                          {sample}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                turns.map((turn) => <ChatMessage key={turn.id} turn={turn} />)
              )}
              <div ref={chatEndRef} />
            </div>
          </div>

          <div className="shrink-0 border-t border-zari/45 bg-ivory px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-4">
            <form onSubmit={handleFormSubmit} className="mx-auto flex max-w-3xl items-end gap-2 sm:gap-3">
              <textarea
                rows={1}
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={streaming}
                placeholder="Ask about your sales…"
                aria-label="Your question"
                className="max-h-36 min-h-[44px] min-w-0 flex-1 resize-none rounded-[2px] border border-zari/60 bg-ivory/70 px-3 py-2.5 text-base sm:px-4 sm:text-sm text-ink placeholder:text-ink-soft/60 focus:border-sindoor focus:outline-none focus:ring-2 focus:ring-haldi/35 disabled:bg-khadi"
              />
              <VoiceButton
                disabled={streaming}
                onText={(text) => setQuestionInput((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text))}
              />
              <button
                type="submit"
                disabled={streaming || questionInput.trim().length === 0}
                className="btn-sindoor inline-flex h-[44px] shrink-0 items-center justify-center rounded-[2px] px-4 text-sm sm:px-5 font-medium disabled:cursor-not-allowed disabled:opacity-50"
              >
                {streaming ? "Running..." : "Send"}
              </button>
            </form>
          </div>
        </main>
      </div>

      {photoTable && (
        <PhotoTableReview
          extraction={photoTable}
          saving={photoSaving}
          error={photoError}
          onCancel={() => setPhotoTable(null)}
          onSave={savePhotoTable}
        />
      )}

      <UpgradeModal
        open={upgradeModalMessage !== null}
        message={upgradeModalMessage}
        onClose={() => setUpgradeModalMessage(null)}
      />
    </div>
  );
}
