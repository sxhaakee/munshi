export interface SignupRequest {
  email: string;
  password: string;
  name: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface UsageSummary {
  questions_used: number;
  questions_limit: number;
  datasets_used: number;
  datasets_limit: number;
}

export interface MeResponse {
  id: string;
  email: string;
  name: string;
  plan: string;
  usage: UsageSummary;
}

export interface DatasetColumn {
  name: string;
  dtype: string;
  pii: boolean;
}

export interface DatasetResponse {
  id: string;
  name: string;
  row_count: number;
  columns: DatasetColumn[];
  is_demo: boolean;
  created_at: string;
  first_look?: { facts: string[]; notes: string[]; suggestions: string[]; structured?: FirstLookStructured } | null;
}

export interface ThreadCreateRequest {
  title?: string;
}

export interface ThreadResponse {
  id: string;
  title: string;
  created_at: string;
}

export interface AskRequest {
  question: string;
}

export type JsonPrimitive = string | number | boolean | null;

export interface QueryResult {
  columns: string[];
  rows: JsonPrimitive[][];
  truncated: boolean;
}

export interface ChartSpec {
  type: "bar" | "line";
  x: string;
  y: string;
}

export interface TraceStep {
  node: string;
  ms: number;
  detail: Record<string, unknown>;
}

export interface AgentResult {
  answer: string;
  sql: string | null;
  result: QueryResult | null;
  chart: ChartSpec | null;
  steps: TraceStep[];
  error: string | null;
}

export interface MessageResponse {
  id: string;
  thread_id: string;
  question: string;
  answer: string;
  sql: string | null;
  chart: ChartSpec | null;
  error: string | null;
  created_at: string;
}

export type PaidPlanId = "pro" | "business";
export type PlanId = "free" | PaidPlanId;

export interface Plan {
  id: string;
  name: string;
  price_inr: number;
  questions_per_month: number;
  max_datasets: number;
  max_rows: number;
}

export interface SubscribeRequest {
  plan: PaidPlanId;
}

export interface SubscribeResponse {
  subscription_id: string;
  key_id: string;
  short_url: string | null;
}

export interface ValidationErrorItem {
  loc?: Array<string | number>;
  msg: string;
  type?: string;
}

export interface ApiErrorBody {
  detail?: string | ValidationErrorItem[];
}

/** Language-neutral facts about a fresh upload, phrased by the UI in the user's language. */
export interface FirstLookStructured {
  rows: number;
  range?: { col: string; from: string; to: string };
  total?: { col: string; value: string };
  notes: { kind: "dates" | "numbers"; col: string; fmt?: "dmy" | "mdy" | "ymd" }[];
  suggestions: { kind: "top" | "month" | "by" | "count"; cat?: string; money?: string }[];
}
