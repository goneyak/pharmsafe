# PharmSafe

**A pharmacist-facing medication safety reference for pregnancy, breastfeeding and geriatric counselling.**

[Live application](https://pharmsafe.vercel.app) · [Clinical references](references/README.md) · [CI workflow](.github/workflows/ci.yml)

PharmSafe brings medication lookup and symptom-based navigation into a single Korean-language interface designed for pharmacists in South Korea.

> **Development-stage reference:** Source verification is ongoing. Confirm medication information against authoritative references and professional judgement before patient care; the application is not a clinically validated decision-support system.

## Motivation

Pregnancy counselling requires pharmacists to find relevant ingredients, interpret clinical guidance and consider regulatory labelling within a short consultation. PharmSafe is designed around this information-retrieval workflow, making structured medication summaries easier to locate and inspect.

## Product

The application covers pregnancy, breastfeeding (lactation) and geriatric medication information.

- Keyword search by medication name or representative brand name.
- Symptom- and condition-based navigation through a category map.
- Structured medication cards with counselling summaries and simplified safety categories.
- Source-page or product-label references where recorded, with an explicit warning for cards lacking any source attribution.

The lactation guide summarises LactMed® records in Korean and shows domestic (South Korean) product labelling next to each safety category. The categories follow two MFDS sources, the breastfeeding-caution list in its drug utilization review (DUR) data and the breastfeeding guide, together with LactMed; domestic labelling is displayed separately and does not change the category. Ingredients that none of these covers are graded from the WHO recommendations on breastfeeding and maternal medication (2002) when these list them, and are otherwise shown as ungraded (등급 없음) with their domestic labelling only.

The geriatric guide has one card per ingredient, grouped into six drug classes. Each card shows the dose for older adults and the contraindicated conditions stated in domestic product labelling, conditions that raise the risk further, and alternatives. A pharmacist assigned the categories on the basis of the MFDS DUR list for older adults and the Korean list of potentially inappropriate medications (2018). Only these six classes are covered so far, and the page states that a missing drug is not a safe drug.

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

## Dataset and engineering verification

The primary reference for pregnancy is the Korean Ministry of Food and Drug Safety (MFDS), [*임부에 대한 의약품 적정사용 정보집 (전문가용)*](https://www.mfds.go.kr/brd/m_218/view.do?seq=33673), 2025 (expert reference on appropriate medication use during pregnancy).

The lactation records draw on the [Drugs and Lactation Database (LactMed®)](https://www.ncbi.nlm.nih.gov/books/NBK501922/), courtesy of the U.S. National Library of Medicine, together with MFDS product labelling, the MFDS [DUR breastfeeding-caution list](https://nedrug.mfds.go.kr/pbp/CCBAJ01), the MFDS breastfeeding guide and, for four vitamins, [*Breastfeeding and maternal medication*](https://iris.who.int/handle/10665/62435) (WHO, 2002). They are Korean summaries and may not reflect the most current LactMed data. NLM and the authors and reviewers of LactMed assume no liability for errors in translation and do not endorse this application.

The geriatric records draw on MFDS product labelling, the MFDS [DUR notice for older adults (No. 2026-551)](https://www.mfds.go.kr/brd/m_76/view.do?seq=16410), the [Korean list of potentially inappropriate medications](https://pmc.ncbi.nlm.nih.gov/articles/PMC7387587/) (2018) and the [Korean Anticholinergic Burden Scale](https://pmc.ncbi.nlm.nih.gov/articles/PMC7391507/) (2020). Alternatives also refer to the [American Geriatrics Society list of alternatives](https://doi.org/10.1111/jgs.19500) (2025).

| Engineering evidence | Current scope |
| --- | --- |
| Pregnancy dataset | 284 information cards, rather than 284 unique ingredients |
| Lactation dataset | 142 ingredient cards, nine of them ungraded; 7,373 domestic non-prescription product names mapped to them for search |
| Geriatric dataset | 75 ingredient cards in six drug classes; 2,107 domestic prescription and non-prescription product names mapped to them for search |
| Search tests | 69 unit tests |
| Validation tests | 59 unit tests |
| Navigation tests | 5 unit tests |
| Continuous integration | TypeScript checking, dataset validation, unit tests and production build |

The structural validator checks required fields, identifiers, category membership, allowed safety and regulatory-label values, source metadata and conflicting classifications. Pregnancy, lactation and geriatric records and the two product tables are checked separately.

Source-page attribution is recorded for 275 of 284 cards; six more cite domestic product labels without page numbers. Clinical evidence review and reconciliation of regulatory-label differences remain separate from structural validation. See the [data model and quality controls](docs/data-model.md) for validation boundaries and clinical review priorities.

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

PharmSafe is designed for reference lookup without requiring a patient profile or patient-record database. Vercel Analytics is used for traffic monitoring. Messages sent through the feedback form are delivered to the maintainer by email through [Web3Forms](https://web3forms.com); the form asks users not to include patient information.

Application code is licensed under the [MIT License](LICENSE). Third-party clinical reference materials remain subject to their respective rights and terms.
