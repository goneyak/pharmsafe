import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MEDICATIONS } from '../src/data/medications';
import { validateMedications } from '../src/domain/medication-validation';

const { errors, warnings, cited, total } = validateMedications(MEDICATIONS);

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
for (const warning of warnings) console.warn(`WARNING: ${warning}`);
for (const error of errors) console.error(`ERROR: ${error}`);
if (errors.length) process.exitCode = 1;
else console.log('Structural validation passed (not clinical validation).');
