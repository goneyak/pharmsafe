# Maintenance scripts

[`validate-data.ts`](validate-data.ts) is the dataset validation entry point. Run commands from the repository root using Node.js 22.

```bash
npm ci
npm run lint
npm test
npm run build
```

[`prerender.tsx`](prerender.tsx) runs at the end of `npm run build`. It writes the landing page and both guides to `dist/` as complete HTML with their own title, description and canonical address, and stops the build if any card is missing. It also writes `sitemap.xml` and `robots.txt`. A new screen needs an entry in `src/domain/page-meta.ts`. The canonical address comes from `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel sets to the production domain.

`npm test` runs structural dataset validation followed by the search and validation unit tests. To run only the dataset checks:

```bash
npx tsx scripts/validate-data.ts
```

The validator reports source-page coverage and checks structural consistency, conflicting classifications, the lactation dataset and the lactation product table. Clinical evidence review is described in the [data model and quality controls](../docs/data-model.md).
