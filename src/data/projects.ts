import syncedProjectsJson from './synced/projects.json'

export type ProjectStatus = 'Production' | 'Active' | 'Beta' | 'Research'

export type Project = {
  slug: string
  code: string
  title: string
  version: string
  status: ProjectStatus
  summary: string
  tags: string[]
  category: 'Intelligence' | 'Tools' | 'Infrastructure' | 'Data'
  accent: string
  glyph: 'spark' | 'convert' | 'orbit' | 'signal' | 'lens' | 'keyboard' | 'cadence' | 'radar' | 'rl' | 'calendar' | 'showcase' | 'api' | 'report' | 'retention' | 'pulse' | 'graph'
  repoUrl?: string
  liveUrl?: string
}

export const portalConfig = {
  brandName: 'KAMAL',
  brandDivision: '/ DOCS',
  indexTag: 'DOCS / INDEX',
  revisionTag: 'PORTAL — v1.0',
  heroKicker: 'ENGINEERING KNOWLEDGE BASE',
  heroTitleTop: 'Systems, clearly',
  heroTitleAccent: 'documented.',
  heroDescription:
    'Technical references, architecture guides, and operational documentation across active AI, data, and desktop engineering projects.',
  directoryTitle: 'PROJECT DIRECTORY',
  footerLabel: 'MUHAMMAD KAMAL / ENGINEERING DOCUMENTATION PORTAL',
  footerStatus: 'GITHUB PAGES & VERCEL READY',
} as const

export const manualProjects: Project[] = [
  {
    slug: 'ascend-ai',
    code: 'A-03',
    title: 'Ascend AI',
    version: 'v3.0',
    status: 'Production',
    summary:
      'Async AI career and scholarship studio with deterministic Track-Aware Rubric v2 scoring, 518 curated startup grants, an owner Faculty Bank, and 11 SSE-streamed capabilities.',
    tags: ['FastAPI', 'React 19', 'Groq', 'Redis/RQ', 'SQLite'],
    category: 'Intelligence',
    accent: '#ff5c35',
    glyph: 'spark',
    repoUrl: 'https://github.com/kamal-hq/ascend-ai',
    liveUrl: 'https://ascend-ai-sandy.vercel.app/',
  },
  {
    slug: 'ai-call-agent',
    code: 'V-02',
    title: 'AI Call Agent',
    version: 'v2.0.0',
    status: 'Production',
    summary:
      'Hybrid Realtime + TwiML AI phone receptionist and VoxDesk voice operations console with neural edge-tts audio, echo-gated browser softphone, free-first + paid LLM tool calling, 8 scheduling/KB tools, and Java booking-engine integration.',
    tags: ['FastAPI', 'Twilio Voice', 'WebSockets', 'edge-tts', 'React 19'],
    category: 'Intelligence',
    accent: '#38bdf8',
    glyph: 'signal',
    repoUrl: 'https://github.com/kamal-hq/ai-call-agent',
    liveUrl: 'https://kamal-ai-call-agent.vercel.app/',
  },
  {
    slug: 'deskconvert',
    code: 'D-02',
    title: 'DeskConvert',
    version: 'v2.0.1',
    status: 'Production',
    summary:
      'Privacy-first local PDF and image studio running 100% client-side in the browser via WebAssembly and as a deadlock-free, SHA-256/smoke-gated Windows desktop app.',
    tags: ['React 19', 'TypeScript', 'WASM', 'PyMuPDF', 'WebView2'],
    category: 'Tools',
    accent: '#2b6dff',
    glyph: 'convert',
    repoUrl: 'https://github.com/kamal-hq/DeskConvert',
    liveUrl: 'https://desk-convert.vercel.app/',
  },
  {
    slug: 'adlens-pk',
    code: 'L-02',
    title: 'AdLens PK',
    version: 'v2.0.0',
    status: 'Production',
    summary:
      'Zero-garbage longitudinal Pakistani Meta Ad Library intelligence engine rotating 112 search seeds with COD/WhatsApp tracking, single-owner cookie auth, and fail-closed Gemini budgets.',
    tags: ['Playwright', 'Supabase', 'React 19', 'Vercel API', 'Gemini 2.5'],
    category: 'Data',
    accent: '#e89422',
    glyph: 'lens',
    repoUrl: 'https://github.com/kamal-hq/adlens-pk',
    liveUrl: 'https://adlens-pk.vercel.app/',
  },
  {
    slug: 'typesimulator',
    code: 'T-02',
    title: 'TypeSimulator',
    version: 'v2.0.2',
    status: 'Production',
    summary:
      'OS-level humanized keystroke automation studio for Windows with native dark chrome, log-normal cadence, QWERTY typo simulation, Win32 Focus Guard, and an interactive browser sandbox.',
    tags: ['Python 3.10+', 'PyWebView', 'Win32 ctypes', 'React 19', 'pynput'],
    category: 'Tools',
    accent: '#06b6d4',
    glyph: 'keyboard',
    repoUrl: 'https://github.com/kamal-hq/TypeSimulator',
    liveUrl: 'https://type-simulator.vercel.app/',
  },
  {
    slug: 'cadence',
    code: 'C-01',
    title: 'Cadence',
    version: 'v1.0.0',
    status: 'Production',
    summary:
      'Full-stack personal productivity, @dnd-kit Kanban, analytics, and calendar-scheduling web app with multi-schema Supabase RLS, zero-persistence Guest Mode, schema-scoped deletion, and Google Calendar 2-way sync.',
    tags: ['Next.js 15', 'React 19', 'Supabase RLS', '@dnd-kit', 'Google Calendar'],
    category: 'Tools',
    accent: '#2c99d6',
    glyph: 'cadence',
    repoUrl: 'https://github.com/kamal-hq/cadence',
    liveUrl: 'https://kamal-cadence.vercel.app/',
  },
  {
    slug: 'prospectiq',
    code: 'P-03',
    title: 'ProspectIQ',
    version: 'v3.0.0',
    status: 'Production',
    summary:
      'Automated B2B prospecting engine with dual-key SerpApi EDF failover, 3x/day paced cron across US & 24 UK/Europe metros, adaptive niche discovery, and real-time Supabase cloud dashboards.',
    tags: ['Python 3.12', 'curl_cffi', 'Supabase Realtime', 'React 19', 'GitHub Actions'],
    category: 'Data',
    accent: '#6366f1',
    glyph: 'radar',
    repoUrl: 'https://github.com/kamal-hq/prospectiq',
    liveUrl: 'https://kamal-prospectiq.vercel.app/',
  },
  {
    slug: 'rl-gridworld-qlearning',
    code: 'R-01',
    title: 'Grid World RL Studio',
    version: 'v0.2.0',
    status: 'Production',
    summary:
      'Modular tabular Reinforcement Learning suite (Q-Learning, SARSA, Double Q-Learning) for configurable 2D Grid Worlds with hazards, portals, and slip noise—paired with a live React + TypeScript browser lab.',
    tags: ['Python 3.10+', 'NumPy', 'Q-Learning/SARSA', 'React 19', 'TypeScript'],
    category: 'Intelligence',
    accent: '#84cc16',
    glyph: 'rl',
    repoUrl: 'https://github.com/kamal-hq/rl-gridworld-qlearning',
    liveUrl: 'https://rl-gridworld-qlearning.vercel.app/',
  },
  {
    slug: 'booking-engine',
    code: 'B-01',
    title: 'Booking Engine',
    version: 'v1.0.0',
    status: 'Production',
    summary:
      'Config-driven zero-dependency Java 17 booking & scheduling engine (JDK HttpServer REST API, atomic JSON Store, Swing UI, CLI reports) paired with a dual-mode React 19 + TypeScript dashboard.',
    tags: ['Java 17', 'JDK HttpServer', 'React 19', 'TypeScript', 'JSON Store'],
    category: 'Infrastructure',
    accent: '#14b8a6',
    glyph: 'calendar',
    repoUrl: 'https://github.com/kamal-hq/booking-engine',
    liveUrl: 'https://kamal-booking-engine.vercel.app/',
  },
  {
    slug: 'frontend-showcase',
    code: 'F-01',
    title: 'Front-End Showcase',
    version: 'v1.0.0',
    status: 'Production',
    summary:
      'React 19 + TypeScript portfolio gallery hosting 15 self-contained vanilla HTML/CSS/JS games, apps, and layouts with a responsive iframe live previewer, 9 study notes, and a Python case-sensitive link verifier.',
    tags: ['React 19', 'TypeScript', 'Vite 8', 'Canvas 2D', 'Python CI'],
    category: 'Tools',
    accent: '#f97316',
    glyph: 'showcase',
    repoUrl: 'https://github.com/kamal-hq/frontend-showcase',
    liveUrl: 'https://kamal-frontend-showcase.vercel.app/',
  },
  {
    slug: 'fin-data-api',
    code: 'F-02',
    title: 'Financial Data API',
    version: 'v1.0.0',
    status: 'Production',
    summary:
      'Secured, strictly read-only FastAPI cloud service on Render serving synced SEC XBRL peer financials & TTM ratios plus 13F convergence contract fixtures, backed by SHA-256 hashed API keys, sliding-window rate limits, and Power Query BI connectors.',
    tags: ['FastAPI', 'SQLite RO', 'Docker', 'Render', 'Power Query'],
    category: 'Infrastructure',
    accent: '#0ea5e9',
    glyph: 'api',
    repoUrl: 'https://github.com/kamal-hq/fin_data_api',
    liveUrl: 'https://fin-data-api.onrender.com/docs',
  },
  {
    slug: 'nabz',
    code: 'N-01',
    title: 'Nabz',
    version: 'v0.1.0',
    status: 'Production',
    summary:
      'Open Pakistan PSX market-intelligence toolkit with polite EOD ingestion across KSE-30 (37,296 rows), a config-driven 4-pillar 0–100 financial-health score, validated <=150-word daily WhatsApp briefs, a 51-page Vercel static site, and a 12-month GTM KPI model.',
    tags: ['Python 3.12', 'SQLite', 'PSX EOD', 'Jinja2', 'Vercel'],
    category: 'Data',
    accent: '#cb382f',
    glyph: 'pulse',
    repoUrl: 'https://github.com/kamal-hq/nabz',
    liveUrl: 'https://mfknbs-nabz.vercel.app',
  },
  {
    slug: 'sec-13f-analyzer',
    code: 'S-01',
    title: 'SEC 13F Analyzer',
    version: 'v1.1.0',
    status: 'Production',
    summary:
      'Quantitative 5-layer SEC Form 13F pipeline tracking institutional Smart Money Convergence buying signals across top hedge funds and discretionary managers.',
    tags: ['Python', 'SQLite', 'pandas', 'SEC EDGAR', 'Power BI'],
    category: 'Data',
    accent: '#00a981',
    glyph: 'signal',
    repoUrl: 'https://github.com/kamal-hq/sec_13f_analyzer',
  },
  {
    slug: 'sec-13f-autopilot',
    code: 'S-02',
    title: 'SEC 13F Autopilot',
    version: 'v0.1.0',
    status: 'Active',
    summary:
      'Human-approved, one-click quarterly SEC 13F-HR update pipeline with consecutive multi-period stock-split handling, deterministic fact grounding, R1–R9 offline validation, and PR review gates.',
    tags: ['Python 3.11+', 'Google GenAI', 'SEC EDGAR', 'SQLite', 'CI/CD'],
    category: 'Infrastructure',
    accent: '#7b61ff',
    glyph: 'orbit',
    repoUrl: 'https://github.com/kamal-hq/sec_13f_autopilot',
  },
  {
    slug: 'fin-report-pipeline',
    code: 'F-03',
    title: 'Financial Report Pipeline',
    version: 'v1.0.0',
    status: 'Production',
    summary:
      'End-to-end FP&A automation pipeline ingesting SEC EDGAR XBRL filings for 5 Consumer Staples peers across 23 quarters (2021-Q1 to 2026-Q3) into a validated SQLite star schema, with held-out forecast backtesting, live-formula Excel/PDF packs, and R1–R8 audited commentary.',
    tags: ['Python 3.11+', 'SEC XBRL', 'SQLite', 'openpyxl', 'ReportLab'],
    category: 'Data',
    accent: '#10b981',
    glyph: 'report',
    repoUrl: 'https://github.com/kamal-hq/fin_report_pipeline',
  },
  {
    slug: 'retention-roi-analytics',
    code: 'R-02',
    title: 'Retention & ROI Analytics',
    version: 'v1.0.0',
    status: 'Production',
    summary:
      'Reconciled SQLite star-schema warehouse (99,441 orders, 93,358 unique customers, R$ 13.22M revenue), cohort/RFM/Logit churn analytics, campaign ROI & sensitivity simulator, and a 179.5 KB aggregated 3-page Power BI executive model on the Olist e-commerce dataset.',
    tags: ['SQLite', 'SQL', 'statsmodels', 'openpyxl', 'Power BI'],
    category: 'Data',
    accent: '#ec4899',
    glyph: 'retention',
    repoUrl: 'https://github.com/kamal-hq/retention_roi_analytics',
  },
  {
    slug: 'crawlrank-studio',
    code: 'C-02',
    title: 'CrawlRank Studio',
    version: 'v1.0.0',
    status: 'Production',
    summary:
      'Interactive full-stack PageRank, Technical SEO, Knowledge Graph, and OpenGeo ETL learning studio (FastAPI + SQLite WAL + D3 v7 + Leaflet 1.9.4) with iteration scrubbing, dangling-sink toggle, What-If link sandbox, polite BFS crawler, and 271 seeded universities.',
    tags: ['FastAPI', 'D3 v7', 'Leaflet', 'SQLite WAL', 'PageRank'],
    category: 'Tools',
    accent: '#a855f7',
    glyph: 'graph',
    repoUrl: 'https://github.com/kamal-hq/crawlrank-studio',
    liveUrl: 'https://crawlrank-studio.onrender.com/',
  },
]

const syncedProjects = syncedProjectsJson as Project[]

function mergeProjects(manual: Project[], synced: Project[]): Project[] {
  const syncedBySlug = new Map(synced.map((item) => [item.slug, item]))
  const seen = new Set<string>()
  const merged: Project[] = []

  for (const item of manual) {
    seen.add(item.slug)
    const syncedMatch = syncedBySlug.get(item.slug)
    merged.push({
      ...item,
      repoUrl: item.repoUrl ?? syncedMatch?.repoUrl,
      liveUrl: item.liveUrl ?? syncedMatch?.liveUrl,
    })
  }

  for (const item of synced) {
    if (!seen.has(item.slug)) {
      merged.push(item)
    }
  }

  return merged
}

export const projects: Project[] = mergeProjects(manualProjects, syncedProjects)

export const categories = ['All systems', 'Intelligence', 'Tools', 'Infrastructure', 'Data'] as const
