import type { ProjectDocumentation } from '../docs'

export const frontendShowcaseDocs: ProjectDocumentation = {
  slug: 'frontend-showcase',
  updatedLabel: 'RELEASE v1.0.0',
  pages: [
    {
      id: 'introduction',
      label: 'Portal Architecture & Catalog',
      group: 'Getting Started',
      categoryLabel: 'GETTING STARTED',
      readTime: '6 MIN READ',
      title: 'Front-End Showcase',
      subtitle: 'Curated Vanilla HTML/CSS/JS Gallery & Study Notes Portal (v1.0)',
      lead: 'A React 19 + TypeScript + Vite 8 portfolio gallery organizing 15 self-contained HTML, CSS, and vanilla JavaScript games, interactive apps, UI components, landing pages, and layouts alongside 9 cleaned study notes—all previewable live inside a responsive sandboxed iframe modal.',
      sections: [
        {
          id: 'portal-topology',
          title: 'Zero-duplication static hosting architecture',
          blocks: [
            {
              type: 'callout',
              variant: 'note',
              title: 'LIVE DEPLOYMENT',
              text: 'Explore all 15 live previews and 9 study guides directly on Vercel at https://kamal-frontend-showcase.vercel.app/.',
            },
            {
              type: 'principles',
              items: [
                {
                  num: '01',
                  title: 'Zero-Duplication Public Serving',
                  body: 'All 15 static builds and 9 study guides reside in web/public/projects/ and web/public/notes/, served untouched in dev and copied verbatim into web/dist/.',
                },
                {
                  num: '02',
                  title: 'Sandboxed Responsive Previewer',
                  body: 'Every project launches inside a same-origin iframe modal with Desktop (100%), Tablet (768px), and Mobile (390px) frames, reload, and standalone tab launch.',
                },
                {
                  num: '03',
                  title: 'Case-Sensitive Asset Link Guard',
                  body: 'tools/check_links.py validates exact filesystem casing across HTML/CSS/JS references so Windows-authored projects never 404 on Linux Vercel hosts.',
                },
              ],
            },
            {
              type: 'table',
              columns: ['SUBSYSTEM', 'LOCATION', 'TECH STACK', 'RESPONSIBILITY'],
              rows: [
                ['Portal Shell & Orb', 'web/src/App.tsx, index.css', 'React 19, TypeScript, Canvas 2D, Lucide', 'Interactive 220-particle hero orb, gallery filtering/sorting, random launcher, iframe modal, notes reader'],
                ['Typed Manifests', 'web/src/data/{projects.json,notes.ts,site.ts}', 'JSON, TypeScript', '15 curated project definitions (categories, tags, years, featured flags) and 9 note descriptors'],
                ['Static Builds', 'web/public/projects/<cat>/<slug>/', 'HTML5, CSS3, Vanilla JS', 'Self-contained games, JS apps, UI components, landing pages, and CSS layouts with local assets/'],
                ['Study Notes Archive', 'web/public/notes/', 'Text (.txt) + HTML/CSS template', '9 cleaned reference cheat sheets plus boilerplate-website/index-Boiler.html'],
                ['Link Verifier CLI', 'tools/check_links.py, known_gaps.json', 'Python 3', 'Manifest check, note check, exact-case path verification, and migrated asset regression guard'],
                ['Hosting & Headers', 'vercel.json, web/vercel.json', 'Vercel Static + CSP', 'Zero-setup Vite deploy with HSTS, X-Frame-Options: SAMEORIGIN, and scoped Content-Security-Policy'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'catalog-and-preview',
      label: '15 Curated Apps & Preview Modal',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'Front-End Showcase',
      subtitle: 'Complete Project Catalog, Canvas Orb & Live Iframe Preview',
      lead: 'Verified inventory of all 15 projects in web/src/data/projects.json alongside the ParticleOrb animation and responsive preview UX.',
      sections: [
        {
          id: 'curated-inventory',
          title: '15 curated projects across 5 categories (web/src/data/projects.json)',
          blocks: [
            {
              type: 'table',
              columns: ['CATEGORY', 'COUNT', 'PROJECTS & HIGHLIGHTS'],
              rows: [
                ['Games', '4', 'Fighting Game (2P/AI pixel-art Canvas arena), Tic-Tac-Toe, Rock Paper Scissors, Number Guessing Game (proximity radar & best-score storage)'],
                ['JS Apps', '5', 'JS Playground & Eloquent Lab, Currency Converter (flags + offline fallback), Clash of Clans Unit Cards, Dark / Light Mode Studio, Calculator'],
                ['UI Components', '2', 'Interactive Solar System (8 planets, Moon, asteroid belt, speed/orbit controls), Auth UI Studio (4 switchable themes)'],
                ['Landing Pages', '2', 'E-Commerce Storefront (multi-section retail homepage clone), 404 Error Page (animated illustration)'],
                ['Layouts', '2', 'Classic CSS Page Layouts (fixed, liquid, HTML5 semantic, gallery studies), Color Palette Reference'],
              ],
            },
          ],
        },
        {
          id: 'orb-and-modal',
          title: 'Interactive ParticleOrb & responsive preview modal (web/src/App.tsx)',
          blocks: [
            {
              type: 'list',
              items: [
                { title: 'ParticleOrb (220-Particle Canvas 2D)', detail: 'Renders dual tilted cyan (#4eb5ff) and amber (#ff9a3c) orbital ellipses with pointer parallax and twinkle halos, honoring prefers-reduced-motion automatically.' },
                { title: 'Live Preview Modal', detail: 'Embeds /projects/<cat>/<slug>/<entry> inside a same-origin iframe with Desktop (100%), Tablet (768px), and Mobile (390px) viewport switches, reload button, Open ↗ standalone tab link, and Escape/backdrop dismissal.' },
                { title: 'Discovery Controls', detail: 'Combines instant search (title/tag/description), 5 category pills with counts, quick-tag filters, custom sort dropdown (Featured first, Newest, A–Z), and a random project launcher.' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'notes-and-link-guard',
      label: 'Notes Reader & Link Verifier',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'Front-End Showcase',
      subtitle: 'Lazy Study Notes Reader & Case-Sensitive Python Link Guard',
      lead: 'How the portal serves 9 cleaned study guides on demand and guarantees zero broken asset references across Windows and Linux filesystems.',
      sections: [
        {
          id: 'study-notes',
          title: '9 cleaned study notes (web/src/data/notes.ts)',
          blocks: [
            {
              type: 'paragraph',
              text: 'The Study Notes reader lazily fetches .txt files from /notes/ into an in-memory cache, rendering section-jump pills, inline term badges, live search, clipboard copy, .txt file downloads, and a direct link to /notes/boilerplate-website/index-Boiler.html.',
            },
            {
              type: 'table',
              columns: ['NOTE ID', 'TITLE', 'FILENAME'],
              rows: [
                ['html-elements / html-attributes', 'HTML Elements & Attributes Cheat Sheets', 'html-elements-cheat-sheet.txt, html-attributes-cheat-sheet.txt'],
                ['css-cheat / css-properties / css-notes', 'CSS Cheat Sheets & Reference Notes', 'css-cheat-sheet.txt, css-properties-cheat-sheet.txt, css-notes.txt'],
                ['javascript-notes / js-cheat', 'JavaScript Notes & Cheat Sheet', 'javascript-notes.txt, js-cheat-sheet.txt'],
                ['web-python-cheat / boilerplate-links', 'Cross-Stack Cheat Sheet & CDN Links', 'html-css-js-python-cheat-sheet.txt, boilerplate-and-links.txt'],
              ],
            },
          ],
        },
        {
          id: 'link-verifier',
          title: 'Exact-case filesystem link verifier (tools/check_links.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Because Windows NTFS is case-insensitive while Vercel runs on case-sensitive Linux containers, tools/check_links.py walks every segment of every referenced src, href, and CSS url(...) path against actual directory entries via _exact_case_exists(), and blocks baselining broken migrated assets/ paths in tools/known_gaps.json:',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'tools/check_links.py',
              code: `def _exact_case_exists(base_dir: Path, rel_ref: str) -> bool:\n    """Verify each path segment matches exact filesystem casing (catches Windows/Linux mismatches)."""\n    cur = base_dir.resolve()\n    for part in Path(rel_ref).parts:\n        if part in (".", ""):\n            continue\n        if part == "..":\n            cur = cur.parent\n            continue\n        if not cur.is_dir():\n            return False\n        names = {child.name for child in cur.iterdir()}\n        if part not in names:\n            return False\n        cur = cur / part\n    return cur.exists()`,
            },
          ],
        },
      ],
    },
    {
      id: 'security-and-deploy',
      label: 'CSP Headers, Legal & Commands',
      group: 'Reference',
      categoryLabel: 'REFERENCE',
      readTime: '5 MIN READ',
      title: 'Front-End Showcase',
      subtitle: 'Scoped Content-Security-Policy & Verification Commands',
      lead: 'Security headers configured in vercel.json, compliance modal coverage, and local verification commands.',
      badge: '15 Apps',
      sections: [
        {
          id: 'csp-and-build',
          title: 'Scoped Vercel CSP headers & local commands',
          blocks: [
            {
              type: 'paragraph',
              text: 'vercel.json enforces HSTS, X-Content-Type-Options: nosniff, X-Frame-Options: SAMEORIGIN, Referrer-Policy, Permissions-Policy, and a strict Content-Security-Policy across the portal. Only /projects/js-apps/(.*) adds unsafe-eval so the interactive JS Playground & Eloquent Lab can evaluate user snippets inside its sandboxed preview without weakening CSP on the main gallery or other categories. LegalModal.tsx provides Privacy Policy and Terms of Service notices.',
            },
            {
              type: 'code',
              language: 'bash',
              filename: 'Verification & Local Build Commands',
              code: `# 1. Verify all 15 manifest entries, 9 study notes, case sensitivity & asset links\npython tools/check_links.py\n\n# 2. Run local Vite dev server\ncd web && npm install && npm run dev\n\n# 3. Typecheck and produce Vercel static bundle (web/dist)\ncd web && npm run build`,
            },
          ],
        },
      ],
    },
  ],
}
