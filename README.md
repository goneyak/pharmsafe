# PharmSafe

**A pharmacist-facing medication safety reference for pregnancy counselling.**

Pregnancy counselling often requires a pharmacist to locate an ingredient, interpret the reference guidance and distinguish it from the regulatory label within a short consultation. PharmSafe was built around that information-retrieval workflow: searchable medication cards and symptom-based navigation, with the underlying evidence kept separate from the interface.

[Live application](https://pharmsafe.vercel.app) · [Clinical reference notes](references/) · [Data validation](scripts/validate-data.ts)

> **Development-stage reference tool:** The clinical dataset is incomplete and has not been fully reconciled against regulatory labelling. PharmSafe is not a validated clinical decision support system and must not replace authoritative references or professional judgement.

## Product

The current public MVP focuses on pregnancy. It provides:

- Keyword and category-based medication search.
- Structured medication cards with concise counselling notes.
- Symptom- and condition-oriented navigation.
- Safety categories for initial information retrieval, not prescribing decisions.
- Explicit warnings when a record lacks a verified source citation.

The interface is in Korean and is designed for pharmacists practising in South Korea. Lactation content remains an unreleased draft.

![Medication lookup interface](docs/screenshot-main.png)

![Pregnancy symptom and category map](docs/screenshot-map.png)

## Product and engineering decisions

**Structured records instead of generated clinical text.** The application searches static TypeScript records; it does not generate recommendations with an LLM. This keeps each card inspectable and allows structural checks before deployment.

**Separate regulatory labelling from counselling summaries.** A clinical summary and a domestic permit label answer different questions. They are stored separately, with optional fields for indication, formulation and dose. Missing context or source attribution remains a review issue rather than evidence of safety.

**Keep the consultation workflow small.** Keyword search and a symptom/category map provide two ways to locate relevant cards, without requiring a patient profile or a patient-record database. The unreleased lactation dataset remains outside the current application.

## Architecture

```mermaid
flowchart TD
    A[MFDS reference material] --> B[Manual evidence extraction and structuring]
    B --> C[TypeScript medication records]
    D[Category taxonomy] --> E[React search and navigation]
    C --> E
    E --> F[Medication cards and source warnings]
    C --> G[Data integrity checks]
    G --> H[CI: strict typecheck, validation, unit tests, build]
```

**Stack:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Lucide React, Motion and Vercel Analytics.

## Evidence model

The primary reference is the Korean Ministry of Food and Drug Safety (MFDS), [*임부에 대한 의약품 적정사용 정보집 (전문가용)*](https://www.mfds.go.kr/brd/m_218/view.do?seq=33673), 2025 (expert reference on appropriate medication use during pregnancy).

Medication cards are manually reorganised summaries, not an official reproduction of the source database.

| Field | Purpose |
| --- | --- |
| `id` | Unique record identifier |
| `name` | Medication or ingredient name |
| `category` | Navigation and classification |
| `pregnancySafety` | Application-specific safety category |
| `pregnancyNote` | Counselling summary |
| `source` | Source attribution, where available |
| `indication`, `formulation`, `doseNote` | Context for differentiating medication records |
| `permitLabel` | Regulatory labelling, distinct from the application safety category |

The context and regulatory labelling fields are not comprehensively populated. Pregnancy stage, indication, dose, duration, route, comorbidities and concomitant medication must be considered independently. See the [data dictionary and validation boundaries](docs/data-model.md).

## Engineering and validation

The GitHub Actions workflow runs strict TypeScript checking, data integrity checks, 32 unit tests (15 search and 17 validation tests), and the application build. The validation script checks:

- Unique record identifiers and required fields.
- Valid safety category values and reachable UI categories.
- Conflicting labels for identical medication names without distinguishing clinical context.
- Accidental imports of the unreleased lactation dataset.

Source-citation coverage is reported as a warning metric. These checks establish structural integrity, not clinical accuracy.

## Known limitations and clinical review priorities

The existing repository audit documented the following findings. These figures are historical audit results, not a new independent clinical validation.

| Audit finding | Outstanding work |
| --- | --- |
| Source citations present for 64 of 236 records (27%) | Verify and extend record-level source attribution |
| 9 records reference ingredients not found in the cited MFDS document | Identify appropriate sources or remove unsupported records |
| 46 of 132 comparable records differ from domestic permit labels | Review indication, formulation, dose and regulatory context individually |

A difference between a clinical recommendation and a regulatory label does not necessarily indicate an error. The two concepts are deliberately represented separately. However, unresolved differences must not be treated as verified recommendations.

Records lacking source attribution display an explicit warning. Lactation data is not imported by the application and is not part of the current public release.

Further work includes clinical review, source versioning, more complete contextual fields and verification of source redistribution permissions.

## Local development

Use Node.js 22, consistent with the CI environment.

```bash
git clone https://github.com/goneyak/pharmsafe.git
cd pharmsafe
npm ci
npm run dev
```

Open http://localhost:3000.

```bash
npm run lint
npm test
npm run build
```

## Repository structure

```text
pharmsafe/
├── .github/workflows/         # CI configuration
├── docs/                      # Screenshots and visual assets
├── references/                # Clinical source notes and official links
├── scripts/                   # Data integrity validation
│   └── validate-data.ts
├── src/
│   ├── data/
│   │   ├── medications.ts     # Pregnancy medication records
│   │   ├── medications.lactation.ts # Unreleased draft
│   │   ├── categories.ts      # Navigation taxonomy
│   │   └── clinical-guides.ts # Existing clinical guidance text
│   ├── components/           # Page, search, map and medication card UI
│   ├── domain/               # Search and validation functions
│   └── App.tsx                # Application state and composition
├── tests/                    # Search and validation regression tests
├── package.json
└── LICENSE
```

## Privacy

The application is designed for reference lookup rather than patient-specific record collection. Vercel Analytics is used for aggregate traffic monitoring. No patient health information is required to use the lookup interface.

## License

Application code is licensed under the [MIT License](LICENSE). Third-party clinical reference materials remain subject to their respective rights and terms.
