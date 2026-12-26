# Medication data model and quality controls

PharmSafe uses static TypeScript medication records and a category taxonomy to support information retrieval. The data model, structural checks and clinical evidence review are separate layers.

## Data sources in the application

- [Pregnancy records and Medication interface](../src/data/medications.ts)
- [Lactation records and LactationRecord interface](../src/data/lactation.ts), checked by a [separate validator](../src/domain/lactation-validation.ts)
- [Lactation product table](../src/data/lactation-products.ts), which maps domestic non-prescription product names to lactation cards for [search](../src/domain/lactation-search.ts)
- [Geriatric records and SeniorDrug interface](../src/data/senior-drugs.ts), checked by a [separate validator](../src/domain/senior-validation.ts)
- [Geriatric product table](../src/data/senior-products.ts), which maps domestic prescription and non-prescription product names to geriatric cards for [search](../src/domain/senior-search.ts)
- [Category taxonomy](../src/data/categories.ts)
- [Category guidance](../src/data/clinical-guides.ts)
- [Structural validator](../src/domain/medication-validation.ts) and [validation entry point](../scripts/validate-data.ts)

## Data dictionary

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| id | string | Yes | Unique record identifier, not a standard drug code |
| category | string | Yes | Korean navigation category |
| name | string | Yes | Display name; may include multiple ingredients |
| pregnancySafety | SafetyLevel | Yes | Application-specific clinical summary category |
| pregnancyNote | string | Yes | Counselling summary |
| brands | string | No | Representative brand names |
| formulation | string | No | Formulation-specific context |
| doseNote | string | No | Dose-specific context |
| indication | string | No | Indication-specific context |
| permitLabel | PermitLabel | No | Domestic regulatory labelling category |
| source | object | No | Reference metadata |
| source.document | string | If source exists | Reference document name |
| source.part | string | No | Section or entry locator; product names and check date for product labels |
| source.page | number | No | Positive integer page locator |
| lactationSafety | SafetyLevel | No | Not used; lactation information has its own dataset |
| lactationNote | string | No | Not used; lactation information has its own dataset |

`SafetyLevel` is the union `safe`, `caution`, and `avoid`, displayed as 우선 고려, 신중 사용, and 회피 권고. These categories summarize information for lookup; they do not establish safety for an individual patient. Lactation records add `ungraded`, displayed as 등급 없음, for ingredients that LactMed, the MFDS breastfeeding guide, the MFDS DUR breastfeeding-caution list and the WHO recommendations (2002) do not cover; it means no information, not low or high risk.

`PermitLabel` is shorthand for the inline union `contraindicated`, `cautious`, and `noRestriction`. Missing regulatory information does not mean that no restrictions apply.

## Record granularity and navigation

A record is an information card, not necessarily a unique active ingredient or authorised product. Indication, dose and formulation may materially change the clinical interpretation.

The taxonomy uses `CATEGORY_LEAVES` and `CATEGORY_PARENTS`. Parent groups can overlap; the taxonomy supports navigation rather than defining a mutually exclusive clinical ontology.

The search function normalizes Unicode to NFC, trims and collapses whitespace, and performs case-insensitive substring matching on names and representative brands. Queries of two or more characters also match alternative names in `src/data/search-aliases.ts` (official Korean spellings and Korean names for ingredients listed only in English); aliases are not displayed. Parent categories resolve to their child categories.

## Current dataset and presentation

The reviewed pregnancy dataset contains 284 records.

| Optional field | Records containing the field |
| --- | ---: |
| brands | 239 |
| source (with page) | 273 |
| source (product label, no page) | 6 |
| indication | 24 |
| formulation | 20 |
| doseNote | 0 |
| permitLabel | 0 |

Medication cards display the safety category, counselling summary, representative brands, indication and formulation when present, and source-page information. Dedicated dose-context and regulatory-label fields are not currently displayed.

The category guidance text is stored separately in `clinical-guides.ts` and rendered in the medication list. It currently lacks a per-entry source-page schema. Both card summaries and category guidance require evidence review.

## Implemented validation

Run `npm test` from the repository root to execute dataset validation and 102 unit tests.

| Control | Current behaviour |
| --- | --- |
| Unique identifiers | Fails on duplicate IDs |
| Required fields | Fails on missing, blank or non-string required values |
| Optional context and brand fields | Fails if a supplied value is not a string |
| Pregnancy safety enum | Fails on unsupported values |
| Regulatory label enum | Fails on unsupported supplied values |
| Category membership | Fails if category is absent from the combined taxonomy |
| Conflicting classifications | Groups by trimmed, lowercased display name; compares pairs of records with different safety categories |
| Context differentiation | Warns if both records contain a differing indication, formulation or dose-context value; otherwise fails on the conflict |
| Source metadata | Validates document name, optional section and positive integer page |
| Citation coverage | Counts records with valid source-page metadata and warns when incomplete |
| Lactation boundary | Rejects lactation fields in pregnancy records and scans source files for string references to an old draft file |
| Lactation records | Checks identifiers, names, safety and label values, product codes, sources (required for a graded record, not allowed for an ungraded one; the WHO source is allowed only without LactMed and the MFDS guide), dose ranges and that every map category has records |
| Lactation product table | Checks that every linked card exists and rejects malformed lines, blank values and repeated ingredients, products or compositions |
| Geriatric records | Checks identifiers, names, drug class, safety values, conditions (none may be both contraindicated and cautioned), product codes and that every class has records |
| Geriatric product table | Same checks as the lactation product table |
| Empty dataset | Fails on an empty dataset |

These controls check software and record structure. They do not validate the clinical statements against their references, verify browser navigation, establish that differing context fields explain different classifications, or confirm that each product is linked to the right ingredients. The lactation source scan is not a complete module-graph or bundle audit.

## Clinical evidence quality

The primary reference is the [MFDS 2025 expert guide on appropriate medication use during pregnancy](https://www.mfds.go.kr/brd/m_218/view.do?seq=33673). Clinical summaries and domestic regulatory labels answer different questions and must be reviewed separately.

The dataset validation output reports source-page metadata for 275 of 284 records (96.8%). Six of the remaining 9 records cite domestic product labels, which have no page numbers, and three have no source attribution. None of the 9 use the `safe` category. Source attribution is not independently confirmed by the structural checks.

The earlier clinical-data audit also identified:

- 9 records requiring alternative sourcing or removal because the ingredients were not found in the cited reference.
- 46 of 132 comparable records with differences from domestic permit labels.

These latter findings are historical audit observations, not a fresh clinical review. A regulatory-label difference does not necessarily indicate an error; it must be assessed in the appropriate indication, dose, formulation and regulatory context.

The current data source does not contain populated `permitLabel` values. The historical comparisons therefore should not be interpreted as verified record-level regulatory metadata in the current application.

## Maintenance workflow

The following review workflow is proposed for clinical content maintenance; it is not an automated release gate.

1. Identify the source document, edition, section and page.
2. Verify ingredient identity, pregnancy stage, indication, formulation, route, dose and duration.
3. Review counselling summaries and regulatory labels independently.
4. Separate records when clinical context materially changes interpretation.
5. Record source attribution and any unresolved discrepancies, including those in category guidance.
6. Obtain appropriate clinical review before classifying information as verified.
7. Run type checking, structural validation, tests and build checks before release.

Unresolved content should be withheld from clinical use or clearly marked as unverified pending review. Missing clinical or regulatory values must not be inferred.

## Planned quality controls

- Canonical ingredient identifiers and context-aware duplicate detection.
- Source versioning, evidence review status and review history.
- Record-level and category-guidance provenance.
- Clinical release criteria distinct from structural CI.
- Browser-level navigation and bundle-level release checks.

## Reference material

The official publication is linked in [references/README.md](../references/README.md). The source PDF is not included in this repository; obtain it from the publisher.
