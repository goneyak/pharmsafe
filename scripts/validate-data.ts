import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MEDICATIONS } from '../src/data/medications';
import { COLD_INGREDIENT_CARDS, COLD_PRODUCT_LINES } from '../src/data/medication-products';
import { parseMedicationProducts, validateMedicationProducts } from '../src/domain/medication-products';
import { validateMedications } from '../src/domain/medication-validation';
import { LACTATION_NODES, LACTATION_SUB_NODES } from '../src/components/lactation-nodes';
import { LACTATION_RECORDS } from '../src/data/lactation';
import { LACTATION_PRODUCT_LINES } from '../src/data/lactation-products';
import { parseLactationProducts, validateLactationProducts } from '../src/domain/lactation-search';
import { validateLactation } from '../src/domain/lactation-validation';
import { SENIOR_CLASSES, SENIOR_DRUGS } from '../src/data/senior-drugs';
import { SENIOR_PRODUCT_LINES } from '../src/data/senior-products';
import { parseSeniorProducts, validateSeniorProducts } from '../src/domain/senior-search';
import { validateSenior } from '../src/domain/senior-validation';

const { errors, warnings, cited, total } = validateMedications(MEDICATIONS);
const lactation = validateLactation(LACTATION_RECORDS, {
  categories: LACTATION_NODES.map(node => node.id),
  subCategories: Object.fromEntries(Object.entries(LACTATION_SUB_NODES).map(([id, subs]) => [id, subs.map(sub => sub.id)])),
});
errors.push(...lactation.errors, ...validateLactationProducts(LACTATION_PRODUCT_LINES, new Set(LACTATION_RECORDS.map(({ id }) => id))));

const senior = validateSenior(SENIOR_DRUGS, Object.keys(SENIOR_CLASSES));
errors.push(...senior.errors, ...validateSeniorProducts(SENIOR_PRODUCT_LINES, new Set(SENIOR_DRUGS.map(({ id }) => id))));

errors.push(...validateMedicationProducts(COLD_PRODUCT_LINES, COLD_INGREDIENT_CARDS, new Set(MEDICATIONS.map(({ id }) => id))));

// Conservative source scan, not a complete module-graph or bundle audit.
function scan(dir: string) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) scan(path);
    else if (/\.[cm]?[jt]sx?$/.test(entry.name) && entry.name !== 'medications.lactation.ts') {
      const source = readFileSync(path, 'utf8');
      if (/['"`][^'"`\n]*medications\.lactation[^'"`\n]*['"`]/.test(source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, ''))) {
        errors.push(`Possible unreleased lactation reference: ${path}`);
      }
    }
  }
}
scan(fileURLToPath(new URL('../src/', import.meta.url)));
console.log(`Records: ${total}; source pages: ${cited}/${total}`);
console.log(`Cold products: ${parseMedicationProducts(COLD_PRODUCT_LINES).length}`);
console.log(`Lactation records: ${lactation.total}; products: ${parseLactationProducts(LACTATION_PRODUCT_LINES).length}`);
console.log(`Geriatric records: ${senior.total}; products: ${parseSeniorProducts(SENIOR_PRODUCT_LINES).length}`);
for (const warning of warnings) console.warn(`WARNING: ${warning}`);
for (const error of errors) console.error(`ERROR: ${error}`);
if (errors.length) process.exitCode = 1;
else console.log('Structural validation passed (not clinical validation).');
