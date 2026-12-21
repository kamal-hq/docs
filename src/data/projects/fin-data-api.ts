import type { ProjectDocumentation } from '../docs'

export const finDataApiDocs: ProjectDocumentation = {
  slug: 'fin-data-api',
  updatedLabel: 'RELEASE v1.0.0',
  pages: [
    {
      id: 'overview',
      label: 'Architecture & Live Swagger',
      group: 'Getting Started',
      categoryLabel: 'GETTING STARTED',
      readTime: '6 MIN READ',
      title: 'Financial Data API',
      subtitle: 'Architecture, Provenance & Live Render Deployment',
      lead: 'A secured, strictly read-only FastAPI cloud service deployed on Render Free Tier that serves synced SEC XBRL peer financials and TTM ratios alongside 13F institutional fund and convergence signal contract fixtures.',
      sections: [
        {
          id: 'problem-and-bridge',
          title: 'Portfolio role & data provenance',
          blocks: [
            {
              type: 'paragraph',
              text: 'Finance, research, and BI teams frequently circulate static CSV and Excel exports that quickly drift out of sync across desks. Financial Data API (fin_data_api) replaces ad-hoc spreadsheets with a single authenticated, read-only HTTP contract consumed directly by Power BI Desktop, Excel Power Query, and Python httpx clients.',
            },
            {
              type: 'principles',
              items: [
                {
                  num: '01',
                  title: 'Strictly Read-Only Surface',
                  body: 'All /v1/* routes accept only HTTP GET, CORS allows only GET, and SQLite opens via URI ?mode=ro against a bundled 116 KB snapshot database.',
                },
                {
                  num: '02',
                  title: 'Fail-Closed SHA-256 Auth',
                  body: 'Raw API keys never live in code or git. Only lowercase 64-char SHA-256 digests are loaded from API_KEY_HASHES and compared via hmac.compare_digest.',
                },
                {
                  num: '03',
                  title: 'Bounded Rate Limiting',
                  body: 'Thread-safe in-memory sliding-window limiters enforce 60 req/60s per verified key or client IP plus a stricter 10 req/60s auth-failure throttle.',
                },
              ],
            },
          ],
        },
        {
          id: 'endpoints',
          title: 'Live API endpoints & contract',
          blocks: [
            {
              type: 'table',
              columns: ['METHOD & PATH', 'AUTH', 'KEY FILTERS & FEATURES', 'PROVENANCE'],
              rows: [
                [
                  'GET /health',
                  'Public',
                  'Returns service status, dataset version, UTC refresh timestamp, source statuses, and row counts.',
                  'Live snapshot metadata',
                ],
                [
                  'GET /docs, /redoc, /openapi.json',
                  'Public',
                  'Interactive Swagger UI, ReDoc, and OpenAPI 3 specification.',
                  'FastAPI runtime',
                ],
                [
                  'GET /v1/funds',
                  'X-API-Key',
                  'Filter by quarter, institution_type, min_aum_usd_m, search; allowlisted sorting & limit/offset pagination.',
                  'Sample 13F contract fixture (14 fund-quarters, is_contract_fixture: true)',
                ],
                [
                  'GET /v1/signals',
                  'X-API-Key',
                  'Filter by quarter, ticker, signal_type, min_funds_buying, cross_category_only; allowlisted sorting & pagination.',
                  'Sample 13F contract fixture (12 signals, is_contract_fixture: true)',
                ],
                [
                  'GET /v1/financials/{ticker}',
                  'X-API-Key',
                  'Case-insensitive ticker (KO, PEP, MDLZ, KDP, MNST), fiscal_year, fiscal_quarter, from_period, to_period.',
                  'Live sync from Project 2 fin_report.db (2021-Q1 to 2026-Q3, 115 rows, $0.00 delta)',
                ],
              ],
            },
            {
              type: 'callout',
              variant: 'note',
              title: 'LIVE DEPLOYMENT & SAMPLE DATA DISCLOSURE',
              text: 'Live Swagger UI is hosted at https://fin-data-api.onrender.com/docs (Render Free Tier Docker Blueprint, RAG status GREEN). The first request after 15+ minutes idle experiences a measured ~25.57s cold start. The repository README publishes a dedicated, strictly read-only, rate-limited demo key for interactive Swagger testing; /v1/funds and /v1/signals explicitly serve sample contract fixtures (not real holdings) until a live 13F export is passed to scripts/sync_upstream.py.',
            },
          ],
        },
      ],
    },
    {
      id: 'security-middleware',
      label: 'Auth & Rate Limiting',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '7 MIN READ',
      title: 'Financial Data API',
      subtitle: 'Constant-Time Auth, Rate Limiting & Middleware Stack',
      lead: 'Walkthrough of app/main.py, app/auth.py, and app/rate_limit.py: layered middleware ordering, non-short-circuiting SHA-256 digest verification, and Render/Cloudflare-safe client IP extraction.',
      sections: [
        {
          id: 'middleware-stack',
          title: 'Application factory & middleware ordering (app/main.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'FastAPI/Starlette applies middleware in LIFO order, so registering RateLimitMiddleware, StructuredLoggingMiddleware, and CORSMiddleware in reverse produces the exact runtime chain: CORS -> JSON Access Log -> Rate Limiter -> Router. Both missing-snapshot (503) and unhandled (500) exceptions return sanitized JSON payloads without leaking stack traces.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'app/main.py',
              code: `    application.state.rate_limiter = SlidingWindowRateLimiter(
        limit=resolved_settings.rate_limit_requests,
        window_seconds=resolved_settings.rate_limit_window_seconds,
        max_buckets=resolved_settings.rate_limit_max_buckets,
    )
    application.state.auth_fail_limiter = SlidingWindowRateLimiter(
        limit=resolved_settings.auth_fail_rate_limit_requests,
        window_seconds=resolved_settings.rate_limit_window_seconds,
        max_buckets=resolved_settings.rate_limit_max_buckets,
    )

    # Order matters: outermost runs first -> CORS -> StructuredLogging -> RateLimit -> Router
    application.add_middleware(RateLimitMiddleware)
    application.add_middleware(StructuredLoggingMiddleware)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=list(resolved_settings.cors_allowed_origins),
        allow_credentials=False,
        allow_methods=["GET"],
        allow_headers=["X-API-Key", "Accept"],
    )`,
            },
          ],
        },
        {
          id: 'hashed-auth',
          title: 'Non-short-circuiting SHA-256 API key check (app/auth.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Every configured hash in API_KEY_HASHES is evaluated with hmac.compare_digest without short-circuiting so response timing cannot reveal which hash index matched. Missing headers return 401; invalid keys or an empty API_KEY_HASHES configuration fail closed with 403. Only the 8-character hash prefix (key_id) is attached to request.state for zero-secret structured JSON logs.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'app/auth.py',
              code: `def hash_api_key(raw_key: str) -> str:
    """Return lowercase 64-char SHA-256 hex digest of an API key."""
    return hashlib.sha256(raw_key.encode("utf-8")).hexdigest()


def verify_api_key_hash(raw_key: str | None, configured_hashes: frozenset[str]) -> str | None:
    """Return verified 8-char key_id hash prefix on constant-time match, else None (fail-closed)."""
    if not raw_key or not raw_key.strip():
        return None
    candidate_hash = hash_api_key(raw_key.strip())

    # Always iterate every configured hash without short-circuiting.
    matched = False
    for valid_hash in configured_hashes:
        is_same = hmac.compare_digest(candidate_hash, valid_hash)
        matched = matched or is_same

    return candidate_hash[:8] if matched else None


def require_api_key(
    request: Request,
    api_key: str | None = Security(api_key_header),
) -> str:
    """Validate X-API-Key against configured SHA-256 hashes (fail-closed)."""
    if api_key is None or not api_key.strip():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing X-API-Key header.",
        )

    configured_hashes: frozenset[str] = request.app.state.settings.api_key_hashes
    key_id = verify_api_key_hash(api_key, configured_hashes)
    if key_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid API key.",
        )

    request.state.key_id = key_id
    return key_id`,
            },
          ],
        },
        {
          id: 'rate-limiting',
          title: 'Proxy-safe IP extraction & bounded sliding window (app/rate_limit.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Behind Render and Cloudflare, naive left-most X-Forwarded-For parsing lets attackers spoof IPs to evade rate limits. extract_client_ip trusts True-Client-IP, then CF-Connecting-IP, then the right-most trusted hop of X-Forwarded-For. SlidingWindowRateLimiter bounds memory via an OrderedDict LRU capped at 10,000 buckets and returns HTTP 429 with Retry-After and X-RateLimit-* headers.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'app/rate_limit.py',
              code: `def extract_client_ip(request: Request, trusted_proxy_hops: int = 1) -> str:
    """Extract client IP safely for Render's Cloudflare + reverse-proxy chain."""
    for header_name in ("true-client-ip", "cf-connecting-ip"):
        valid = _validate_ip(request.headers.get(header_name))
        if valid is not None:
            return valid

    xff = request.headers.get("x-forwarded-for")
    if xff:
        raw_ips = [part.strip() for part in xff.split(",") if part.strip()]
        if raw_ips:
            hop = max(1, trusted_proxy_hops)
            idx = max(0, len(raw_ips) - hop)
            # Right-most trusted hop; never trust an attacker-prepended left-most value.
            candidate = raw_ips[idx]
            valid = _validate_ip(candidate)
            if valid is not None:
                return valid

    return request.client.host if request.client else "unknown"`,
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'ZERO-SECRET ACCESS LOGGING',
              text: 'StructuredLoggingMiddleware emits JSON records containing only request_id, path, status_code, duration_ms, and the 8-char SHA-256 key_id prefix. Raw X-API-Key values and exception tracebacks are never logged.',
            },
          ],
        },
      ],
    },
    {
      id: 'snapshot-and-routers',
      label: 'Snapshot Sync & Routers',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'Financial Data API',
      subtitle: 'Read-Only SQLite Access, Allowlisted Sorting & Upstream Sync',
      lead: 'How app/db.py and app/routers/financials.py enforce strict read-only SQLite URI mode, injection-safe dynamic sorting, regex-validated inputs, and zero-delta snapshot builds from fin_report_pipeline.',
      sections: [
        {
          id: 'readonly-db',
          title: 'Read-only URI connections & allowlisted ORDER BY (app/db.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'All database queries run through open_readonly_connection, which appends ?mode=ro to the resolved SQLite file URI so writes are impossible even if a query bug occurs. Dynamic sorting resolves column names and sort directions exclusively through module-level allowlists while every filter value is bound with positional ? parameters.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'app/db.py',
              code: `FUND_SORT_COLUMNS = {
    "total_value_usd_m": "total_value_usd_m",
    "institution_name": "institution_name",
    "holdings_count": "holdings_count",
    "qoq_value_change_pct": "qoq_value_change_pct",
}

SIGNAL_SORT_COLUMNS = {
    "net_dollar_flow_usd_m": "net_dollar_flow_usd_m",
    "funds_buying_count": "funds_buying_count",
    "ticker": "ticker",
}

SORT_DIRECTIONS = {"asc": "ASC", "desc": "DESC"}


def open_readonly_connection(db_path: Path) -> sqlite3.Connection:
    """Open the snapshot SQLite database strictly in read-only URI mode."""
    resolved = Path(db_path).resolve()
    if not resolved.exists():
        raise FileNotFoundError(f"Snapshot database not found: {resolved}")
    uri = resolved.as_uri() + "?mode=ro"
    conn = sqlite3.connect(uri, uri=True, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn`,
            },
          ],
        },
        {
          id: 'financials-router',
          title: 'Validated ticker router (app/routers/financials.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'The /v1/financials/{ticker} route restricts ticker symbols with ^[A-Za-z]{1,5}$, period bounds with ^\\d{4}-Q[1-4]$, and pagination to limit 1..100 and offset 0..10000. Unknown tickers return HTTP 404 listing the available symbols instead of empty 200 arrays.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'app/routers/financials.py',
              code: `@router.get(
    "/financials/{ticker}",
    response_model=FinancialsResponse,
    summary="Get validated quarterly financials & TTM ratios for a ticker",
)
def get_financials(
    request: Request,
    _key_id: str = Depends(require_api_key),
    ticker: str = Path(
        ...,
        pattern=r"^[A-Za-z]{1,5}$",
        description="Stock ticker symbol (e.g. KO, PEP, MDLZ, KDP, MNST).",
    ),
    fiscal_year: int | None = Query(default=None, ge=2000, le=2100),
    fiscal_quarter: int | None = Query(default=None, ge=1, le=4),
    from_period: str | None = Query(default=None, pattern=r"^\d{4}-Q[1-4]$"),
    to_period: str | None = Query(default=None, pattern=r"^\d{4}-Q[1-4]$"),
    limit: int = Query(default=24, ge=1, le=100),
    offset: int = Query(default=0, ge=0, le=10000),
) -> FinancialsResponse:`,
            },
            {
              type: 'list',
              items: [
                {
                  title: 'Upstream Snapshot Sync (scripts/sync_upstream.py)',
                  detail: 'Syncs 5 companies, 5 peer summaries, and 115 quarterly rows from Project 2 fin_report.db ($1,108,643,298,000.00 cumulative revenue, $0.00 sync delta) plus 14 fund-quarters and 12 convergence signals into data/api_snapshot.db (116.0 KB).',
                },
                {
                  title: 'Zero Cross-Service Runtime Coupling',
                  detail: 'Because the API container ships with the pre-reconciled SQLite snapshot, upstream ETL outages never take down /v1/* endpoints. A repository_dispatch hook (sec_13f_new_quarter) triggers automated rebuilds when new 13F quarters land.',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'bi-and-deployment',
      label: 'BI Connectors & Render',
      group: 'Operations',
      categoryLabel: 'OPERATIONS',
      readTime: '5 MIN READ',
      title: 'Financial Data API',
      subtitle: 'Power Query BI Integration, Docker & Render Blueprint',
      lead: 'Deploying the containerized FastAPI service on Render Free Tier with strict CORS defaults, non-root runtime user appuser, consulting-style governance docs, and reusable Power BI / Excel Power Query scripts.',
      sections: [
        {
          id: 'render-blueprint',
          title: 'Render Free Tier Docker Blueprint (render.yaml)',
          blocks: [
            {
              type: 'paragraph',
              text: 'render.yaml configures the production container with health check polling on /health, explicit empty CORS_ALLOWED_ORIGINS (disabling cross-origin browser requests by default), and sync: false on API_KEY_HASHES so secrets are injected solely through Render dashboard environment variables.',
            },
            {
              type: 'code',
              language: 'yaml',
              filename: 'render.yaml',
              code: `services:
  - type: web
    name: fin-data-api
    runtime: docker
    plan: free
    dockerfilePath: ./Dockerfile
    healthCheckPath: /health
    autoDeploy: true
    envVars:
      - key: APP_ENV
        value: production
      - key: API_KEY_HASHES
        sync: false
      - key: RATE_LIMIT_REQUESTS
        value: "60"
      - key: RATE_LIMIT_WINDOW_SECONDS
        value: "60"
      - key: CORS_ALLOWED_ORIGINS
        value: ""`,
            },
          ],
        },
        {
          id: 'consumers-and-governance',
          title: 'BI consumers & governance artifacts',
          blocks: [
            {
              type: 'list',
              items: [
                {
                  title: 'Power BI & Excel Power Query (.pq)',
                  detail: 'docs/consumers/power_query_financials.pq and docs/consumers/power_query_signals.pq pass X-API-Key headers with a 90s timeout to absorb Render Free Tier cold starts cleanly. Verified live in Power BI Desktop pulling KO quarterly rows.',
                },
                {
                  title: 'Non-Root Container & Least-Privilege CI',
                  detail: 'Dockerfile runs Uvicorn as non-root appuser. GitHub Actions (.github/workflows/ci.yml) runs with permissions: contents: read, executing 31/31 pytest checks plus Docker build, /health 200, and unauthenticated /v1/funds 401 smoke tests before hitting RENDER_DEPLOY_HOOK_URL.',
                },
                {
                  title: 'Governance & Compliance Suite',
                  detail: 'Includes docs/governance/requirements.md, integration_patterns.md, security_note.md, raid_log.md, delivery_plan.md, status_report.md (GREEN), lessons_learned.md, privacy_policy.md, terms_of_service.md, licenses_and_attribution.md, and SECURITY_AUDIT.md.',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'benchmarks-and-cli',
      label: 'Benchmarks & CLI',
      group: 'Reference',
      categoryLabel: 'REFERENCE',
      readTime: '5 MIN READ',
      title: 'Financial Data API',
      subtitle: 'Measured Performance, Security Matrix & Local CLI',
      lead: 'Verified pytest, live Render security checks, concurrent load benchmarks, and cold-start measurements alongside reproducible local commands.',
      sections: [
        {
          id: 'verification-matrix',
          title: 'Measured benchmarks & verification results',
          blocks: [
            {
              type: 'table',
              columns: ['CHECK / BENCHMARK', 'RESULT', 'NOTES'],
              rows: [
                [
                  'Pytest Unit & Contract Suite',
                  '31 / 31 PASS (1.32s)',
                  'Auth 401/403/fail-closed, filtering, pagination (offset<=10000), KDP reconciliation, 404/422/405, 429 rate limit, spoofed IP & auth-fail throttle, empty CORS, zero-secret logs, key rotation, OpenAPI contract.',
                ],
                [
                  'Live Render Security (scripts/verify_live.py)',
                  '6 / 6 PASS',
                  'health_200, funds_unauth_rejected (401), funds_auth_200, cors_localhost_blocked, cf_connecting_ip_spoof_rejected (403 at Cloudflare edge), spoofed_xff_true_client_ip_hit_429.',
                ],
                [
                  'Upstream Sync Reconciliation',
                  '$0.00 revenue delta',
                  '5 companies, 5 peer summaries, 115 quarterly rows from fin_report.db + 14 fund-quarters & 12 signals into 116.0 KB api_snapshot.db.',
                ],
                [
                  'Local Load Benchmark (200 req, conc 10)',
                  '82.9 req/s',
                  '200/200 HTTP 200; p50=103.73 ms, p95=229.73 ms, p99=246.29 ms, max=254.34 ms.',
                ],
                [
                  'Live Render Warm Cloud (50 req, conc 5)',
                  '7.6 req/s',
                  '50/50 HTTP 200 (0 errors, 0 429s); p50=448.26 ms, p95=1,239.42 ms, p99/max=2,347.23 ms.',
                ],
                [
                  'Live Render Cold Start (~17 min idle)',
                  '25.57 s',
                  'GET /health after Render Free Tier spin-down (512 MB RAM, 0.1 CPU).',
                ],
              ],
            },
          ],
        },
        {
          id: 'cli-commands',
          title: 'Local setup, snapshot rebuild & verification',
          blocks: [
            {
              type: 'terminal',
              command: `git clone https://github.com/kamal-hq/fin_data_api.git
cd fin_data_api
pip install -r requirements.txt

# Generate a new local API key + SHA-256 hash
python scripts/generate_api_key.py

# Start local API with hashed key
$env:API_KEY_HASHES = "<PASTE_SHA256_HASH>"
uvicorn app.main:app --host 127.0.0.1 --port 8000`,
            },
            {
              type: 'terminal',
              command: `# Re-sync snapshot from Project 2 DB (optional)
python scripts/sync_upstream.py

# Run full test suite
pytest -v

# Query live Render API with your API key (or the public demo key in README.md)
$env:FIN_API_KEY = "<YOUR_API_KEY>"
curl -s -H "X-API-Key: $env:FIN_API_KEY" "https://fin-data-api.onrender.com/v1/financials/KO?limit=4"`,
            },
          ],
        },
      ],
    },
  ],
}
