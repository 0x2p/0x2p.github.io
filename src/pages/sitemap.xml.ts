import { projects } from '../data/projects'
import type { APIRoute } from 'astro'

export const GET: APIRoute = ({ site }) => {
  const paths = ['', 'en/'].flatMap(root => [
    root, ...projects.map(p => root + p.slug + '/')
  ])
  const items = paths.map(path => '<url><loc>' + new URL(path, site).href + '</loc></url>')
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    items.join('\n') + '</urlset>', { headers: { 'Content-Type': 'application/xml' } })
}
