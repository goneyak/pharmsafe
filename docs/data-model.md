# Medication data model and quality controls

This document describes the implemented schema and validation boundaries. It is not a clinical validation report.

## Sources of truth

- [Pregnancy records and Medication interface](../src/data/medications.ts)
- [Category taxonomy](../src/data/categories.ts)
- [Unreleased lactation draft](../src/data/medications.lactation.ts)
- [Structural validator](../scripts/validate-data.ts)

The application uses static TypeScript records, not a relational database or a patient-level dataset.

## Data dictionary

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| id | string | Yes | Globally unique record identifier; not a standard drug code |
| category | string | Yes | Korean navigation category |
| name | string | Yes | Display name; may include multiple ingredients |
| pregnancySafety | SafetyLevel | Yes | Application-specific clinical summary category |
| pregnancyNote | string | Yes | Counselling summary |
| brands | string | No | Representative brand names, not an exhaustive product list |
| formulation | string | No | Formulation-specific context |
| doseNote | string | No | Dose-specific context |
| indication | string | No | Indication-specific context |
| permitLabel | PermitLabel | No | Domestic regulatory labelling category |
| source | object | No | Reference location |
| source.document | string | If source exists | Reference document name |
| source.part | string | No | Section or entry locator |
| source.page | number | No | Page locator |
| lactationSafety | SafetyLevel | No | Reserved for unreleased lactation content |
| lactationNote | string | No | Reserved for unreleased lactation content |

SafetyLevel is the implemented union of `safe`, `caution`, and `avoid`. These are simplified application categories, not guarantees of safety, regulatory determinations or prescribing instructions.

PermitLabel is shorthand in this document for the inline union `contraindicated`, `cautious`, and `noRestriction`. It is not a separately exported TypeScript type. Missing regulatory information must not be interpreted as no restriction.

## Record granularity and navigation

A record is a medication information card, not necessarily a unique active ingredient or authorised product. Distinct indications, doses and formulations may require separate records and identifiers.

The category taxonomy uses CATEGORY_LEAVES and CATEGORY_PARENTS. Parent groups can overlap; this is a navigation taxonomy rather than a mutually exclusive clinical ontology.

## Implemented validation

Run `npm test` to execute the structural validator.

| Control | Current behaviour |
| --- | --- |
| Unique identifiers | Fails on duplicate IDs |
| Required fields | Fails on missing, blank or non-string required values |
| Pregnancy safety enum | Fails on unsupported values |
| Category membership | Fails if category is absent from the combined taxonomy |
| Conflicting labels | Groups by exact display name; fails if labels differ and any record lacks indication, formulation or dose context |
| Contextualised conflicting labels | Reports a warning |
| Lactation release boundary | Fails if App.tsx contains the medications.lactation string |
| Citation coverage | Reports count and percentage of records with a truthy source.page; does not fail |

These checks do not prove that category navigation works in a browser, that contextual fields genuinely distinguish conflicting records, or that source pages support clinical statements. The lactation check is a source-text guard, not a complete bundle dependency audit.

## Clinical evidence quality

The primary reference is the [MFDS 2025 expert guide on appropriate medication use during pregnancy](https://www.mfds.go.kr/brd/m_218/view.do?seq=33673). Clinical summaries and domestic regulatory labels are distinct concepts and must be reviewed separately.

The historical audit reported 64/236 records with citations, 9 records requiring alternative sourcing or removal, and 46/132 comparable records with differences from domestic permit labels. These are outstanding review findings, not independently revalidated counts.

## Proposed maintenance workflow (not yet enforced)

1. Identify the source document, edition, section and page.
2. Verify ingredient identity, indication, formulation, route and dose against the source.
3. Review the clinical summary and applicable regulatory label separately.
4. Split records when context materially changes the assessment.
5. Record source attribution and document unresolved discrepancies.
6. Obtain appropriate clinical review before treating a record as verified.
7. Run type checking, structural validation and build checks before release.

Unresolved records should be withheld or clearly identified as unverified pending review. Do not infer missing clinical or regulatory values.

## Future controls

- Canonical ingredient identifiers and context-aware duplicate detection.
- Source schema validation and explicit evidence review status.
- Versioned source metadata and review history.
- Clinical release criteria distinct from structural CI checks.
- Browser-level search and navigation tests.
- Bundle-level checks for unreleased content.

None of these proposed controls is claimed to be implemented by this document.
