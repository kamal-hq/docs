import type { ProjectDocumentation } from '../docs'

export const crawlRankStudioDocs: ProjectDocumentation = {
  slug: 'crawlrank-studio',
  updatedLabel: 'RELEASE v1.0.0',
  pages: [
    {
      id: 'overview',
      label: 'Architecture & Learning Labs',
      group: 'Getting Started',
      categoryLabel: 'GETTING STARTED',
      readTime: '6 MIN READ',
      title: 'CrawlRank Studio',
      subtitle: 'Interactive PageRank, Technical SEO & OpenGeo ETL Studio',
      lead: 'A full-stack Python platform (FastAPI + SQLite WAL + vanilla JS with D3 v7 & Leaflet 1.9.4, zero Node build step) re-engineering PY4E PageRank and OpenGeo coursework into an interactive graph-ranking, SEO auditing, and geospatial ETL learning lab.',
      sections: [
        {
          id: 'evolution-and-labs',
          title: 'Core learning labs & coursework evolution',
          blocks: [
            {
              type: 'paragraph',
              text: 'CrawlRank Studio upgrades blocking urllib spiders, d3.v2 force layouts, and static geocoding scripts into a modular web application with polite httpx + robots.txt crawling, explainable PageRank math, What-If link simulation, topic-clustered knowledge graphs, and cache-first OpenStreetMap Nominatim ETL—leaving original coursework files untouched.',
            },
            {
              type: 'principles',
              items: [
                {
                  num: '01',
                  title: 'Interactive PageRank Lab',
                  body: 'Iteration scrubber (0 -> convergence), damping slider (0.50–0.95), dangling-sink leak toggle, exact donor breakdowns, and live What-If link/node sandbox.',
                },
                {
                  num: '02',
                  title: 'Explainable SEO Auditor',
                  body: 'BFS click-depth calculator plus an 8-check transparent rubric starting at 100 with plain-English deductions and JSON, CSV, and Markdown exports.',
                },
                {
                  num: '03',
                  title: 'Cache-First OpenGeo ETL',
                  body: 'Pre-seeded with 271 valid universities across 64 countries (spotlighting University of Sargodha) and SQLite-first Nominatim lookups logging latency telemetry.',
                },
              ],
            },
          ],
        },
        {
          id: 'schema-and-datasets',
          title: 'SQLite WAL schema & built-in datasets',
          blocks: [
            {
              type: 'table',
              columns: ['TABLE / DATASET', 'ROLE', 'DETAILS'],
              rows: [
                ['crawls', 'Schema', 'Crawl runs (id, slug UK, name, start_url, source_type: demo | capstone_archive | live_crawl).'],
                ['pages', 'Schema', 'URL, status_code, title, meta_description, h1_text, h1_count, word_count, depth, error.'],
                ['links', 'Schema', 'Directed internal edges (from_page_id, to_page_id, anchor_text) per crawl.'],
                ['geo_locations', 'Schema', '271 seeded universities (opengeo_seed) + custom live_nominatim records; is_featured spotlight flag.'],
                ['geo_events', 'Schema', 'ETL telemetry recording cache_hit, api_fetch, not_found, or error with latency_ms.'],
                ['seo-academy-demo', 'Built-in Dataset', '12-page training graph featuring pillar pages, orphan, dead-end sink, 404, duplicate titles, thin content, and depth 4.'],
                ['historicalpoint-archive', 'Built-in Dataset', 'Read-only 2025 PY4E capstone import (138 fetched + 4 error pages, no HTML blobs -> DB < 1 MB).'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'pagerank-and-whatif',
      label: 'PageRank & What-If Lab',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '7 MIN READ',
      title: 'CrawlRank Studio',
      subtitle: 'Iterative PageRank Engine, Rank Leak & Donor Math',
      lead: 'Walkthrough of src/crawlrank/pagerank.py: pure-Python power iteration with full snapshot history, dangling-node redistribution toggle, per-node equity donor breakdowns, and What-If link simulations.',
      sections: [
        {
          id: 'pagerank-math',
          title: 'Pure-Python iterative solver (src/crawlrank/pagerank.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Edges are deduplicated and self-loops stripped before iteration 0 initializes a uniform prior (1 / N). Each iteration captures L1 delta and total probability mass, terminating when delta < 1e-6 or max_iterations is reached. Turning handle_dangling=False intentionally lets learners watch probability mass leak into dead-end sinks.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'src/crawlrank/pagerank.py',
              code: `    # Deduplicate edges and remove self-loops / unknown nodes
    outbound: dict[int, set[int]] = {node: set() for node in unique_nodes}
    inbound: dict[int, set[int]] = {node: set() for node in unique_nodes}
    for src, dst in edges:
        src_i, dst_i = int(src), int(dst)
        if src_i == dst_i or src_i not in node_set or dst_i not in node_set:
            continue
        outbound[src_i].add(dst_i)
        inbound[dst_i].add(src_i)

    out_degree = {node: len(outbound[node]) for node in unique_nodes}
    dangling_nodes = [node for node in unique_nodes if out_degree[node] == 0]

    # Iteration 0: uniform prior
    ranks: dict[int, float] = {node: 1.0 / n for node in unique_nodes}
    history: list[dict[str, Any]] = [
        {
            "iteration": 0,
            "delta": 0.0,
            "total_mass": sum(ranks.values()),
            "ranks": dict(ranks),
        }
    ]

    converged = False
    iterations_run = 0
    base_teleport = (1.0 - damping) / n

    for iteration in range(1, max_iterations + 1):
        dangling_mass = sum(ranks[node] for node in dangling_nodes)`,
            },
            {
              type: 'callout',
              variant: 'note',
              title: 'EXPLAINABLE DONOR BREAKDOWNS & WHAT-IF SANDBOX',
              text: 'Every node stores base_teleport, dangling_share, inbound_total, and sorted donors[] showing exact equity d * PR(u) / L(u). POST /api/crawls/{slug}/simulate applies add_edges, remove_edges, and virtual add_nodes to compute exact Before/After PageRank deltas without mutating the stored crawl.',
            },
          ],
        },
      ],
    },
    {
      id: 'crawler-and-seo',
      label: 'BFS Crawler & SEO Auditor',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '7 MIN READ',
      title: 'CrawlRank Studio',
      subtitle: 'Polite SSRF-Safe Crawling & 8-Check SEO Rubric',
      lead: 'How src/crawlrank/crawler.py enforces robots.txt, URL normalization, binary filtering, and public-host SSRF guards before src/crawlrank/seo.py scores every crawled page.',
      sections: [
        {
          id: 'crawler-code',
          title: 'URL normalization & SSRF safety (src/crawlrank/crawler.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'The BFS crawler caps live runs at MAX_CRAWL_PAGES_LIMIT = 60, enforces a 2 MB response size cap and 10s timeout, strips fragments, skips static binaries (.png, .pdf, .css, .js, .mp4, etc.), respects robots.txt by default, and validates hostnames via is_safe_public_url.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'src/crawlrank/crawler.py',
              code: `def normalize_url(url: str, base_url: str | None = None) -> str | None:
    """Resolve relative links, strip fragments, reject non-HTTP and static binaries."""
    if not url:
        return None
    raw = url.strip()
    if raw.startswith(("#", "mailto:", "javascript:", "tel:", "data:")):
        return None
    resolved = urljoin(base_url, raw) if base_url else raw
    parsed = urlparse(resolved)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        return None

    path = parsed.path or ""
    lower_path = path.lower()
    if any(lower_path.endswith(ext) for ext in BINARY_EXTENSIONS):
        return None

    if path.endswith("/"):
        path = path.rstrip("/")

    # Keep query string only if non-empty; drop fragment completely
    return urlunparse((parsed.scheme.lower(), parsed.netloc.lower(), path, "", parsed.query, ""))`,
            },
          ],
        },
        {
          id: 'seo-rubric',
          title: 'BFS click depth & 8-check technical SEO rubric (src/crawlrank/seo.py)',
          blocks: [
            {
              type: 'code',
              language: 'python',
              filename: 'src/crawlrank/seo.py',
              code: `    depths: dict[int, int | None] = {int(p["id"]): None for p in pages}
    root_id = int(start_page["id"])
    depths[root_id] = 0
    queue: deque[int] = deque([root_id])

    while queue:
        current = queue.popleft()
        cur_depth = depths[current]
        assert cur_depth is not None
        for nxt in adjacency.get(current, []):
            if depths[nxt] is None:
                depths[nxt] = cur_depth + 1
                queue.append(nxt)`,
            },
            {
              type: 'table',
              columns: ['CHECK', 'CONDITION', 'STATUS', 'DEDUCTION'],
              rows: [
                ['HTTP Status', '>= 400 / 300–399', 'fail / warn', '-35 / -5'],
                ['Title Tag', 'Missing / outside 30–60 chars', 'fail / warn', '-15 / -5'],
                ['Unique Title', 'Duplicate across HTTP 200 pages', 'warn', '-5'],
                ['Meta Description', 'Missing / outside 70–165 chars', 'fail / warn', '-12 / -4'],
                ['H1 Heading', '0 found / > 1 found', 'fail / warn', '-10 / -4'],
                ['Crawl Depth', 'Unreachable / >= 4 clicks', 'fail / warn', '-20 / -8'],
                ['Link Architecture', 'Orphan / Dead-end sink', 'fail / warn', '-15 / -8'],
                ['Content Depth', '< 150 visible words (200 HTML)', 'warn', '-6'],
              ],
            },
            {
              type: 'paragraph',
              text: 'Every page starts at 100 (floored at 0) and maps into three transparent health tiers: healthy (>= 80), needs_work (55–79), and critical (< 55).',
            },
          ],
        },
      ],
    },
    {
      id: 'knowledge-graph-and-geo',
      label: 'Knowledge Graph & OpenGeo',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'CrawlRank Studio',
      subtitle: 'Topic-Clustered GraphJSON, GraphML & Cache-First Geo-ETL',
      lead: 'src/crawlrank/graph.py enriches raw link graphs with URL topic clusters, equity-weighted edges, shortest paths, and GraphML XML exports, while src/crawlrank/geocoder.py powers the cache-first Leaflet university map.',
      sections: [
        {
          id: 'graph-analytics',
          title: 'Knowledge graph analytics (src/crawlrank/graph.py)',
          blocks: [
            {
              type: 'code',
              language: 'python',
              filename: 'src/crawlrank/graph.py',
              code: `def extract_topic_cluster(url: str) -> str:
    """Derive a human-readable topic cluster label from a URL's path structure."""
    try:
        path = (urlparse(url).path or "").strip("/")
    except Exception:
        path = ""

    if not path:
        return "Root"

    segments = [s for s in path.split("/") if s]
    first = segments[0].lower()

    if first in _KNOWN_SECTIONS:
        return first.replace("-", " ").title()

    # Single long hyphenated slug usually represents a flat article/post URL
    if len(segments) == 1 and (first.count("-") >= 2 or len(first) > 22):
        return "Articles"

    label = first.replace("-", " ").replace("_", " ").strip().title()
    return label[:18] if label else "General"`,
            },
            {
              type: 'list',
              items: [
                {
                  title: 'Weighted GraphJSON & GraphML Export',
                  detail: 'Computes equity_weight = round(d * src_rank / out_deg, 6) per directed edge and exports Gephi/Cytoscape-compatible GraphML XML via GET /api/crawls/{slug}/graph?format=graphml.',
                },
                {
                  title: 'Neighborhood & Shortest Click-Path',
                  detail: 'Supports 1-hop inbound donors, 1-hop outbound targets, 2-hop neighborhoods, and BFS shortest directed path between any two page IDs.',
                },
              ],
            },
          ],
        },
        {
          id: 'geocoder-etl',
          title: 'Two-tier cache-first Nominatim ETL (src/crawlrank/geocoder.py)',
          blocks: [
            {
              type: 'code',
              language: 'python',
              filename: 'src/crawlrank/geocoder.py',
              code: `        # Phase 1: SQLite cache lookup (zero API calls on hit)
        cached = self.db.get_geo_by_query(cleaned)
        if cached:
            latency_ms = (time.perf_counter() - start) * 1000.0
            self.db.log_geo_event(cleaned, "cache_hit", latency_ms)
            return {
                "status": "cache_hit",
                "location": cached,
                "latency_ms": round(latency_ms, 2),
                "message": "Served instantly from local SQLite cache (0 external API calls).",
            }

        # Phase 2: Rate-limited Nominatim lookup
        elapsed_since_last = time.monotonic() - self._last_api_call
        if self._last_api_call > 0 and elapsed_since_last < self.min_interval_sec:
            time.sleep(self.min_interval_sec - elapsed_since_last)`,
            },
          ],
        },
      ],
    },
    {
      id: 'api-security-and-cli',
      label: 'REST API, Security & CLI',
      group: 'Operations',
      categoryLabel: 'OPERATIONS',
      readTime: '6 MIN READ',
      title: 'CrawlRank Studio',
      subtitle: '15 REST Endpoints, Rate Limiting, Docker & CLI',
      lead: 'Complete API reference, CSP and concurrency controls in src/crawlrank/api.py, keyless Docker / Render deployment, CLI workflow, and offline pytest verification.',
      sections: [
        {
          id: 'api-table',
          title: 'REST API endpoints (Swagger UI at /docs)',
          blocks: [
            {
              type: 'table',
              columns: ['METHOD & ENDPOINT', 'PURPOSE'],
              rows: [
                ['GET /api/health', 'Health status, crawl count, and geocoded location count.'],
                ['GET /api/crawls', 'List all stored crawl datasets.'],
                ['POST /api/crawls', 'Run a polite live BFS crawl synchronously.'],
                ['POST /api/crawls/jobs', 'Start a background crawl job with live progress tracking.'],
                ['GET /api/crawls/jobs/{job_id}', 'Poll background crawl status (running / completed / failed).'],
                ['DELETE /api/crawls/{slug}', 'Delete a non-demo crawl dataset.'],
                ['GET /api/crawls/{slug}/analysis', 'Full PageRank history, donor breakdowns, and SEO audit.'],
                ['GET /api/crawls/{slug}/graph?format=json|graphml', 'Topic-clustered GraphJSON or GraphML XML export.'],
                ['GET /api/crawls/{slug}/nodes/{node_id}/neighbors', '1-hop donors/targets and 2-hop neighborhood.'],
                ['GET /api/crawls/{slug}/path?from_id=&to_id=', 'Shortest directed click-path between two pages (BFS).'],
                ['POST /api/crawls/{slug}/simulate', 'Compare baseline vs. edited What-If link graph.'],
                ['GET /api/crawls/{slug}/export?format=json|csv|markdown', 'Downloadable SEO audit report.'],
                ['GET /api/geo/locations?country=&search=', 'List/filter geocoded locations + ETL cache stats.'],
                ['POST /api/geo/geocode', 'Cache-first Nominatim geocoding lookup.'],
                ['DELETE /api/geo/locations/{id}', 'Delete a custom live_nominatim record (seeded rows protected).'],
              ],
            },
            {
              type: 'callout',
              variant: 'note',
              title: 'LIVE DEPLOYMENT (RENDER FREE TIER)',
              text: 'Live app is deployed at https://crawlrank-studio.onrender.com/ with interactive Swagger UI at https://crawlrank-studio.onrender.com/docs. Hosted on Render Free Tier — the first request after inactivity may take ~30–60 seconds to wake up.',
            },
          ],
        },
        {
          id: 'security-controls',
          title: 'CSP, concurrency & rate limiting (src/crawlrank/api.py)',
          blocks: [
            {
              type: 'code',
              language: 'python',
              filename: 'src/crawlrank/api.py',
              code: `MAX_CONCURRENT_CRAWLS = 2
MAX_STORED_JOBS = 50
CSP_POLICY = (
    "default-src 'self'; "
    "script-src 'self' https://cdn.jsdelivr.net https://unpkg.com; "
    "style-src 'self' 'unsafe-inline' https://unpkg.com https://fonts.googleapis.com; "
    "font-src 'self' https://fonts.gstatic.com; "
    "img-src 'self' data: https://tile.openstreetmap.org https://*.tile.openstreetmap.org; "
    "connect-src 'self'; "
    "frame-ancestors 'none'; "
    "base-uri 'self'; "
    "form-action 'self'"
)`,
            },
          ],
        },
        {
          id: 'cli-and-docker',
          title: 'CLI quickstart, Docker & offline tests',
          blocks: [
            {
              type: 'terminal',
              command: `git clone https://github.com/kamal-hq/crawlrank-studio.git
cd crawlrank-studio
pip install -r requirements.txt

# Seed demo graph + read-only PY4E capstone datasets and start studio
python -m crawlrank.cli seed --force
python -m crawlrank.cli serve --host 127.0.0.1 --port 8000`,
            },
            {
              type: 'terminal',
              command: `# CLI analysis & geocoding
python -m crawlrank.cli crawl https://example.com --max-pages 20 --max-depth 3
python -m crawlrank.cli audit seo-academy-demo --format markdown
python -m crawlrank.cli geocode "University of Sargodha, Sargodha"

# Keyless Docker build (render.yaml Blueprint included) & offline pytest
docker build -t crawlrank-studio .
docker run -p 8000:8000 crawlrank-studio
pytest -v`,
            },
          ],
        },
      ],
    },
  ],
}
