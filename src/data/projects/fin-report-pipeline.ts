import type { ProjectDocumentation } from '../docs'

export const finReportPipelineDocs: ProjectDocumentation = {
  slug: 'fin-report-pipeline',
  updatedLabel: 'RELEASE v1.0.0',
  pages: [
    {
      id: 'overview',
      label: 'Architecture & Peer Scope',
      group: 'Getting Started',
      categoryLabel: 'GETTING STARTED',
      readTime: '6 MIN READ',
      title: 'Financial Report Pipeline',
      subtitle: 'End-to-End SEC XBRL FP&A Automation & Peer Scope',
      lead: 'A 7-phase automated FP&A reporting pipeline that ingests SEC EDGAR XBRL companyfacts for 5 Consumer Staples peers across 23 contiguous quarters (2021-Q1 to 2026-Q3), validates accounting identities with $0.00 discrepancy, backtests forecasts, and produces live-formula Excel packs, PDF reports, and R1–R8 audited commentary.',
      sections: [
        {
          id: 'pipeline-impact',
          title: 'Automated runtime vs. manual baseline',
          blocks: [
            {
              type: 'paragraph',
              text: 'Every quarter, FP&A analysts manually re-download filings, reconcile restated items, refresh ratio tables, update scenario forecasts, and write executive commentary. Against a stopwatch-measured manual 1-company baseline (KO, 2026-Q3: 15:54.31 / 15.91 min; linear 5-peer scale ~79.5 min), this pipeline processes all 5 peers end-to-end in 2.09s (--mode template, 99.78% faster than 1 company) or 14.82s (--mode gemini, live LLM smoke test).',
            },
            {
              type: 'principles',
              items: [
                {
                  num: '01',
                  title: 'SEC Fair Access & Caching',
                  body: 'Enforces AppName ContactEmail User-Agent validation, 0.25s request pacing, TLS verify=True, 50 MB stream cap, and local raw JSON caching.',
                },
                {
                  num: '02',
                  title: '8 / 8 Accounting Integrity Gates',
                  body: '1,495 canonical USD facts across 23 quarters achieve $0.00 max balance-sheet discrepancy, 0 subtotal errors, 0 sequence gaps, and 0 FK violations.',
                },
                {
                  num: '03',
                  title: 'R1–R8 Fact-ID Audited Commentary',
                  body: 'Every figure in template, manual, or Gemini drafts must cite computed [FACT_ID] keys. Adversarial validator rejects 12/12 bad or hallucinated drafts.',
                },
              ],
            },
          ],
        },
        {
          id: 'peer-universe',
          title: '5-company Consumer Staples peer group (config/peers.yaml)',
          blocks: [
            {
              type: 'table',
              columns: ['TICKER', 'COMPANY', 'SEC CIK', 'SUBSECTOR'],
              rows: [
                ['KO', 'The Coca-Cola Company', '0000021344', 'Concentrates & Non-Alcoholic Beverages'],
                ['PEP', 'PepsiCo, Inc.', '0000077476', 'Snacks & Beverages'],
                ['MDLZ', 'Mondelez International, Inc.', '0001103982', 'Biscuits, Chocolate & Snacks'],
                ['KDP', 'Keurig Dr Pepper Inc.', '0001418135', 'Coffee Systems & Cold Beverages'],
                ['MNST', 'Monster Beverage Corporation', '0000865752', 'Energy Drinks'],
              ],
            },
            {
              type: 'callout',
              variant: 'note',
              title: 'DOWNSTREAM PORTFOLIO INTEGRATION',
              text: 'The validated SQLite warehouse (fin_report.db) produced by this pipeline is the live upstream data source synced into Financial Data API (F-02 / fin_data_api) with $0.00 cumulative revenue delta.',
            },
          ],
        },
      ],
    },
    {
      id: 'extract-and-normalize',
      label: 'SEC Extraction & XBRL',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '8 MIN READ',
      title: 'Financial Report Pipeline',
      subtitle: 'Fair-Access EDGAR Client & XBRL Normalization Quirks',
      lead: 'Code walkthrough of src/extract/sec_client.py and src/normalize/xbrl_normalizer.py: bounded streaming downloads, 4-4-5 fiscal date alignment, YTD-to-standalone differencing, and real-world filer tag overrides.',
      sections: [
        {
          id: 'sec-client',
          title: 'Bounded SEC EDGAR companyfacts gateway (src/extract/sec_client.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'sec_client.py enforces SEC Fair Access requirements before making any network call, streams responses with a strict 50 MB memory cap, enforces TLS verification (verify=True), and retries transient HTTP 429/500/502/503/504 responses with exponential backoff.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'src/extract/sec_client.py',
              code: `DEFAULT_MAX_RESPONSE_BYTES = 50 * 1024 * 1024  # 50 MB safety cap
RETRYABLE_STATUS_CODES = frozenset({429, 500, 502, 503, 504})


def validate_user_agent(user_agent: str) -> str:
    """Validate SEC EDGAR Fair Access User-Agent (\`AppName ContactEmail\`)."""
    cleaned = user_agent.strip()
    tokens = cleaned.split()
    has_email = any("@" in tok and "." in tok.split("@", 1)[-1] for tok in tokens)
    if len(tokens) < 2 or not has_email:
        raise ValueError(
            "SEC_USER_AGENT must follow SEC Fair Access format 'AppName ContactEmail' "
            f"(got {user_agent!r})."
        )
    return cleaned`,
            },
          ],
        },
        {
          id: 'xbrl-normalizer',
          title: '4-4-5 fiscal dates & duration bucketing (src/normalize/xbrl_normalizer.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Even among December-31 FYE filers, companies using 4-4-5 / 52-week retail calendars end quarters in early January, April, July, or October. xbrl_normalizer.py normalizes those boundary dates, buckets XBRL flow durations (Q, YTD_Q2, YTD_Q3, FY) separately from INSTANT balance-sheet facts, and keeps only the latest-filed (filed_date, accn) entry across 10-K, 10-Q, 10-K/A, and 10-Q/A forms.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'src/normalize/xbrl_normalizer.py',
              code: `ALLOWED_FORMS = frozenset({"10-K", "10-Q", "10-K/A", "10-Q/A"})


def classify_fiscal_period(end_date: str) -> tuple[int, int] | None:
    """Map a period end date (calendar or 4-4-5/52-week FYE Dec) to \`(fiscal_year, fiscal_quarter)\`."""
    try:
        d = date.fromisoformat(str(end_date)[:10])
    except ValueError:
        return None

    if d.month == 1 and d.day <= 7:
        return (d.year - 1, 4)
    if d.month == 3 or (d.month == 4 and d.day <= 10):
        return (d.year, 1)
    if d.month == 6 or (d.month == 7 and d.day <= 10):
        return (d.year, 2)
    if d.month == 9 or (d.month == 10 and d.day <= 10):
        return (d.year, 3)
    if d.month == 12:
        return (d.year, 4)
    return None


def classify_duration_bucket(start_date: str | None, end_date: str) -> str | None:
    """Classify an XBRL fact duration into INSTANT, Q, YTD_Q2, YTD_Q3, or FY."""
    if not start_date:
        return "INSTANT"
    d_start = date.fromisoformat(str(start_date)[:10])
    d_end = date.fromisoformat(str(end_date)[:10])
    days = (d_end - d_start).days
    if 70 <= days <= 125:
        return "Q"
    if 155 <= days <= 205:
        return "YTD_Q2"
    if 240 <= days <= 295:
        return "YTD_Q3"
    if 330 <= days <= 395:
        return "FY"
    return None`,
            },
          ],
        },
        {
          id: 'xbrl-quirks',
          title: 'Real-world SEC XBRL edge cases handled',
          blocks: [
            {
              type: 'table',
              columns: ['PEER(S)', 'EDGE CASE', 'RESOLUTION'],
              rows: [
                [
                  'KDP',
                  'Mezzanine / temporary equity ($4,418M)',
                  'Captured TemporaryEquityCarryingAmountAttributableToParent inside the balance-sheet identity check so Assets = Liabilities + Equity + Mezzanine.',
                ],
                [
                  'KO, MNST',
                  'Missing aggregate Liabilities tag',
                  'Derived total_liabilities = total_assets - total_equity - mezzanine_equity when filers omit the aggregate tag.',
                ],
                [
                  'PEP',
                  'Non-standard CapEx tag',
                  'Mapped PaymentsToAcquireProductiveAssets in config/xbrl_mappings.yaml.',
                ],
                [
                  'MNST',
                  'Consolidated net income tag',
                  'Mapped ProfitLoss tag cleanly into canonical net_income.',
                ],
                [
                  'KO, PEP',
                  '4-4-5 fiscal quarter end dates',
                  'Mapped early-Jan/Apr/Jul/Oct end dates to canonical fiscal (year, quarter) keys; derived standalone Q4 = FY - YTD_Q3.',
                ],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'warehouse-and-gates',
      label: 'Star Schema & Integrity',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '5 MIN READ',
      title: 'Financial Report Pipeline',
      subtitle: 'SQLite Star Schema & 8 Accounting Integrity Gates',
      lead: 'Full lineage-preserving star schema DDL (sql/schema/star_schema.sql) and automated accounting verification enforced on every pipeline execution before downstream analytics run.',
      sections: [
        {
          id: 'star-schema-ddl',
          title: 'Warehouse star schema (sql/schema/star_schema.sql)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Every numeric cell in fact_financials carries complete SEC filing provenance (source_tag, filed_date, form, accn, and derivation_method) under a composite primary key of (ticker, period_key, line_item).',
            },
            {
              type: 'code',
              language: 'sql',
              filename: 'sql/schema/star_schema.sql',
              code: `CREATE TABLE dim_company (
    ticker TEXT PRIMARY KEY,
    company_name TEXT NOT NULL,
    cik TEXT NOT NULL UNIQUE,
    fye_month INTEGER NOT NULL,
    subsector TEXT
);

CREATE TABLE dim_period (
    period_key TEXT PRIMARY KEY,
    fiscal_year INTEGER NOT NULL,
    fiscal_quarter INTEGER NOT NULL,
    period_order INTEGER NOT NULL UNIQUE
);

CREATE TABLE dim_line_item (
    line_item TEXT PRIMARY KEY,
    statement TEXT NOT NULL,
    fact_type TEXT NOT NULL,
    unit TEXT NOT NULL,
    display_order INTEGER NOT NULL
);

CREATE TABLE fact_financials (
    ticker TEXT NOT NULL REFERENCES dim_company(ticker),
    period_key TEXT NOT NULL REFERENCES dim_period(period_key),
    line_item TEXT NOT NULL REFERENCES dim_line_item(line_item),
    period_end_date TEXT NOT NULL,
    value_usd REAL NOT NULL,
    unit TEXT NOT NULL,
    source_tag TEXT NOT NULL,
    filed_date TEXT NOT NULL,
    form TEXT NOT NULL,
    accn TEXT NOT NULL,
    derivation_method TEXT NOT NULL,
    PRIMARY KEY (ticker, period_key, line_item)
);`,
            },
          ],
        },
        {
          id: 'integrity-gates',
          title: '8 / 8 automated integrity gates (src/store/warehouse.py)',
          blocks: [
            {
              type: 'list',
              items: [
                {
                  title: 'Zero Balance-Sheet Discrepancy',
                  detail: 'max_bs_diff_usd = $0.00 across all 5 peers × 23 quarters (including KDP mezzanine equity).',
                },
                {
                  title: 'Zero Income Subtotal or Operating Expense Errors',
                  detail: 'Canonical operating_expenses = revenue - cost_of_revenue - operating_income guarantees cross-peer comparability with 0 subtotal discrepancies.',
                },
                {
                  title: 'Contiguous Panel & Referential Integrity',
                  detail: '1,495 canonical USD facts with 0 quarter sequence gaps (2021-Q1 to 2026-Q3), 0 duplicate primary keys, 0 non-USD facts, and 0 foreign-key violations.',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'ratios-and-forecast',
      label: 'Ratios & Backtest',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'Financial Report Pipeline',
      subtitle: 'TTM Peer Ratios & Zero-Leakage 4Q Forecast Backtest',
      lead: 'sql/analytics/peer_ratios.sql computes TTM margins, ROA/ROE, and peer comparison tables. src/forecast/forecaster.py evaluates a driver-based forecast against a seasonal naive baseline on a strict 4-quarter held-out window (2025-Q4 to 2026-Q3).',
      sections: [
        {
          id: 'forecaster-code',
          title: 'Driver parameter estimation & held-out split (src/forecast/forecaster.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'fit_driver_parameters uses only trailing 4-quarter training data—clipping YoY revenue growth to [-15%, +25%]—before generating predictions strictly against prior-year seasonal anchors in train_lookup so zero test-set information leaks backward.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'src/forecast/forecaster.py',
              code: `def fit_driver_parameters(train_df: pd.DataFrame) -> dict[str, float]:
    """Estimate YoY revenue growth, operating margin, and net margin drivers from trailing 4Q."""
    ordered = train_df.sort_values("period_order")
    yoy_series = pd.to_numeric(ordered["revenue_yoy_pct"], errors="coerce").dropna().tail(4)
    rev_yoy_growth = (
        float(np.clip((yoy_series / 100.0).mean(), -0.15, 0.25))
        if not yoy_series.empty
        else 0.0
    )

    op_series = pd.to_numeric(ordered["operating_margin_pct"], errors="coerce").dropna().tail(4)
    op_margin = float((op_series / 100.0).mean()) if not op_series.empty else 0.0

    net_series = pd.to_numeric(ordered["net_margin_pct"], errors="coerce").dropna().tail(4)
    net_margin = float((net_series / 100.0).mean()) if not net_series.empty else 0.0

    return {
        "rev_yoy_growth": round(rev_yoy_growth, 6),
        "op_margin": round(op_margin, 6),
        "net_margin": round(net_margin, 6),
    }`,
            },
          ],
        },
        {
          id: 'backtest-results',
          title: '4-quarter held-out backtest results (2025-Q4 to 2026-Q3)',
          blocks: [
            {
              type: 'table',
              columns: ['METRIC', 'DRIVER MODEL MAPE', 'SEASONAL NAIVE MAPE', 'PEERS WON', 'HONEST MISS NOTE'],
              rows: [
                ['Revenue', '8.72%', '12.14%', '5 / 5', 'Driver outperforms across all peers.'],
                ['Operating Income', '26.69%', '31.63%', '4 / 5', 'Trails Seasonal Naive on KO (36.19% vs. 20.60%).'],
                ['Net Income', '38.50%', '54.72%', '4 / 5', 'Trails Seasonal Naive on KO (24.13% vs. 10.05%).'],
              ],
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'PROGRAMMATIC BACKTEST HONESTY (RULE R7)',
              text: 'The commentary validator inspects PORTFOLIO_OP_WINS_COUNT against PORTFOLIO_PEER_COUNT and rejects any narrative claiming the driver model beat the baseline on all 5 peers for operating income or across every metric.',
            },
          ],
        },
      ],
    },
    {
      id: 'reporting-and-validator',
      label: 'Reports, Validator & CLI',
      group: 'Operations',
      categoryLabel: 'OPERATIONS',
      readTime: '6 MIN READ',
      title: 'Financial Report Pipeline',
      subtitle: 'Excel/PDF Reporting Pack, R1–R8 Validator & Execution',
      lead: 'How src/commentary/validator.py audits generated management narratives across 8 deterministic rules before packaging live-formula Excel workbooks, ReportLab PDFs, and verified fact sheets.',
      sections: [
        {
          id: 'validator-code',
          title: 'Adversarial commentary validator (src/commentary/validator.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Whether drafted deterministically (--mode template), pasted from an external workflow (--mode manual), or generated live (--mode gemini), every commentary draft passes rules R1–R8: required structure, numeric [FACT_ID] grounding (±$0.5M for USD_M, ±0.05% for PCT/RATIO), out-of-scope ticker/company blocking, no advisory ratings, honest backtest consistency, and leaked secret/placeholder screening.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'src/commentary/validator.py',
              code: `REQUIRED_HEADINGS: tuple[str, ...] = (
    "## Executive Summary",
    "## Peer Performance",
    "## Forecast & Risks",
)

PROHIBITED_OUT_OF_SCOPE_TICKERS: tuple[str, ...] = (
    "AAPL", "MSFT", "GOOGL", "GOOG", "NVDA", "TSLA", "AMZN", "META", "JPM",
)

PROHIBITED_PREDICTIVE_PHRASES: tuple[str, ...] = (
    "strong buy", "buy rating", "sell rating", "price target",
    "guaranteed", "will surge", "will outperform the market", "risk-free return",
)

PROHIBITED_PLACEHOLDER_PATTERNS: tuple[str, ...] = (
    "TBD", "TODO", "INSERT_", "PLACEHOLDER", "AIza", "sk-", "ghp_",
)


def _tolerance_for_unit(unit: str) -> float:
    if unit == "USD_M":
        return 0.5
    if unit in ("PCT", "RATIO"):
        return 0.05
    return 0.0`,
            },
          ],
        },
        {
          id: 'deliverables-and-cli',
          title: 'Generated artifacts & reproducible CLI',
          blocks: [
            {
              type: 'list',
              items: [
                {
                  title: 'Live-Formula Excel Pack (reports/fpa_reporting_pack.xlsx)',
                  detail: 'Multi-tab openpyxl workbook containing normalized statements, peer ratio formulas, and forward scenario tables.',
                },
                {
                  title: 'Management Report PDF (reports/management_report.pdf)',
                  detail: 'Automated ReportLab executive briefing pairing charts, peer comparisons, and validated commentary.',
                },
                {
                  title: 'Verification & Adversarial Suite',
                  detail: '29 / 29 pytest checks passing (including 12 / 12 adversarial bad/hallucinated commentary drafts rejected in tests/test_report_commentary.py).',
                },
              ],
            },
            {
              type: 'terminal',
              command: `git clone https://github.com/kamal-hq/fin_report_pipeline.git
cd fin_report_pipeline
$env:SEC_USER_AGENT = "FinReportPipeline contact@example.com"

# 1. Fetch & cache SEC XBRL companyfacts JSON for all 5 peers
python -m src.extract.sec_client

# 2. Run full timed pipeline end-to-end (template | manual | gemini)
python -m src.run_pipeline --mode template

# 3. Run unit & adversarial commentary test suite
python -m pytest -v`,
            },
          ],
        },
      ],
    },
  ],
}
