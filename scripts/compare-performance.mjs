import { readFileSync } from 'node:fs';
import { compareRows, summarize, ROUTES, PROFILES, SAMPLE_COUNT } from '../tests/performance/budgets.mjs';

const [baselineFile, candidateFile] = process.argv.slice(2);
if (!baselineFile || !candidateFile) {
    console.error('Uso: pnpm run performance:compare <baseline.json> <candidate.json>');
    process.exitCode = 1;
} else {
    try {
        const baseline = JSON.parse(readFileSync(baselineFile, 'utf8'));
        const candidate = JSON.parse(readFileSync(candidateFile, 'utf8'));
        const compatible = baseline.schemaVersion === 1 && candidate.schemaVersion === 1 &&
            baseline.status === 'passed' && candidate.status === 'passed' &&
            JSON.stringify(baseline.methodology) === JSON.stringify(candidate.methodology) &&
            JSON.stringify(baseline.runner) === JSON.stringify(candidate.runner);
        if (!compatible) throw new Error('Se requieren informes completos con la misma metodología y entorno registrado.');
        const expected = ROUTES.length * PROFILES.length * SAMPLE_COUNT;
        if (baseline.samples?.length !== expected || candidate.samples?.length !== expected) throw new Error('La cantidad de muestras no coincide con la metodología.');
        const warnings = compareRows(summarize(baseline.samples), summarize(candidate.samples));
        console.log(`Comparación informativa: ${warnings.length} avisos (no bloquea CI).`);
        if (warnings.length) console.table(warnings);
    } catch (error) {
        console.error('No se pudo comparar:', error.message);
        process.exitCode = 1;
    }
}
