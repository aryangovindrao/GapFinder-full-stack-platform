export interface Product {
  id: string;
  name: string;
  tagline: string;
  category: string;
  upvotes: number;
  sentiment_score: number;
  launch_date: string;
  comments_count: number;
  description?: string | null;
  maker_name?: string | null;
  ph_url?: string | null;
  thumbnail_url?: string | null;
}

export interface Comment {
  id: string;
  product_id: string;
  body: string;
  author?: string | null;
  upvotes: number;
  sentiment?: number | null;
  keywords?: string[] | null;
  created_at: string;
}

export interface ProductDetail extends Product {
  comments: Comment[];
  associated_gap_ids: string[];
}

export interface Gap {
  id: string;
  title: string;
  category: string;
  complaint_frequency: number;
  opportunity_score: number;
  example_products: string[];
  ai_recommendation: string;
  description?: string | null;
  example_complaints?: string[] | null;
  created_at?: string;
  updated_at?: string;
}

export interface Trend {
  category: string;
  date: string;
  launch_count: number;
  gap_count: number;
  saturation: number;
}

export interface CategorySummary {
  category: string;
  product_count: number;
  gap_count: number;
  avg_saturation_score: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface SavedIdea {
  id: string;
  title: string;
  body: string;
  gap_id?: string;
  prompt?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  level: "info" | "success" | "warning" | "error";
  read: boolean;
  created_at: string;
}

export interface ProductFilters {
  category?: string;
  search?: string;
  min_upvotes?: number;
  sentiment?: "pos" | "neg" | "mixed";
  date_from?: string;
  date_to?: string;
}

export type SeverityLevel = "HIGH" | "MEDIUM" | "LOW";

export function severityForScore(score: number): SeverityLevel {
  if (score >= 70) return "HIGH";
  if (score >= 40) return "MEDIUM";
  return "LOW";
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  created_at: string;
}
