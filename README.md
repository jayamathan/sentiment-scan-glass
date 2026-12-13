# BlueKaktus

**A fashion customer-feedback analytics prototype.** BlueKaktus brings simulated product reviews, sentiment summaries, product comparisons, and report exports into one interactive workspace.

[Open the live prototype](https://sentiment-scan-glass.lovable.app) · [Open the Lovable project](https://lovable.dev/projects/dab228ec-835f-47b7-9f1d-a0c71f6612fa)

> BlueKaktus is currently a demonstration prototype. Its datasets, analysis, sign-in, and integration activity are simulated; it does not collect live marketplace reviews or run a production AI model.

## The product problem

Fashion teams receive detailed feedback about fit, comfort, quality, and style, but star ratings alone make those themes difficult to compare across products. BlueKaktus demonstrates how a focused feedback workspace could help teams explore sentiment, spot recurring topics, compare products, and prepare a shareable summary.

## What you can explore

- **Dashboard:** switch between three fashion sample collections and review their sentiment summaries, trends, keywords, and products.
- **Sentiment Analysis:** inspect sentiment trends, keyword groups, and individual sample reviews.
- **Product Insights:** compare product and category performance, examine attributes, and open product details.
- **Sample Data:** browse collections and preview their product and review records.
- **Reports:** generate a demo report, view sample reports, create a custom report, and download report data as CSV or JSON.
- **Evaluator guide:** switch between merchandising and CX/quality perspectives, open a short guided tour, and inspect an explicitly simulated commerce-event feed.

## 60-second walkthrough

1. Sign in to the prototype using its demo sign-in form. The current sign-in flow is simulated and is not suitable for real accounts.
2. On the dashboard, change the sample collection and compare the displayed sentiment and product summaries.
3. Open **Sentiment Analysis** to explore the generated review themes, then visit **Product Insights** for category and product comparisons.
4. Open **Reports** or **Sample Data** and download a CSV or JSON export. The browser creates the file from the current in-memory sample records.
5. Use the evaluator guide to switch personas or view the simulated event feed. Its entries are examples, not live Shopify or Amazon activity.

## Data and analysis boundaries

The current app uses generated in-memory data. Review text is sample copy, dates and sentiment scores are generated for demonstration, sentiment labels are assigned from star ratings, and keywords come from predefined lists. There is no live scraping, connected commerce account, external AI inference, or server-side persistence. Saved report changes last only for the current page session.

Collection metadata lists 40 women's apparel products, 35 men's casual products, and 30 accessories products. The current product arrays contain a smaller representative set of six product records per collection; the review arrays contain 650, 520, and 480 generated reviews respectively.

The sign-in screen is also a front-end simulation. Do not enter real credentials or sensitive customer information. Before production use, replace demo sign-in with managed authentication, persist workspace data securely, connect an approved analysis service, and implement verified marketplace integrations and access controls.

## Technology and structure

- **Frontend:** React, TypeScript, and Vite
- **UI:** Tailwind CSS, shadcn/ui, Radix UI, and Lucide icons
- **Charts:** Recharts
- **Navigation:** React Router
- **State and demo data:** React context and typed in-memory data helpers

```text
src/
├── components/     Shared interface, charts, and evaluator guide
├── contexts/       Demo sign-in state
├── data/           Generated fashion products, reviews, and analysis helpers
├── lib/            Shared utilities, including CSV/JSON downloads
└── pages/          Dashboard, sentiment, product, report, and sample-data views
```

## Run locally

```sh
npm install
npm run dev
```

## Next production steps

1. Replace simulated authentication and in-memory records with secure managed services.
2. Add a real, privacy-reviewed sentiment and aspect-analysis pipeline, with evaluation against labeled fashion reviews.
3. Connect commerce platforms through authorized APIs or verified webhooks; do not scrape without permission.
4. Persist reports and datasets with workspace-level access controls, retention rules, and audit history.
5. Validate insights with fashion merchandising, product quality, and customer-experience teams before using them for operational decisions.