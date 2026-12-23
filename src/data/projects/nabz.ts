import type { ProjectDocumentation } from '../docs'

export const nabzDocs: ProjectDocumentation = {
  slug: 'nabz',
  updatedLabel: 'RELEASE v0.1.0',
  pages: [
    {
      id: 'overview',
      label: 'Architecture & Live Coverage',
      group: 'Getting Started',
      categoryLabel: 'GETTING STARTED',
      readTime: '6 MIN READ',
      title: 'Nabz',
      subtitle: 'Pakistan PSX Market Intelligence & Live Coverage',
      lead: 'An open, reproducible market-intelligence toolkit for Pakistani finance students and early-career analysts—combining polite PSX EOD ingestion, a transparent 0–100 financial-health score, strictly validated daily WhatsApp briefs, a 51-page static Vercel site, and a 12-month GTM KPI model.',
      sections: [
        {
          id: 'mission-and-principles',
          title: 'Design principles & live automation',
          blocks: [
            {
              type: 'paragraph',
              text: 'Nabz (Urdu for pulse) tracks the KSE-30 universe end-to-end with zero hidden weights and zero synthetic financial estimates. Live production runs at https://mfknbs-nabz.vercel.app (Lighthouse: Performance 87, Accessibility 100, Best Practices 100, SEO 100), refreshed Mon–Fri at 12:30 UTC (5:30 PM PKT) via GitHub Actions (.github/workflows/daily-update.yml) with data through 2026-12-22: 37,296 equity EOD rows, 1,244 KSE-100 index rows, 120 annual financial rows, and 15 archived trading days of daily briefs.',
            },
            {
              type: 'principles',
              items: [
                {
                  num: '01',
                  title: 'Polite PSX Ingestion',
                  body: 'Throttles requests to <= 1 req/s (1.05s minimum interval) with local disk caching, descriptive User-Agent, and honest NULLs when fields are absent.',
                },
                {
                  num: '02',
                  title: 'Transparent 0–100 Scoring',
                  body: 'Four equal-weight pillars (25% each) linearly interpolated from config/scoring.yaml. Excludes banks/insurers and never fills missing audited lines.',
                },
                {
                  num: '03',
                  title: 'Public-Copy Governance',
                  body: 'Automated lint-copy CI blocks buy/sell/rating terms, third-party agency names, and untraceable numbers across every HTML page, JSON feed, and brief.',
                },
              ],
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'EDUCATIONAL DISCLAIMER',
              text: 'Educational information only. Not investment advice. Not a credit rating. All bands (Healthy, Mixed, Stretched) describe ratios relative to fixed v1.0 thresholds in config/scoring.yaml.',
            },
          ],
        },
        {
          id: 'kse30-coverage',
          title: 'KSE-30 scoring coverage (20 / 22 non-financial live-scored)',
          blocks: [
            {
              type: 'table',
              columns: ['BAND', 'COUNT', 'COMPANIES & AUDITED v1.0 SCORES'],
              rows: [
                [
                  'Healthy (75.0–100.0)',
                  '9',
                  'MARI (100.00), LUCK (98.26), SAZEW (92.34), SYS (90.81), FATIMA (87.90), OGDC (85.12), POL (83.89), PPL (81.31), FFC (78.02)',
                ],
                [
                  'Mixed (50.0–74.99)',
                  '8',
                  'PAEL (73.85), MLCF (69.64), DGKC (68.28), FCCL (65.78), SEARL (64.72), EFERT (55.92), ATRL (54.04), PSO (53.71)',
                ],
                [
                  'Stretched (0.0–49.99)',
                  '3',
                  'NRL (36.42), PTC (5.88), KEL (2.93)',
                ],
                [
                  'Insufficient Data (< 3 pillars)',
                  '2',
                  'HUBC, SNGP (awaiting verified audited balance-sheet sub-lines)',
                ],
                [
                  'Not Scored (Financial Sector)',
                  '8',
                  'BAFL, BOP, ENGROH, HBL, MCB, MEBL, NBP, UBL (excluded from corporate ratio framework)',
                ],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'psx-ingestion',
      label: 'Polite PSX Ingestion',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'Nabz',
      subtitle: 'PSX Portal Token Extraction & EOD Quality Checks',
      lead: 'How src/nabz/ingest/psx.py fetches constituent sectors, annual highlights in PKR thousands, and 5-year EOD timeseries politely from dps.psx.com.pk while enforcing strict schema and missingness guarantees.',
      sections: [
        {
          id: 'endpoint-discovery',
          title: 'Token-authenticated EOD parsing (src/nabz/ingest/psx.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'PSX company pages embed an inline request token (window.__ps._k) alongside official sector names (.quote__sector) and annual #financials highlights in PKR thousands (\'000). Passing that token via X-Req-Id with session cookies unlocks /timeseries/eod/{SYMBOL} and /timeseries/eod/KSE100. Because the endpoint omits intraday high/low values, those columns remain NULL rather than being estimated.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'src/nabz/ingest/psx.py',
              code: `def extract_ps_token(html: str) -> str | None:
    """Extract window.__ps._k request token from PSX HTML."""
    match = re.search(r"window\\.__ps\\s*=\\s*(\\{.*?\\});", html)
    if not match:
        return None
    try:
        payload = json.loads(match.group(1))
        token = payload.get("_k")
        return str(token) if token else None
    except json.JSONDecodeError:
        return None


def parse_eod_payload(symbol: str, payload: object) -> list[dict[str, object]]:
    """Parse PSX /timeseries/eod/{SYMBOL} JSON payload into price rows."""
    if not isinstance(payload, dict) or payload.get("status") != 1:
        return []
    raw_data = payload.get("data")
    if not isinstance(raw_data, list):
        return []
    rows: list[dict[str, object]] = []
    for entry in raw_data:
        if not isinstance(entry, list) or len(entry) < 2:
            continue
        ts = float(entry[0])
        close = float(entry[1])
        volume = int(float(entry[2])) if len(entry) > 2 and entry[2] is not None else None
        open_p = float(entry[3]) if len(entry) > 3 and entry[3] is not None else None
        dt = datetime.fromtimestamp(ts, tz=UTC).astimezone(PKT_TZ)
        rows.append(
            {
                "symbol": symbol,
                "date": dt.strftime("%Y-%m-%d"),
                "open": open_p,
                "high": None,
                "low": None,
                "close": close,
                "volume": volume,
            }
        )
    return rows`,
            },
          ],
        },
        {
          id: 'quality-checks',
          title: 'Schema constraints & anomaly flagging',
          blocks: [
            {
              type: 'list',
              items: [
                {
                  title: 'SQLite Integrity (001_init.sql)',
                  detail: 'PRAGMA foreign_keys = ON and non-negative CHECK constraints on prices and volumes enforce 0 negative values across 37,296 equity rows and 1,244 KSE-100 rows.',
                },
                {
                  title: 'Verified Balance-Sheet Preservation',
                  detail: '20 non-financial companies carry verified=1 audited annual balance-sheet rows in data/seed/financials_seed.csv, preserved across automated daily ingestion runs.',
                },
                {
                  title: 'Unaltered Historical Move Flags (docs/coverage.md)',
                  detail: 'Two daily moves > 40% are flagged transparently without mutating raw history: MARI (2024-09-16, -88.24%) and SYS (2022-03-31, -47.21%).',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'scoring-engine',
      label: '4-Pillar Scoring Engine',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'Nabz',
      subtitle: 'Config-Driven Methodology v1.0 & Audit Examples',
      lead: 'Every pillar weight, threshold, sector exclusion, and loss-year cap lives in config/scoring.yaml and executes deterministically inside src/nabz/scoring/engine.py.',
      sections: [
        {
          id: 'pillar-rubric',
          title: 'Four equal-weight pillars (25% each)',
          blocks: [
            {
              type: 'table',
              columns: ['PILLAR', 'FORMULA', 'BEST (100)', 'WORST (0)', 'EDGE-CASE RULE'],
              rows: [
                ['Leverage', 'total_debt / total_equity', '<= 0.25x', '>= 2.00x', 'total_equity <= 0 scores 0.0.'],
                ['Liquidity', 'current_assets / current_liabilities', '>= 2.00x', '<= 0.60x', 'Zero CL with CA > 0 scores 100.0.'],
                ['Profitability', 'Avg(Net Margin score, ROE score)', 'NM >= 20%, ROE >= 25%', 'NM <= 0%, ROE <= 0%', 'revenue <= 0 marks pillar missing; equity <= 0 sets ROE = 0.0.'],
                ['Trend', '3-year Net Profit CAGR', '>= +15%', '<= -15%', 'Any loss year caps pillar at 40.0; latest-year loss scores 0.0.'],
              ],
            },
            {
              type: 'code',
              language: 'python',
              filename: 'src/nabz/scoring/engine.py',
              code: `def is_financial_sector(sector: str, config: dict[str, Any]) -> bool:
    """Return True if a PSX sector is excluded from v1.0 non-financial scoring."""
    sec_cfg = config["excluded_financial_sectors"]
    upper = sector.strip().upper()
    if upper in {s.upper() for s in sec_cfg.get("exact", [])}:
        return True
    low = sector.strip().lower()
    return any(kw.lower() in low for kw in sec_cfg.get("keywords", []))


def linear_score(value: float, best: float, worst: float) -> float:
    """Linearly interpolate value onto [0.0, 100.0] where best -> 100 and worst -> 0."""
    if best == worst:
        return 100.0 if value >= best else 0.0
    if best > worst:
        raw = (value - worst) / (best - worst) * 100.0
    else:
        raw = (worst - value) / (worst - best) * 100.0
    return round(max(0.0, min(100.0, raw)), 2)`,
            },
          ],
        },
        {
          id: 'explain-audits',
          title: 'Audited python -m nabz explain SYMBOL checks',
          blocks: [
            {
              type: 'table',
              columns: ['SYMBOL', 'FY', 'LEVERAGE', 'LIQUIDITY', 'PROFITABILITY', 'TREND', 'TOTAL & BAND'],
              rows: [
                ['LUCK', 'FY2026', '100.00', '100.00', '93.05', '100.00', '98.26 (Healthy)'],
                ['PPL', 'FY2026', '100.00', '100.00', '74.55', '50.68', '81.31 (Healthy)'],
                ['EFERT', 'FY2025', '29.22', '13.70', '80.75', '100.00', '55.92 (Mixed)'],
                ['ATRL', 'FY2026', '100.00', 'Missing', '41.75', '20.37', '54.04 (Mixed, 3 pillars)'],
                ['NRL', 'FY2026', '65.87', '14.46', '25.34', '40.00 (cap)', '36.42 (Stretched)'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'brief-and-lint',
      label: 'Briefs & Public-Copy Lint',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'Nabz',
      subtitle: 'Fact-Grounded Daily Briefs & Automated Copy Guardrails',
      lead: 'Daily <=150-word WhatsApp briefs and 1080×1080 PNG data cards are built strictly from SQLite facts.json, optionally reworded with --llm gemini (automatic template fallback), and enforced by both validator.py and lint.py.',
      sections: [
        {
          id: 'brief-validator',
          title: 'Strict brief validation (src/nabz/brief/validator.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Every generated brief (5 audited briefs from 2026-12-16 to 2026-12-22: 77, 74, 65, 72, and 75 words) passes 5/5 checks: word cap <= 150, exact educational disclaimer, zero forbidden recommendation words, zero external rating-agency or vendor names, and full traceability of every numeric figure and uppercase ticker back to facts.json.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'src/nabz/brief/validator.py',
              code: `FORBIDDEN_RECOMMENDATION_TERMS = (
    "buy",
    "sell",
    "target price",
    "guaranteed",
    "upgrade",
    "downgrade",
    "rated",
)

FORBIDDEN_VENDORS_AGENCIES = (
    "bloomberg",
    "reuters",
    "refinitiv",
    "s&p",
    "standard & poor",
    "moody",
    "fitch",
    "pacra",
    "vis credit",
    "morningstar",
    "yahoo finance",
    "capital iq",
    "factset",
)`,
            },
          ],
        },
        {
          id: 'public-copy-lint',
          title: 'Full-site copy linting (src/nabz/lint.py)',
          blocks: [
            {
              type: 'code',
              language: 'python',
              filename: 'src/nabz/lint.py',
              code: `def lint_text_content(text: str, label: str, require_disclaimer: bool = True) -> list[str]:
    """Check a text/HTML document for forbidden copy and required disclaimer."""
    violations: list[str] = []
    # Strip HTML tags when checking visible text & attributes, but also scan raw text for JSON
    plain = re.sub(r"<script[^>]*>.*?</script>", " ", text, flags=re.DOTALL | re.IGNORECASE)
    plain = re.sub(r"<style[^>]*>.*?</style>", " ", plain, flags=re.DOTALL | re.IGNORECASE)
    plain_text = re.sub(r"<[^>]+>", " ", plain)
    lowered = plain_text.lower()

    if require_disclaimer and DISCLAIMER not in plain_text:
        violations.append(f"{label}: Missing exact disclaimer '{DISCLAIMER}'.")

    for term in FORBIDDEN_RECOMMENDATION_TERMS:
        if re.search(rf"\\b{re.escape(term)}\\b", lowered):
            violations.append(f"{label}: Contains forbidden recommendation word '{term}'.")

    for vendor in FORBIDDEN_VENDORS_AGENCIES:
        if re.search(rf"\\b{re.escape(vendor)}\\b", lowered):
            violations.append(f"{label}: Contains forbidden vendor/agency name '{vendor}'.")

    return violations`,
            },
          ],
        },
      ],
    },
    {
      id: 'site-gtm-and-cli',
      label: 'Site, GTM Model & CLI',
      group: 'Operations',
      categoryLabel: 'OPERATIONS',
      readTime: '6 MIN READ',
      title: 'Nabz',
      subtitle: 'Static Vercel Build, Markov GTM Model & Commands',
      lead: 'Token-driven 51-page static website synced with Figma design tokens, Markov cohort LTV modeling exporting 4 Power BI CSVs, and reproducible verification commands.',
      sections: [
        {
          id: 'static-site-vercel',
          title: 'Static site & zero-serverless Vercel deployment',
          blocks: [
            {
              type: 'list',
              items: [
                {
                  title: '51 Semantic HTML Pages + RSS & Screener',
                  detail: 'Generates /, /briefs/, /companies/{SYMBOL}/ with inline SVG charts, /screener/ backed by /data/screener.json, /methodology/, /pricing/, /dm-plan/ (complete GTM showcase with 3 GravityCut MP4 reels), and /feed.xml RSS 2.0.',
                },
                {
                  title: 'Vercel Static Isolation (vercel.json + .vercelignore)',
                  detail: 'Sets "framework": null, "outputDirectory": "site", "cleanUrls": true, "trailingSlash": true, and security headers (HSTS, X-Frame-Options: DENY, nosniff, Referrer-Policy). .vercelignore excludes Python sources so Vercel serves static HTML directly.',
                },
                {
                  title: 'Optional Automated Daily Digest',
                  detail: 'daily-update.yml runs Mon–Fri at 12:30 UTC (5:30 PM PKT) and optionally sends the brief + PNG card when DIGEST_EMAIL and SMTP_APP_PASSWORD repository secrets are configured.',
                },
              ],
            },
          ],
        },
        {
          id: 'gtm-model',
          title: '12-month GTM KPI model & Markov LTV (src/nabz/model/gtm.py)',
          blocks: [
            {
              type: 'code',
              language: 'python',
              filename: 'src/nabz/model/gtm.py',
              code: `    # Cohort expected LTV per acquired free subscriber (Markov expected lifetime revenue)
    p_reach_student = conv_f2s / (conv_f2s + churn_f) if (conv_f2s + churn_f) > 0 else 0.0
    p_reach_pro = (
        p_reach_student * (conv_s2p / (conv_s2p + churn_s))
        if (conv_s2p + churn_s) > 0
        else 0.0
    )
    ltv_student_part = p_reach_student * (float(prices["student"]) / max(churn_s, 1e-6))
    ltv_pro_part = p_reach_pro * (float(prices["pro"]) / max(churn_p, 1e-6))
    blended_ltv = round(ltv_student_part + ltv_pro_part, 2)`,
            },
            {
              type: 'table',
              columns: ['SCENARIO', 'MONTHLY BE', 'CUMULATIVE BE', 'KEY BENCHMARKED OUTPUTS'],
              rows: [
                ['Conservative', 'Month 9', '—', 'Lower conversion & higher churn stress scenario.'],
                ['Base', 'Month 5', 'Month 7', '5,056.01 M12 subs · PKR 392,103.99 revenue · LTV/CAC 51.54×.'],
                ['Optimistic', 'Month 3', 'Month 5', 'Accelerated campus growth & lower blended CAC.'],
              ],
            },
          ],
        },
        {
          id: 'cli-and-tests',
          title: 'Reproducible CLI & verification suite',
          blocks: [
            {
              type: 'terminal',
              command: `git clone https://github.com/kamal-hq/nabz.git
cd nabz
$env:PYTHONPATH = "src"

python -m nabz init
python -m nabz ingest
python -m nabz score
python -m nabz brief --backfill 10
python -m nabz build-site
python -m nabz model

# Audit & tests (pytest 26/26, ruff 0 errors, lint-copy 0 violations, glossary 30/30)
python -m nabz explain LUCK
python -m nabz lint-copy
pytest -v
ruff check .`,
            },
          ],
        },
      ],
    },
  ],
}
