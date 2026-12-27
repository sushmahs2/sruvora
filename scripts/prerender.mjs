// Runs after `vite build` (see .github/workflows/vite-pages.yml).
//
// Why: the site is a single-page app on GitHub Pages. Without this, /about, /services, /projects and
// /contact are not real files, so GitHub answers them with HTTP 404 (and the same home-page <head>),
// and Google will not index them. Here every route gets its own real file with its own
// <title>, description and canonical URL, so each page is served with HTTP 200 and can be indexed.
//
// To add a page: add it to ROUTES below AND to the <Routes> in src/App.tsx.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE = 'https://sruvora.com'
const DIST = fileURLToPath(new URL('../dist/', import.meta.url))
const LASTMOD = new Date().toISOString().slice(0, 10)

const ROUTES = [
  {
    path: 'about',
    title: 'About Sruvora Infratech Pvt Ltd | Leadership, Quality & Compliance',
    description:
      'Meet the leadership of Sruvora Infratech Pvt Ltd and read our quality policy, environmental policy and statutory registrations. Construction and landscaping from Bangalore, Karnataka.',
  },
  {
    path: 'services',
    title: 'Construction & Landscaping Services in Bangalore | Sruvora Infratech',
    description:
      'Civil and residential construction, site infrastructure, hardscape and paving, softscape landscaping, irrigation and drainage, water features, decking and tree transplantation by Sruvora Infratech, Bangalore.',
  },
  {
    path: 'projects',
    title: 'Our Projects | Sruvora Infratech Pvt Ltd',
    description:
      'Explore the types of construction, infrastructure and landscape projects Sruvora Infratech Pvt Ltd undertakes across Karnataka.',
  },
  {
    path: 'contact',
    title: 'Contact Sruvora Infratech Pvt Ltd | Bangalore Construction & Landscaping',
    description:
      'Contact Sruvora Infratech Pvt Ltd in Bangalore for project scoping, site feasibility audits and BOQ estimates. Call +91 81520 45061 or send an enquiry online.',
  },
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Replace exactly one tag; fail the build loudly if index.html changed and a tag can no longer be found,
// instead of silently shipping pages that all share the home page's title and canonical.
function swap(html, label, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`prerender: could not find ${label} in dist/index.html`)
  return html.replace(pattern, () => replacement)
}

const base = readFileSync(join(DIST, 'index.html'), 'utf8')

for (const r of ROUTES) {
  const url = `${SITE}/${r.path}/`
  let html = base
  html = swap(html, '<title>', /<title>[\s\S]*?<\/title>/, `<title>${esc(r.title)}</title>`)
  html = swap(html, 'meta description', /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(r.description)}" />`)
  html = swap(html, 'canonical', /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`)
  html = swap(html, 'og:title', /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(r.title)}" />`)
  html = swap(html, 'og:description', /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(r.description)}" />`)
  html = swap(html, 'og:url', /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`)
  html = swap(html, 'twitter:title', /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${esc(r.title)}" />`)
  html = swap(html, 'twitter:description', /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${esc(r.description)}" />`)

  mkdirSync(join(DIST, r.path), { recursive: true })
  writeFileSync(join(DIST, r.path, 'index.html'), html)
  console.log(`prerender: dist/${r.path}/index.html  ->  ${url}`)
}

// Sitemap generated from the same list, so it can never drift from the real pages.
const urls = [`${SITE}/`, ...ROUTES.map((r) => `${SITE}/${r.path}/`)]
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n  </url>`).join('\n') +
  `\n</urlset>\n`
writeFileSync(join(DIST, 'sitemap.xml'), sitemap)
console.log(`prerender: dist/sitemap.xml (${urls.length} URLs)`)
