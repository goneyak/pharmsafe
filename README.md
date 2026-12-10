# PharmSafe

**A pharmacist-facing medication safety reference for pregnancy counselling.**

[Live application](https://pharmsafe.vercel.app) · [Clinical references](references/README.md) · [CI workflow](.github/workflows/ci.yml)

PharmSafe brings medication lookup and symptom-based navigation into a single Korean-language interface designed for pharmacists in South Korea.

> **Development-stage reference:** The clinical dataset is incomplete, with unverified source attribution and unresolved regulatory-label differences. Confirm information against authoritative references and professional judgement before using it in patient care. The application is not a clinically validated decision-support system.

## Motivation

Pregnancy counselling requires pharmacists to find relevant ingredients, interpret clinical guidance and consider regulatory labelling within a short consultation. PharmSafe is designed around this information-retrieval workflow, making structured medication summaries easier to locate and inspect.

## Product

The current MVP focuses on pregnancy medication information.

- Keyword search by medication name or representative brand name.
- Symptom- and condition-based navigation through a category map.
- Structured medication cards with counselling summaries and simplified safety categories.
- Source-page references where recorded, with an explicit warning for cards lacking source-page attribution.

Lactation information is outside the current application scope; the interface provides a coming-soon page.

![Medication lookup interface](docs/screenshot-main.png)

![Pregnancy symptom and category map](docs/screenshot-map.png)

## Engineering design

**Structured information retrieval.** The application searches static TypeScript records rather than generating clinical text with an LLM. Search normalizes case, whitespace and Unicode composition, supporting Korean input and category-based filtering.

**Context-aware data model.** The schema separates counselling summaries from regulatory-label fields and supports indication, formulation and dose context. These optional fields are not comprehensively populated; the current cards do not display regulatory labels or dedicated dose-context fields.

**Data quality controls.** Search and record validation are implemented as domain functions, separate from the React interface. Automated checks cover record structure, category membership, conflicting classifications and source metadata.

## Architecture

```mermaid
flowchart TD
    A[Clinical reference material] --> B[Manual extraction and structuring]
    B --> C[TypeScript medication records]
    D[Category taxonomy] --> E[Search and navigation]
    C --> E
    E --> F[React medication cards]
    G[Category guidance text] --> F
    C --> H[Structural validation]
    D --> H
    H --> I[CI: typecheck, tests, build]
```

**Technical stack:** React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Motion · Lucide React · Vercel Analytics

## Evidence and validation

The primary reference is the Korean Ministry of Food and Drug Safety (MFDS), [*임부에 대한 의약품 적정사용 정보집 (전문가용)*](https://www.mfds.go.kr/brd/m_218/view.do?seq=33673), 2025 (expert reference on appropriate medication use during pregnancy).

| Engineering evidence | Current scope |
| --- | --- |
| Medication dataset | 236 information cards, rather than 236 unique ingredients |
| Search tests | 15 unit tests |
| Validation tests | 17 unit tests |
| Continuous integration | TypeScript checking, dataset validation, unit tests and production build |

The structural validator checks required fields, identifiers, category membership, allowed safety and regulatory-label values, source metadata and conflicting classifications. It also checks the pregnancy dataset and scans application source for references to the lactation draft.

Clinical content requires a separate evidence-review process. Source-page coverage remains incomplete (64 of 236 records), and the presence of a page number does not establish clinical accuracy. See the [data model and quality controls](docs/data-model.md) for validation boundaries and clinical review priorities.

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

| Path | Purpose |
| --- | --- |
| `src/data/` | Medication records, category taxonomy and clinical guidance |
| `src/components/` | Search, symptom map, navigation and medication card UI |
| `src/domain/` | Search and structural validation functions |
| `scripts/` | Dataset validation entry point |
| `tests/` | Search and validation regression tests |
| `docs/` | Data model and visual documentation |
| `references/` | Clinical reference notes and publisher links |

## Documentation

- [Data model and quality controls](docs/data-model.md) — schema, validation and clinical review priorities
- [Clinical references](references/README.md) — official publication and source-use considerations
- [Maintenance scripts](scripts/README.md) — development and verification commands

## Privacy and license

PharmSafe is designed for reference lookup without requiring a patient profile or patient-record database. Vercel Analytics is used for traffic monitoring.

Application code is licensed under the [MIT License](LICENSE). Third-party clinical reference materials remain subject to their respective rights and terms.
