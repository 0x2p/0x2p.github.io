import type { Language, Project } from './schema'
export * from './schema'
const modules = import.meta.glob<{ default: Project }>('./projects/*.ts', { eager: true })
export const projects = Object.values(modules).map(m => m.default)
export const updates = projects.flatMap(project =>
  project.updates.map(entry => ({ ...entry, project }))
).sort((a, b) => b.date.localeCompare(a.date))

export function formatDate(date: string, lang: Language) {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  }).format(new Date(date))
}
export const home = (lang: Language) => lang === 'ar' ? '/' : '/en/'


