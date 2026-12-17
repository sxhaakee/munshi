"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ApiError,
  askThreadStream,
  clearStoredToken,
  createThread,
  deleteDataset,
  extractTableFromPhoto,
  getMe,
  getStoredToken,
  getThreadMessages,
  getThreadTraces,
  importGoogleSheet,
  listDatasets,
  listThreads,
  loadDemoDatasets,
  uploadDataset,
  type TableExtraction,
} from "@/lib/api";
import { LanguagePicker, useT } from "@/lib/i18n";
import { formatNumber, formatPlanName } from "@/lib/plans";
import type { AgentResult, DatasetResponse, MeResponse, MessageResponse, ThreadResponse, TraceStep } from "@/lib/types";
import { ChatMessage, MunshiAvatar, type ChatTurn } from "./ChatMessage";
import { Composer, type AttachAction } from "./chat/Composer";
import { EmptyState } from "./chat/EmptyState";
import { FirstLookCard, type FirstLook } from "./chat/FirstLookCard";
import { GoogleSheetDialog } from "./chat/GoogleSheetDialog";
import { InstallApp } from "./InstallApp";
import { PhotoTableReview } from "./PhotoTableReview";
import { UpgradeModal } from "./UpgradeModal";

function messageToTurn(msg: MessageResponse, steps: TraceStep[] = []): ChatTurn {
  return { id: msg.id, question: msg.question, answer: msg.answer, sql: msg.sql, chart: msg.chart, result: null, steps, error: msg.error };
}

export function WorkspaceClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { t, lang } = useT();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [datasets, setDatasets] = useState<DatasetResponse[]>([]);
  const [threads, setThreads] = useState<ThreadResponse[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([]);

  const [loadingWorkspace, setLoadingWorkspace] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [busyData, setBusyData] = useState<null | "sheet" | "photo" | "demo" | "gsheet">(null);
  const [creatingThread, setCreatingThread] = useState(false);
  const [streaming, setStreaming] = useState(false);

  const [questionInput, setQuestionInput] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [retry, setRetry] = useState<AttachAction | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [upgradeModalMessage, setUpgradeModalMessage] = useState<string | null>(null);
  const [firstLook, setFirstLook] = useState<FirstLook | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [photoTable, setPhotoTable] = useState<TableExtraction | null>(null);
  const [photoSaving, setPhotoSaving] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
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

  const errText = useCallback(
    (err: unknown, fallback: string) => (err instanceof ApiError ? err.detail : err instanceof TypeError ? t("err.network") : fallback),
    [t],
  );

  const loadThreadConversation = useCallback(async (threadId: string) => {
    setLoadingMessages(true);
    try {
      const [messages, traces] = await Promise.all([getThreadMessages(threadId), getThreadTraces(threadId)]);
      setTurns(messages.map((msg, idx) => messageToTurn(msg, idx === messages.length - 1 ? traces : [])));
    } catch (err) {
      if (!(err instanceof ApiError && err.status === 401)) setTurns([]);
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
      if (!getStoredToken()) {
        router.replace("/login");
        return;
      }
      try {
        const [meRes, dsRes, thRes] = await Promise.all([getMe(), listDatasets(), listThreads()]);
        if (!active) return;
        setMe(meRes);
        setDatasets(dsRes);
        setThreads(thRes);
        if (thRes.length > 0) {
          setActiveThreadId(thRes[0].id);
          await loadThreadConversation(thRes[0].id);
        }
      } catch {
        // 401 redirects to /login via api.ts
      } finally {
        if (active) setLoadingWorkspace(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [router, loadThreadConversation]);

  // home-screen shortcut "Upload"
  useEffect(() => {
    if (!loadingWorkspace && params.get("upload") === "1") fileInputRef.current?.click();
  }, [loadingWorkspace, params]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, firstLook]);

  async function handleSelectThread(threadId: string) {
    if (streaming) return;
    setActiveThreadId(threadId);
    setMobileSidebarOpen(false);
    setFirstLook(null);
    await loadThreadConversation(threadId);
  }

  async function handleCreateThread() {
    if (streaming || creatingThread) return;
    setCreatingThread(true);
    setNotice(null);
    try {
      const thread = await createThread({ title: t("side.newChat") });
      setThreads((prev) => [thread, ...prev]);
      setActiveThreadId(thread.id);
      setTurns([]);
      setFirstLook(null);
      setMobileSidebarOpen(false);
    } catch (err) {
      setNotice(errText(err, t("err.generic")));
    } finally {
      setCreatingThread(false);
    }
  }

  function afterUpload(ds: DatasetResponse) {
    if (ds.first_look) setFirstLook({ name: ds.name, ...ds.first_look });
    setMobileSidebarOpen(false);
  }

  function handleLimit(err: unknown): boolean {
    if (err instanceof ApiError && err.status === 402) {
      setUpgradeModalMessage(err.detail);
      return true;
    }
    return false;
  }

  async function handleUploadFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setNotice(null);
    setBusyData("sheet");
    try {
      afterUpload(await uploadDataset(file));
      await refreshMeAndDatasets();
    } catch (err) {
      if (!handleLimit(err)) {
        setNotice(errText(err, t("err.upload")));
        setRetry("sheet");
      }
    } finally {
      setBusyData(null);
    }
  }

  async function handlePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setNotice(null);
    setBusyData("photo");
    try {
      setPhotoError(null);
      setPhotoTable(await extractTableFromPhoto(file));
      setMobileSidebarOpen(false);
    } catch (err) {
      setNotice(errText(err, t("err.photo")));
      setRetry("photo");
    } finally {
      setBusyData(null);
    }
  }

  async function savePhotoTable(file: File) {
    setPhotoSaving(true);
    setPhotoError(null);
    try {
      afterUpload(await uploadDataset(file));
      await refreshMeAndDatasets();
      setPhotoTable(null);
    } catch (err) {
      if (handleLimit(err)) setPhotoTable(null);
      else setPhotoError(errText(err, t("err.upload")));
    } finally {
      setPhotoSaving(false);
    }
  }

  async function importSheet(url: string) {
    setBusyData("gsheet");
    setSheetError(null);
    try {
      afterUpload(await importGoogleSheet(url));
      await refreshMeAndDatasets();
      setSheetOpen(false);
    } catch (err) {
      if (handleLimit(err)) setSheetOpen(false);
      else setSheetError(errText(err, t("err.upload")));
    } finally {
      setBusyData(null);
    }
  }

  async function handleLoadDemo() {
    setNotice(null);
    setBusyData("demo");
    try {
      await loadDemoDatasets();
      await refreshMeAndDatasets();
      setMobileSidebarOpen(false);
    } catch (err) {
      setNotice(errText(err, t("err.generic")));
    } finally {
      setBusyData(null);
    }
  }

  // errors near the question box fade after 10 s; progress stays until done
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(null), 10000);
    return () => clearTimeout(id);
  }, [notice]);

  function attach(action: AttachAction) {
    setNotice(null);
    setRetry(null);
    if (action === "sheet") fileInputRef.current?.click();
    else if (action === "photo") photoInputRef.current?.click();
    else if (action === "gsheet") {
      setSheetError(null);
      setSheetOpen(true);
    } else void handleLoadDemo();
  }

  async function handleDeleteDataset(name: string) {
    setNotice(null);
    try {
      await deleteDataset(name);
      await refreshMeAndDatasets();
    } catch (err) {
      setNotice(errText(err, t("err.generic")));
    }
  }

  function handleSignOut() {
    activeStreamAbortRef.current?.abort();
    clearStoredToken();
    router.replace("/login");
  }

  async function submitQuestion(rawQuestion: string) {
    const question = rawQuestion.trim();
    if (!question || streaming) return;
    setQuestionInput("");
    setFirstLook(null);
    let targetThreadId = activeThreadId;

    if (!targetThreadId) {
      try {
        const title = question.length > 60 ? `${question.slice(0, 57)}...` : question;
        const created = await createThread({ title });
        setThreads((prev) => [created, ...prev]);
        setActiveThreadId(created.id);
        targetThreadId = created.id;
      } catch (err) {
        setNotice(errText(err, t("err.generic")));
        return;
      }
    }

    turnSeqRef.current += 1;
    const turnId = `live-${turnSeqRef.current}`;
    setTurns((prev) => [...prev, { id: turnId, question, answer: "", sql: null, chart: null, result: null, steps: [], error: null, streaming: true }]);
    setStreaming(true);

    const controller = new AbortController();
    activeStreamAbortRef.current = controller;
    let receivedFinal = false;
    const patch = (fn: (turn: ChatTurn) => ChatTurn) => setTurns((prev) => prev.map((x) => (x.id === turnId ? fn(x) : x)));

    try {
      await askThreadStream(
        targetThreadId,
        question,
        {
          signal: controller.signal,
          onStep: (step: TraceStep) => patch((x) => ({ ...x, steps: [...x.steps, step] })),
          onFinal: (result: AgentResult) => {
            receivedFinal = true;
            patch((x) => ({
              ...x,
              answer: result.answer,
              sql: result.sql,
              result: result.result,
              chart: result.chart,
              steps: result.steps.length > 0 ? result.steps : x.steps,
              error: result.error,
              streaming: false,
            }));
          },
        },
        lang,
      );
      if (!receivedFinal) {
        patch((x) => ({ ...x, streaming: false, error: x.error ?? t("err.generic") }));
      } else {
        getMe().then(setMe).catch(() => {});
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 402) {
        setTurns((prev) => prev.filter((x) => x.id !== turnId));
        setUpgradeModalMessage(err.detail);
      } else if (!(err instanceof DOMException && err.name === "AbortError")) {
        patch((x) => ({ ...x, streaming: false, error: errText(err, t("err.generic")) }));
      }
    } finally {
      activeStreamAbortRef.current = null;
      setStreaming(false);
    }
  }

  const dataBusyLabel =
    busyData === "sheet" ? t("side.uploading") : busyData === "photo" ? t("side.readingPhoto") : busyData === "demo" ? t("side.loadingDemo") : busyData === "gsheet" ? t("sheet.importing") : null;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-ivory">
      <div className="p-3">
        <button
          type="button"
          disabled={creatingThread || streaming}
          onClick={handleCreateThread}
          className="btn-sindoor inline-flex w-full items-center justify-center gap-2 rounded-[6px] px-3 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          {t("side.newChat")}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3">
        <h2 className="px-1 pt-2 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-soft">{t("side.chats")}</h2>
        <ul className="mt-2 space-y-0.5">
          {threads.length === 0 ? (
            <li className="px-2 py-2 text-xs text-ink-soft">{t("side.noChats")}</li>
          ) : (
            threads.map((thread) => {
              const selected = thread.id === activeThreadId;
              return (
                <li key={thread.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectThread(thread.id)}
                    className={`w-full truncate rounded-[6px] px-3 py-2 text-left text-sm transition-colors ${selected ? "bg-khadi-deep font-medium text-ink" : "text-ink-soft hover:bg-khadi hover:text-ink"}`}
                  >
                    {thread.title}
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="mt-6 flex items-center justify-between px-1">
          <h2 className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-soft">{t("side.yourData")}</h2>
          {me && (
            <span className="font-mono text-[0.68rem] text-ink-soft" title={t("side.uploadsHint")}>
              {t("side.uploads", { used: me.usage.datasets_used, limit: me.usage.datasets_limit })}
            </span>
          )}
        </div>
        <ul className="mt-2 space-y-1">
          {datasets.map((ds) => (
            <li key={ds.id} className="group flex items-center justify-between gap-2 rounded-[6px] px-3 py-2 hover:bg-khadi">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm text-ink">{ds.name}</span>
                  {ds.is_demo && <span className="shrink-0 rounded border border-zari/40 bg-haldi/20 px-1.5 py-0.5 text-[10px] font-medium text-ink">{t("side.demoBadge")}</span>}
                </div>
                <p className="font-mono text-[11px] text-ink-soft">{t("side.rowsCols", { rows: formatNumber(ds.row_count), cols: ds.columns.length })}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteDataset(ds.name)}
                aria-label={t("side.remove", { name: ds.name })}
                className="shrink-0 rounded-[2px] p-1 text-ink-soft opacity-60 transition hover:text-sindoor group-hover:opacity-100"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-2 grid grid-cols-2 gap-1.5 pb-4">
          {([
            ["sheet", t("side.uploadSheet")],
            ["photo", t("side.photoBill")],
            ["gsheet", t("side.googleSheet")],
            ["demo", t("side.demo")],
          ] as [AttachAction, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              disabled={busyData !== null}
              onClick={() => attach(id)}
              className="rounded-[6px] border border-zari/55 bg-ivory px-2 py-2 text-left text-xs leading-4 text-ink transition-colors hover:border-sindoor/60 disabled:opacity-50"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 border-t border-zari/40 p-3">
        <LanguagePicker />
        <InstallApp />
      </div>
    </div>
  );

  if (loadingWorkspace) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-khadi text-sm text-ink-soft">
        <MunshiAvatar size={64} />
        {t("app.loading")}
      </div>
    );
  }

  const lastAnswered = [...turns].reverse().find((x) => !x.streaming)?.id;

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-khadi text-ink">
      <input ref={fileInputRef} type="file" accept=".csv,.xlsx" onChange={handleUploadFile} className="hidden" />
      <input ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} className="hidden" />

      <header className="flex h-14 shrink-0 items-center justify-between border-b border-ink/10 px-3 sm:px-5">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setMobileSidebarOpen(true)} aria-label={t("nav.openMenu")} className="rounded-[6px] p-2 text-ink hover:bg-khadi-deep md:hidden">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <Link href="/" className="flex items-center gap-2">
            <MunshiAvatar size={30} />
            <span className="font-devanagari text-lg text-sindoor">मुंशी</span>
            <span className="font-display text-lg font-semibold text-ink">Munshi</span>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          {me && (
            <span className="hidden font-mono text-xs text-ink-soft sm:inline">
              {formatPlanName(me.plan)} · {t("nav.questionsUsed", { used: formatNumber(me.usage.questions_used), limit: formatNumber(me.usage.questions_limit) })}
            </span>
          )}
          <Link href="/billing" className="btn-sindoor whitespace-nowrap rounded-[6px] px-3 py-1.5 text-xs font-semibold">
            {t("nav.upgrade")}
          </Link>
          <button type="button" onClick={handleSignOut} aria-label={t("nav.signOut")} title={t("nav.signOut")} className="rounded-[6px] p-2 text-ink-soft hover:bg-khadi-deep hover:text-ink">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-72 shrink-0 border-r border-zari/40 md:block">{sidebarContent}</aside>

        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-40 flex md:hidden">
            <div className="fixed inset-0 bg-ink/45" onClick={() => setMobileSidebarOpen(false)} />
            <aside className="relative z-50 h-full w-80 max-w-[85vw] bg-ivory shadow-xl">{sidebarContent}</aside>
          </div>
        )}

        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            <div className="mx-auto max-w-3xl space-y-8">

              {loadingMessages ? (
                <div className="flex justify-center py-16">
                  <MunshiAvatar size={48} />
                </div>
              ) : turns.length === 0 && !firstLook ? (
                <EmptyState name={me?.name} hasData={datasets.length > 0} suggestions={[]} busy={streaming || busyData !== null} onAsk={(q) => void submitQuestion(q)} onAttach={attach} />
              ) : (
                turns.map((turn) => (
                  <ChatMessage key={turn.id} turn={turn} threadId={activeThreadId} isLast={turn.id === lastAnswered} onFollowUp={(q) => void submitQuestion(q)} />
                ))
              )}

              {firstLook && <FirstLookCard look={firstLook} busy={streaming} onAsk={(q) => void submitQuestion(q)} onClose={() => setFirstLook(null)} />}
              <div ref={chatEndRef} />
            </div>
          </div>

          <div className="relative shrink-0 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-4">
            {(notice || dataBusyLabel) && (
              <div className="pointer-events-none absolute inset-x-3 bottom-full z-20 sm:inset-x-8">
                <div
                  role={notice ? "alert" : "status"}
                  className={`pointer-events-auto mx-auto mb-2 flex max-w-3xl items-start gap-3 rounded-[12px] border px-4 py-3 text-sm shadow-[0_12px_28px_-16px_rgba(31,26,23,0.5)] motion-safe:animate-[toast-in_.25s_ease-out] ${
                    notice ? "border-sindoor/40 bg-[#FFF4F0] text-sindoor-deep" : "border-zari/60 bg-ivory text-ink"
                  }`}
                >
                  {notice ? (
                    <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sindoor text-xs font-bold text-khadi">!</span>
                  ) : (
                    <span aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-mor/30 border-t-mor motion-safe:animate-spin" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="leading-5">{notice ?? dataBusyLabel}</p>
                    {notice && retry && (
                      <button type="button" onClick={() => attach(retry)} className="mt-2 rounded-full border border-sindoor/50 bg-ivory px-3 py-1 text-xs font-semibold text-sindoor-deep hover:bg-sindoor hover:text-khadi">
                        {retry === "photo" ? t("err.retryPhoto") : t("err.retryFile")}
                      </button>
                    )}
                  </div>
                  {notice && (
                    <button type="button" onClick={() => setNotice(null)} aria-label={t("photo.cancel")} className="-mr-1 shrink-0 px-1 text-base leading-5 opacity-70 hover:opacity-100">
                      ×
                    </button>
                  )}
                </div>
              </div>
            )}
            <Composer value={questionInput} onChange={setQuestionInput} onSubmit={() => void submitQuestion(questionInput)} onAttach={attach} busy={streaming} />
          </div>
        </main>
      </div>

      {photoTable && <PhotoTableReview extraction={photoTable} saving={photoSaving} error={photoError} onCancel={() => setPhotoTable(null)} onSave={savePhotoTable} />}
      {sheetOpen && <GoogleSheetDialog busy={busyData === "gsheet"} error={sheetError} onCancel={() => setSheetOpen(false)} onImport={importSheet} />}
      <UpgradeModal open={upgradeModalMessage !== null} message={upgradeModalMessage} onClose={() => setUpgradeModalMessage(null)} />
    </div>
  );
}
