// ─── Auth ───────────────────────────────────────────────
export interface LoginPayload {
  username: string
  password: string
}

export interface RegisterPayload {
  username: string
  password: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

// ─── User ────────────────────────────────────────────────
export interface User {
  id: number
  username: string
  email?: string | null
  phone?: string | null
  address?: string | null
  birthday?: string | null
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null
  createdAt: string
  updatedAt: string
}

// ─── Landing Page ────────────────────────────────────────
export type PageStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'

export interface LandingPage {
  id: number
  userId: number
  title: string
  slug: string
  description?: string | null
  status: PageStatus
  publishedAt?: string | null
  createdAt: string
  updatedAt: string
  sections?: Section[]
  seoMeta?: SeoMeta | null
}

// ─── Section ─────────────────────────────────────────────
export type SectionType =
  | 'hero' | 'text' | 'image' | 'video' | 'form' | 'cta'
  | 'testimonial' | 'pricing' | 'faq' | 'countdown'
  | 'features' | 'banner' | 'gallery' | 'contact' | 'custom'

export interface Section {
  id: number
  landingPageId: number
  type: SectionType
  sortOrder: number
  config: Record<string, unknown>
  isVisible: boolean
  createdAt: string
  updatedAt: string
}

// ─── SEO ─────────────────────────────────────────────────
export interface SeoMeta {
  id: number
  landingPageId: number
  title?: string | null
  description?: string | null
  ogImage?: string | null
  createdAt: string
  updatedAt: string
}

// ─── Lead ────────────────────────────────────────────────
export interface Lead {
  id: number
  landingPageId: number
  name?: string | null
  email?: string | null
  phone?: string | null
  utmSource?: string | null
  utmMedium?: string | null
  utmCampaign?: string | null
  extra?: Record<string, unknown> | null
  createdAt: string
}

export interface LeadListResult {
  total: number
  page: number
  pageSize: number
  items: Lead[]
}

// ─── PageStat ─────────────────────────────────────────────
export interface PageStat {
  id: number
  landingPageId: number
  date: string
  pv: number
  uv: number
  formSubmits: number
}

// ─── Template ─────────────────────────────────────────────
export interface Template {
  id: number
  name: string
  category: string
  thumbnail?: string | null
  createdAt: string
  config?: unknown
}

// ─── API Response ─────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}
