import type {
  AgentResult,
  ApiErrorBody,
  DatasetResponse,
  LoginRequest,
  MeResponse,
  MessageResponse,
  PaidPlanId,
  Plan,
  SignupRequest,
  SubscribeResponse,
  ThreadCreateRequest,
  ThreadResponse,
  TokenResponse,
  TraceStep,
} from "./types";

const DEFAULT_API_URL = "http://localhost:8000";
export const TOKEN_STORAGE_KEY = "munshi_token";

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  const base = configured && configured.length > 0 ? configured : DEFAULT_API_URL;
  return base.replace(/\/+$/, "");
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export class ApiError extends Error {
  readonly status: number;
  readonly detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

function formatErrorDetail(body: unknown, fallbackStatus: number): string {
  if (typeof body === "object" && body !== null && "detail" in body) {
    const { detail } = body as ApiErrorBody;
    if (typeof detail === "string" && detail.trim().length > 0) {
      return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
      const messages = detail
        .map((item) => (typeof item?.msg === "string" ? item.msg : ""))
        .filter((msg) => msg.length > 0);
      if (messages.length > 0) {
        return messages.join(". ");
      }
    }
  }
  return `Request failed (${fallbackStatus})`;
}

async function extractApiError(response: Response): Promise<ApiError> {
  const text = await response.text();
  if (!text) {
    return new ApiError(response.status, `Request failed (${response.status})`);
  }
  try {
    const parsed: unknown = JSON.parse(text);
    return new ApiError(response.status, formatErrorDetail(parsed, response.status));
  } catch {
    return new ApiError(response.status, text);
  }
}

function handleUnauthorizedRedirect(): void {
  clearStoredToken();
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  formData?: FormData;
  auth?: boolean;
  redirectOn401?: boolean;
  signal?: AbortSignal;
}

async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = "GET",
    body,
    formData,
    auth = true,
    redirectOn401 = true,
    signal,
  } = options;

  const headers = new Headers();
  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  let requestBody: BodyInit | undefined;
  if (formData !== undefined) {
    requestBody = formData;
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method,
    headers,
    body: requestBody,
    signal,
  });

  if (response.status === 401 && redirectOn401) {
    handleUnauthorizedRedirect();
  }

  if (!response.ok) {
    throw await extractApiError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function signup(payload: SignupRequest): Promise<TokenResponse> {
  return apiFetch<TokenResponse>("/auth/signup", {
    method: "POST",
    body: payload,
    auth: false,
    redirectOn401: false,
  });
}

export function login(payload: LoginRequest): Promise<TokenResponse> {
  return apiFetch<TokenResponse>("/auth/login", {
    method: "POST",
    body: payload,
    auth: false,
    redirectOn401: false,
  });
}

export function forgotPassword(email: string): Promise<{ detail: string }> {
  return apiFetch<{ detail: string }>("/auth/forgot", {
    method: "POST",
    body: { email },
    auth: false,
    redirectOn401: false,
  });
}

export function resetPassword(token: string, password: string): Promise<TokenResponse> {
  return apiFetch<TokenResponse>("/auth/reset", {
    method: "POST",
    body: { token, password },
    auth: false,
    redirectOn401: false,
  });
}

export function getMe(): Promise<MeResponse> {
  return apiFetch<MeResponse>("/me");
}

export interface TableExtraction {
  title: string;
  columns: string[];
  rows: string[][];
  warnings: string[];
  checks: string[];
  model: string;
}

/** Read a table from a photo of a bill or register page. Nothing is saved until the user confirms. */
export function extractTableFromPhoto(file: File): Promise<TableExtraction> {
  const formData = new FormData();
  formData.append("file", file);
  return apiFetch<TableExtraction>("/media/extract-table", { method: "POST", formData });
}

/** Voice question to text (Whisper on the server); the user reviews the text before sending. */
export function transcribeVoice(audio: Blob): Promise<{ text: string }> {
  const formData = new FormData();
  const ext = audio.type.includes("mp4") ? "m4a" : audio.type.includes("ogg") ? "ogg" : "webm";
  formData.append("file", audio, `voice.${ext}`);
  return apiFetch<{ text: string }>("/media/transcribe", { method: "POST", formData });
}

export interface AdminStats {
  users: { total: number; today: number; last_7_days: number; last_30_days: number; paid: number };
  activity: {
    active_users_7_days: number;
    questions_today: number;
    questions_7_days: number;
    questions_total: number;
    answered_with_data_30_days: number;
    users_who_loaded_demo: number;
    datasets_uploaded: number;
  };
  grounding_30_days: Record<string, number>;
  feedback_30_days: { up: number; down: number };
  disliked_questions: string[];
  daily: { day: string; signups: number; questions: number }[];
  recent_signups: { name: string; email: string; plan: string; joined: string; questions_30_days: number }[];
}

export function getAdminStats(): Promise<AdminStats> {
  return apiFetch<AdminStats>("/admin/stats");
}

export function importGoogleSheet(url: string): Promise<DatasetResponse> {
  return apiFetch<DatasetResponse>("/datasets/google-sheet", { method: "POST", body: { url } });
}

export function sendFeedback(payload: {
  thread_id: string | null;
  question: string;
  answer: string;
  rating: 1 | -1;
}): Promise<void> {
  return apiFetch<void>("/feedback", { method: "POST", body: payload });
}

export function listDatasets(): Promise<DatasetResponse[]> {
  return apiFetch<DatasetResponse[]>("/datasets");
}

export function uploadDataset(file: File): Promise<DatasetResponse> {
  const formData = new FormData();
  formData.append("file", file);
  return apiFetch<DatasetResponse>("/datasets", {
    method: "POST",
    formData,
  });
}

export function loadDemoDatasets(): Promise<DatasetResponse[]> {
  return apiFetch<DatasetResponse[]>("/datasets/demo", {
    method: "POST",
  });
}

export function deleteDataset(name: string): Promise<void> {
  return apiFetch<void>(`/datasets/${encodeURIComponent(name)}`, {
    method: "DELETE",
  });
}

export function listThreads(): Promise<ThreadResponse[]> {
  return apiFetch<ThreadResponse[]>("/threads");
}

export function createThread(payload: ThreadCreateRequest = {}): Promise<ThreadResponse> {
  return apiFetch<ThreadResponse>("/threads", {
    method: "POST",
    body: payload,
  });
}

export function getThreadMessages(threadId: string): Promise<MessageResponse[]> {
  return apiFetch<MessageResponse[]>(`/threads/${encodeURIComponent(threadId)}/messages`);
}

export function getThreadTraces(threadId: string): Promise<TraceStep[]> {
  return apiFetch<TraceStep[]>(`/threads/${encodeURIComponent(threadId)}/traces`);
}

export function getPlans(): Promise<Plan[]> {
  return apiFetch<Plan[]>("/billing/plans", {
    auth: false,
    redirectOn401: false,
  });
}

export function subscribe(plan: PaidPlanId): Promise<SubscribeResponse> {
  return apiFetch<SubscribeResponse>("/billing/subscribe", {
    method: "POST",
    body: { plan },
  });
}

export interface StreamAskHandlers {
  onStep: (step: TraceStep) => void;
  onFinal: (result: AgentResult) => void;
  signal?: AbortSignal;
}

function dispatchSseBlock(block: string, handlers: StreamAskHandlers): void {
  const lines = block.split("\n");
  let eventName = "message";
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.length === 0 || line.startsWith(":")) {
      continue;
    }
    const colonIdx = line.indexOf(":");
    const field = colonIdx === -1 ? line : line.slice(0, colonIdx);
    let value = colonIdx === -1 ? "" : line.slice(colonIdx + 1);
    if (value.startsWith(" ")) {
      value = value.slice(1);
    }

    if (field === "event") {
      eventName = value;
    } else if (field === "data") {
      dataLines.push(value);
    }
  }

  if (dataLines.length === 0) {
    return;
  }

  const rawData = dataLines.join("\n");
  if (eventName === "step") {
    handlers.onStep(JSON.parse(rawData) as TraceStep);
  } else if (eventName === "final") {
    handlers.onFinal(JSON.parse(rawData) as AgentResult);
  }
}

export async function askThreadStream(
  threadId: string,
  question: string,
  handlers: StreamAskHandlers,
  language?: string,
): Promise<void> {
  const headers = new Headers({
    "Content-Type": "application/json",
    Accept: "text/event-stream",
  });
  const token = getStoredToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(
    `${getApiBaseUrl()}/threads/${encodeURIComponent(threadId)}/ask/stream`,
    {
      method: "POST",
      headers,
      body: JSON.stringify(language && language !== "en" ? { question, language } : { question }),
      signal: handlers.signal,
    },
  );

  if (response.status === 401) {
    handleUnauthorizedRedirect();
  }

  if (!response.ok) {
    throw await extractApiError(response);
  }

  if (!response.body) {
    throw new ApiError(500, "Streaming response body was empty");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    // Normalize CRLF and CR (leaving a trailing CR intact in case LF arrives in the next chunk).
    const endsWithCr = buffer.endsWith("\r");
    const safeChunk = endsWithCr ? buffer.slice(0, -1) : buffer;
    const normalized = safeChunk.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    buffer = endsWithCr ? `${normalized}\r` : normalized;

    let boundary = buffer.indexOf("\n\n");
    while (boundary !== -1) {
      const eventBlock = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      if (eventBlock.trim().length > 0) {
        dispatchSseBlock(eventBlock, handlers);
      }
      boundary = buffer.indexOf("\n\n");
    }
  }

  buffer += decoder.decode();
  const finalNormalized = buffer.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (finalNormalized.length > 0) {
    dispatchSseBlock(finalNormalized, handlers);
  }
}
