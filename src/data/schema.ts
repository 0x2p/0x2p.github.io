export type Language = 'ar' | 'en'
export function copy(ar: string, en: string) { return { ar, en } }
type Text = ReturnType<typeof copy>
export const profile = 'https://github.com/0x2p'
export interface Project {
  slug: string
  emblem: string
  signature: string
  color: string
  name: Text
  repo: string
  accent: string
  platform: Text
  type: 'windows' | 'web'
  summary: Text
  description: Text
  action: { label: Text; url: string }
  note: Text
  features: { title: Text; body: Text }[]
  images: Text[]
  /** Initial horizontal focus of the full-size screenshot, measured from the left. */
  focus?: Record<Language, number>
  updates: { date: string; version?: string; title: Text; body: Text; url: string }[]
  archive: string
}


