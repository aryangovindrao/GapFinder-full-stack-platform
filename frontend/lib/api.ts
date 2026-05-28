import type {
  CategorySummary,
  Gap,
  PaginatedResponse,
  Product,
  ProductDetail,
  ProductFilters,
  Trend,
} from "@/types";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

class ApiError extends Error {
  constructor(public status: number, message: string, public detail?: unknown) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) {
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      body = await res.text();
    }
    const message =
      typeof body === "object" && body && "detail" in body
        ? String((body as { detail: unknown }).detail)
        : res.statusText;
    throw new ApiError(res.status, message, body);
  }
  return res.json() as Promise<T>;
}

function buildQuery(params: Record<string, unknown>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    qs.set(k, String(v));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

export const api = {
  // ---------- Products ----------
  listProducts(
    filters: ProductFilters & { page?: number; limit?: number } = {},
  ): Promise<PaginatedResponse<Product>> {
    return request(`/api/products${buildQuery(filters)}`);
  },
  getProduct(id: string): Promise<ProductDetail> {
    return request(`/api/products/${encodeURIComponent(id)}`);
  },

  // ---------- Gaps ----------
  listGaps(
    filters: {
      category?: string;
      min_opportunity_score?: number;
      priority?: "HIGH" | "MEDIUM" | "LOW";
      page?: number;
      limit?: number;
    } = {},
  ): Promise<PaginatedResponse<Gap>> {
    return request(`/api/gaps${buildQuery(filters)}`);
  },
  getGap(id: string): Promise<Gap> {
    return request(`/api/gaps/${encodeURIComponent(id)}`);
  },

  // ---------- Trends & Categories ----------
  listTrends(
    filters: { category?: string; weeks_back?: number } = {},
  ): Promise<{ items: Trend[]; heatmap: Record<string, Record<string, number>> }> {
    return request(`/api/trends${buildQuery(filters)}`);
  },
  listCategories(): Promise<CategorySummary[]> {
    return request(`/api/categories`);
  },

  // ---------- Analyze ----------
  triggerAnalysis(category: string, force_refresh = false): Promise<{ task_id: string; status: string }> {
    return request("/api/analyze", {
      method: "POST",
      body: JSON.stringify({ category, force_refresh }),
    });
  },
  getTaskStatus(taskId: string): Promise<Record<string, unknown>> {
    return request(`/api/analyze/${encodeURIComponent(taskId)}`);
  },

  // ---------- Health ----------
  health(): Promise<{
    status: string;
    ollama_available: boolean;
    db_connected: boolean;
    products_count: number;
  }> {
    return request(`/api/health`);
  },
};

/** Stream the `/api/generate-idea` SSE endpoint, calling onToken per chunk. */
export async function streamIdea(
  payload: { gap_id?: string; prompt?: string },
  onToken: (text: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/generate-idea`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
  if (!res.ok || !res.body) {
    throw new ApiError(res.status, `Stream failed: ${res.statusText}`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split("\n\n");
    buffer = frames.pop() || "";
    for (const frame of frames) {
      const line = frame.trim();
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") return;
      try {
        const parsed = JSON.parse(data) as { text?: string };
        if (parsed.text) onToken(parsed.text);
      } catch {
        // ignore malformed frames
      }
    }
  }
}

export { ApiError, BASE_URL };
