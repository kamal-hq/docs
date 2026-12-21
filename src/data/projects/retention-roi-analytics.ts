import type { ProjectDocumentation } from '../docs'

export const retentionRoiAnalyticsDocs: ProjectDocumentation = {
  slug: 'retention-roi-analytics',
  updatedLabel: 'RELEASE v1.0.0',
  pages: [
    {
      id: 'overview',
      label: 'Problem & Star Schema',
      group: 'Getting Started',
      categoryLabel: 'GETTING STARTED',
      readTime: '6 MIN READ',
      title: 'Retention & ROI Analytics',
      subtitle: 'Business Problem, Empirical Baseline & 6-Table Star Schema',
      lead: 'An end-to-end retention, RFM segmentation, churn-risk, and campaign economics system built on the Olist Brazilian E-Commerce dataset (CC BY-NC-SA 4.0)—paired with a live-formula Excel ROI simulator, a 179.5 KB aggregated 3-page Power BI model, and an executive decision memo.',
      sections: [
        {
          id: 'headline-findings',
          title: 'Headline retention findings & capital allocation',
          blocks: [
            {
              type: 'paragraph',
              text: 'Across 93,358 delivered unique customers in the 2016–2018 Olist marketplace cohort, 97.00% purchase once and never return. Before funding CRM or discount campaigns, this project measures where customers drop off, distinguishes genuine repeat visits from split-checkout noise, evaluates observational repeat drivers, and tests break-even uplift for each campaign.',
            },
            {
              type: 'principles',
              items: [
                {
                  num: '01',
                  title: '2.09% True >24h Repeat Rate',
                  body: 'Headline repeat rate is 3.00% (2,801 / 93,358), but 30.45% (853 customers) reorder within <24h as split multi-seller checkouts—leaving 2.09% (1,948) true >24h repeat buyers.',
                },
                {
                  num: '02',
                  title: '2.28% Right-Censored 90d Retention',
                  body: 'For eligible customers (<= 2018-05-31, n=75,320), 90-day retention is 2.28% (1,714) including same-day orders and 1.99% (1,502) strictly >0 days; 68.08% of repeats happen within 90 days.',
                },
                {
                  num: '03',
                  title: 'Selective Campaign Funding',
                  body: 'Modeled ROI favors S1 New High-Value (+59.94%) and S2 Cross-Sell (+46.90%), while rejecting S4 15% Late-Delivery Recovery (-57.70% ROI, 4.73 pp break-even).',
                },
              ],
            },
          ],
        },
        {
          id: 'star-schema',
          title: '6-table SQLite star schema overview',
          blocks: [
            {
              type: 'table',
              columns: ['TABLE', 'ROLE', 'GRAIN / COVERAGE'],
              rows: [
                ['dim_date', 'Dimension', 'Calendar date attributes for purchase and cohort joins.'],
                ['dim_customer', 'Dimension', '93,358 delivered unique customer_unique_id records with first_delivered_cohort_month.'],
                ['dim_product', 'Dimension', 'SKU metadata with English categories (610 NULL + 2 unmapped categories resolved).'],
                ['dim_seller', 'Dimension', 'Marketplace seller identifiers and geography.'],
                ['fact_orders', 'Fact', '99,441 all-status orders (96,478 delivered; R$ 13.22M delivered item revenue).'],
                ['fact_items', 'Fact', 'Order-item line grain reconciled cleanly to order-level totals.'],
              ],
            },
            {
              type: 'callout',
              variant: 'note',
              title: 'DATASET LICENSE & ATTRIBUTION',
              text: 'Built on the Brazilian E-Commerce Public Dataset by Olist (Kaggle: olistbr/brazilian-ecommerce), licensed CC BY-NC-SA 4.0. Raw CSVs, SQLite databases, and row-level dashboard/exports/ files are excluded from the repository.',
            },
          ],
        },
      ],
    },
    {
      id: 'reconciliation-and-traps',
      label: 'Reconciliation & Traps',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'Retention & ROI Analytics',
      subtitle: 'Staging-to-Warehouse Reconciliation & 4 Olist Data Traps',
      lead: 'How src/build_warehouse.py and src/reconcile.py prevent silent revenue fan-out and double counting across 17 automated control totals and 3 raw-order spot checks.',
      sections: [
        {
          id: 'data-traps',
          title: '4 Olist data traps caught & neutralized',
          blocks: [
            {
              type: 'table',
              columns: ['DATA TRAP', 'FAILURE MODE IF IGNORED', 'FIX APPLIED'],
              rows: [
                [
                  'customer_id vs. customer_unique_id',
                  'Olist assigns a new customer_id per order, making repeat rate appear to be 0%.',
                  'Mapped every order to customer_unique_id at true buyer grain.',
                ],
                [
                  '547 multi-review orders',
                  'Joining stg_order_reviews directly duplicates order revenue 2x–3x.',
                  'Deduplicated deterministically by latest review_answer_timestamp, review_creation_date, and review_id.',
                ],
                [
                  '103,886 split-payment rows',
                  'Voucher + card splits fan out order rows during joins.',
                  'Pre-aggregated stg_order_payments to order_id grain before joining fact_orders.',
                ],
                [
                  '610 NULL + 2 unmapped categories',
                  'Inner joins drop real revenue for unmapped Portuguese names (pc_gamer, small_kitchen_appliances).',
                  'Explicit fallback mappings preserve 100% of delivered revenue (0.00 BRL delta).',
                ],
              ],
            },
          ],
        },
        {
          id: 'reconcile-code',
          title: 'Automated control totals & raw-order spot checks (src/reconcile.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'reconcile.py verifies 17 staging-to-warehouse control totals plus 3 full-lineage single-order spot checks across item count, item price, freight, summed split payments, and latest review score. Every check passes with 0.00 BRL delta and 0 foreign-key violations.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'src/reconcile.py',
              code: `def _make_check(
    name: str,
    expected: int | float,
    actual: int | float,
    tolerance: float = 0.0,
) -> dict[str, Any]:
    delta = round(float(actual) - float(expected), 4)
    passed = abs(delta) <= tolerance
    return {
        "name": name,
        "expected": expected,
        "actual": actual,
        "delta": delta,
        "tolerance": tolerance,
        "passed": passed,
    }


def _spot_check_order(conn: sqlite3.Connection, label: str, order_id: str) -> dict[str, Any]:
    raw_items = conn.execute(
        """
        SELECT COUNT(*), ROUND(COALESCE(SUM(price), 0.0), 2), ROUND(COALESCE(SUM(freight_value), 0.0), 2)
        FROM stg_order_items
        WHERE order_id = ?
        """,
        (order_id,),
    ).fetchone()
    raw_pay = conn.execute(
        "SELECT ROUND(COALESCE(SUM(payment_value), 0.0), 2) FROM stg_order_payments WHERE order_id = ?",
        (order_id,),
    ).fetchone()
    raw_rev = conn.execute(
        """
        SELECT CAST(review_score AS INTEGER)
        FROM stg_order_reviews
        WHERE order_id = ?
        ORDER BY COALESCE(review_answer_timestamp, '') DESC,
                 COALESCE(review_creation_date, '') DESC,
                 review_id DESC
        LIMIT 1
        """,
        (order_id,),
    ).fetchone()`,
            },
          ],
        },
      ],
    },
    {
      id: 'cohorts-rfm-and-logit',
      label: 'Cohorts, RFM & Logit',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '7 MIN READ',
      title: 'Retention & ROI Analytics',
      subtitle: 'Right-Censored Cohorts, Business-Tier RFM & Logit Drivers',
      lead: 'Hand-structured SQL marts (01_cohort_retention.sql, 02_rfm_segmentation.sql) paired with statsmodels logistic regression and Mann-Whitney U ROC-AUC scoring in src/analyze.py.',
      sections: [
        {
          id: 'cohort-sql',
          title: 'Right-censored 90-day cohort retention (01_cohort_retention.sql)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Customers acquired inside the final 90 days of the dataset lack a full observation window. mart_kpi_summary applies a dynamic cutoff (max_delivered_ts - 90 days -> 2018-05-31, n=75,320) and reports both same-day-inclusive (2.28%) and strict >0-day (1.99%) retention rates.',
            },
            {
              type: 'code',
              language: 'sql',
              filename: 'sql/analytics/01_cohort_retention.sql',
              code: `    (SELECT max_delivered_date FROM max_deliv) AS max_delivered_date,
    date((SELECT max_delivered_ts FROM max_deliv), '-90 days') AS cohort_90d_cutoff_date,
    SUM(
        CASE WHEN cs.t1 <= datetime((SELECT max_delivered_ts FROM max_deliv), '-90 days') THEN 1 ELSE 0 END
    ) AS eligible_90d_customers,
    SUM(
        CASE
            WHEN cs.t1 <= datetime((SELECT max_delivered_ts FROM max_deliv), '-90 days')
             AND cs.t2 IS NOT NULL
             AND (julianday(cs.t2) - julianday(cs.t1)) <= 90.0
            THEN 1 ELSE 0
        END
    ) AS retained_90d_incl_same_day,
    SUM(
        CASE
            WHEN cs.t1 <= datetime((SELECT max_delivered_ts FROM max_deliv), '-90 days')
             AND cs.t2 IS NOT NULL
             AND (julianday(cs.t2) - julianday(cs.t1)) > 0.0
             AND (julianday(cs.t2) - julianday(cs.t1)) <= 90.0
            THEN 1 ELSE 0
        END
    ) AS retained_90d_strict_gt0,`,
            },
          ],
        },
        {
          id: 'rfm-sql',
          title: 'Business-tier RFM segmentation (02_rfm_segmentation.sql)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Because ~97% of customers have frequency = 1, applying NTILE(5) to F collapses ties arbitrarily. Instead, F uses explicit business tiers (1 / 2 / 3+) while R and M use NTILE(5). New High-Value (14,479 customers, R$ 3.87M, 29.25% of revenue) and At-Risk High-Value (6,934 customers, R$ 1.73M, 13.09%) hold 42.34% of revenue at 0% repeat.',
            },
            {
              type: 'code',
              language: 'sql',
              filename: 'sql/analytics/02_rfm_segmentation.sql',
              code: `        NTILE(5) OVER (ORDER BY recency_days DESC, customer_unique_id ASC) AS r_score,
        CASE
            WHEN frequency >= 3 THEN 3
            WHEN frequency = 2 THEN 2
            ELSE 1
        END AS f_score,
        NTILE(5) OVER (ORDER BY monetary_brl ASC, customer_unique_id ASC) AS m_score
    FROM cust_agg
)
SELECT
    CASE
        WHEN f_score >= 2 AND r_score >= 4 THEN 'Champions'
        WHEN f_score >= 2 AND r_score <= 3 THEN 'Loyal Repeat (Cooling)'
        WHEN f_score = 1 AND r_score >= 4 AND m_score >= 4 THEN 'New High-Value'
        WHEN f_score = 1 AND r_score >= 4 AND m_score <= 3 THEN 'New Standard'
        WHEN f_score = 1 AND r_score = 3 AND m_score >= 4 THEN 'At-Risk High-Value'
        WHEN f_score = 1 AND r_score = 3 AND m_score <= 3 THEN 'Cooling Single-Order'
        ELSE 'Hibernating / Lost'
    END AS rfm_segment`,
            },
          ],
        },
        {
          id: 'logit-drivers',
          title: 'Correlational Logit repeat drivers (n = 92,735)',
          blocks: [
            {
              type: 'table',
              columns: ['FEATURE', 'ODDS RATIO (OR)', 'MODEL METRICS / INTERPRETATION'],
              rows: [
                ['bed_bath_table', '1.72', 'Positive repeat association relative to baseline category.'],
                ['furniture_decor', '1.60', 'Positive repeat association (targeted in S2 cross-sell).'],
                ['sports_leisure', '1.46', 'Positive repeat association (targeted in S2 cross-sell).'],
                ['first_order_item_count', '1.25', 'Multi-item baskets show higher repeat propensity.'],
                ['review_score', '1.04 (p = 0.0088)', 'Modest positive association per review star.'],
                ['log_first_order_revenue', '0.8854', 'Higher single-ticket spend slightly lowers repeat odds.'],
              ],
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'CORRELATION ≠ CAUSATION (ROC-AUC 0.6525, PSEUDO-R² 0.0304)',
              text: 'The statsmodels Logit output (ROC-AUC computed via rank-based Mann-Whitney U in src/analyze.py) captures historical observational associations in 2016–2018 orders—not causal effects. Actual campaign uplift requires the recommended 10% randomized holdout A/B test.',
            },
          ],
        },
      ],
    },
    {
      id: 'campaign-economics',
      label: 'Campaign Economics & ROI',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'Retention & ROI Analytics',
      subtitle: 'Unit Economics, Break-Even Uplift & Sensitivity Grids',
      lead: 'Parameterized campaign simulation in src/economics.py paired with an editable live-formula Excel workbook (reports/campaign_roi_simulator.xlsx) testing uplift (0.5%–3.0%) × gross margin (20%–40%).',
      sections: [
        {
          id: 'economics-code',
          title: 'Campaign simulation formula (src/economics.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Every scenario computes contribution per incremental order directly as AOV × (gross_margin − discount_pct), deducting fixed and per-contact costs to surface exact break-even uplift in percentage points.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'src/economics.py',
              code: `    contribution_per_order = aov * (margin - discount)
    campaign_cost = fixed_cost + (n * contact_cost)
    incremental_orders = n * uplift
    incremental_gross_revenue = incremental_orders * aov
    discount_cost = incremental_orders * aov * discount
    incremental_net_revenue = incremental_gross_revenue - discount_cost
    incremental_gross_profit = incremental_orders * contribution_per_order
    net_profit = incremental_gross_profit - campaign_cost
    roi_pct = round(100.0 * net_profit / campaign_cost, 2) if campaign_cost > 0 else None

    if contribution_per_order > 0:
        breakeven_orders = campaign_cost / contribution_per_order
        breakeven_uplift_pct = breakeven_orders / n
        breakeven_uplift_pp = round(100.0 * breakeven_uplift_pct, 3)`,
            },
          ],
        },
        {
          id: 'scenario-table',
          title: 'Modeled scenario comparison (2nd+ AOV R$ 122.89, 30% assumed margin)',
          blocks: [
            {
              type: 'table',
              columns: ['SCENARIO', 'AUDIENCE', 'VOUCHER', 'BREAK-EVEN UPLIFT', 'MODELED PROFIT & ROI', 'VERDICT'],
              rows: [
                [
                  'S1 — New High-Value CRM',
                  '14,479',
                  '5%',
                  '0.94 pp',
                  '+R$ 2,500.62 (+59.94% ROI at +1.50 pp)',
                  'APPROVE',
                ],
                [
                  'S2 — Home/Decor/Sports Cross-Sell',
                  '11,898',
                  '8%',
                  '1.36 pp',
                  '+R$ 2,053.84 (+46.90% ROI at +2.00 pp)',
                  'APPROVE',
                ],
                [
                  'S4 — Late-Delivery Recovery',
                  '4,038',
                  '15%',
                  '4.73 pp',
                  '-R$ 2,030.31 (-57.70% ROI)',
                  'REJECT',
                ],
              ],
            },
            {
              type: 'callout',
              variant: 'note',
              title: 'MODELED SCENARIOS ≠ OBSERVED FACTS',
              text: 'Olist does not include COGS, fulfillment overhead, or CRM tooling costs. The 30% gross margin, contact costs, discounts, and uplift rates are explicit editable inputs inside reports/campaign_roi_simulator.xlsx.',
            },
          ],
        },
      ],
    },
    {
      id: 'powerbi-and-cli',
      label: 'Power BI, Memo & CLI',
      group: 'Operations',
      categoryLabel: 'OPERATIONS',
      readTime: '5 MIN READ',
      title: 'Retention & ROI Analytics',
      subtitle: 'Aggregated Power BI Model, Executive Memo & Reproduction',
      lead: 'Exporting pre-aggregated marts (including mart_churn_risk_summary) keeps the committed 3-page Power BI .pbix compact at 179.5 KB with zero row-level 93k-customer bloat.',
      sections: [
        {
          id: 'deliver-code',
          title: 'Aggregated Power BI mart exporter (src/deliver.py)',
          blocks: [
            {
              type: 'code',
              language: 'python',
              filename: 'src/deliver.py',
              code: `EXPORT_MART_TABLES: tuple[str, ...] = (
    "mart_kpi_summary",
    "mart_cohort_retention",
    "mart_rfm_segment_summary",
    "mart_second_purchase_funnel",
    "mart_reorder_timing_buckets",
    "mart_customer_churn_risk",
    "mart_segment_ltv",
    "mart_campaign_scenarios",
    "mart_roi_sensitivity",
)`,
            },
            {
              type: 'list',
              items: [
                {
                  title: '3-Page Power BI Dashboard (dashboard/retention_roi_dashboard.pbix)',
                  detail: 'Compact 179.5 KB aggregated model (including mart_churn_risk_summary) with PDF export and screenshots: Page 1 (The Problem), Page 2 (Why Customers Leave), Page 3 (What To Do & ROI).',
                },
                {
                  title: 'Executive Decision Memo & Companion Figures',
                  detail: '2-page recommendation memo (docs/decision_memo.md), live-formula campaign_roi_simulator.xlsx, cohort heatmap & page companion PNGs (reports/figures/), and 17 / 17 passing pytest checks.',
                },
              ],
            },
          ],
        },
        {
          id: 'cli-commands',
          title: 'End-to-end reproduction commands',
          blocks: [
            {
              type: 'terminal',
              command: `git clone https://github.com/kamal-hq/retention_roi_analytics.git
cd retention_roi_analytics

# Place the 9 Olist CSV files in data/raw/ then run:
python -m src.audit --strict
python -m src.load_raw
python -m src.build_warehouse
python -m src.reconcile
python -m src.analyze
python -m src.economics
python -m src.deliver

# Run self-contained test suite (no external download needed)
python -m pytest -v`,
            },
          ],
        },
      ],
    },
  ],
}
