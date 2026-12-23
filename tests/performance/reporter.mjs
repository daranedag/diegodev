import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import { OBSERVATION_MS, SAMPLE_COUNT, METRICS, PROFILES, ROUTES, summarize } from './budgets.mjs';

const numeric = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
const format = value => value === null ? 'n/d' : String(Math.round(value * 1000) / 1000);

export default class LabReporter {
    samples = [];

    onBegin() {
        if (!process.argv.includes('--list')) this.save('running');
    }

    onTestEnd(_test, result) {
        for (const attachment of result.attachments.filter(item => result.status === 'passed' && item.name === 'lab-sample' && item.body)) {
            const raw = JSON.parse(attachment.body.toString());
            if (!PROFILES.includes(raw.profile) || !ROUTES.includes(raw.route)) continue;
            // Explicit numeric allowlist: no response bodies, headers, URLs,
            // screenshots, tokens, cookies or user data in the artifact.
            this.samples.push({ profile: raw.profile, route: raw.route, ...Object.fromEntries(METRICS.map(key => [key, numeric(raw[key])])) });
        }
        // Retain partial evidence even if the runner cannot finish teardown.
        this.save('running');
    }

    save(status) {
        const rows = summarize(this.samples);
        const report = {
            schemaVersion: 1, generatedAt: new Date().toISOString(), commit: process.env.GITHUB_SHA ?? null,
            runner: { node: process.version, platform: process.platform, arch: process.arch },
            methodology: { samplesPerRoute: SAMPLE_COUNT, postLoadObservationMs: OBSERVATION_MS, mobileCpuThrottle: 4, networkThrottle: false, fixtureOnly: true },
            status, samples: this.samples, rows,
        };
        const warnings = rows.flatMap(row => row.warnings.map(warning => `${row.profile} ${row.route}: ${warning.metric} ${format(warning.value)} (límite ${warning.limit})`));
        const lines = [
            '# Rendimiento de laboratorio (informativo)', '',
            `Estado del runner: ${status}. Muestras: ${this.samples.length}/${ROUTES.length * PROFILES.length * SAMPLE_COUNT}.`,
            'Medianas de tres navegaciones aisladas; sin tráfico externo. Móvil emulado con CPU 4x; sin limitación de red. No son métricas de campo ni Lighthouse.', '',
            '| Perfil | Ruta | Muestras | TTFB ms | FCP ms | LCP ms | CLS | Bloqueo ms | Transfer. KiB | JS KiB | Solicitudes | Sesión | Artículo | Avisos |',
            '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
            ...rows.map(({ profile, route, samples, metrics: m, warnings: w }) => `| ${profile} | ${route} | ${samples} | ${format(m.ttfbMs)} | ${format(m.fcpMs)} | ${format(m.lcpMs)} | ${format(m.cls)} | ${format(m.longTaskBlockingMs)} | ${format(m.transferBytes === null ? null : m.transferBytes / 1024)} | ${format(m.scriptBytes === null ? null : m.scriptBytes / 1024)} | ${format(m.requestCount)} | ${format(m.sessionReads)} | ${format(m.articleReads)} | ${w.length} |`),
            '', '## Avisos', '', ...(warnings.length ? warnings.map(warning => `- ${warning}`) : ['Ninguno.']), '',
        ];
        const markdown = lines.join('\n');
        mkdirSync('performance-results', { recursive: true });
        writeFileSync('performance-results/report.json', JSON.stringify(report, null, 2) + '\n');
        writeFileSync('performance-results/summary.md', markdown);
        return { markdown, warnings };
    }

    onEnd(result) {
        if (process.argv.includes('--list')) return;
        const { markdown, warnings } = this.save(result.status);
        if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
        for (const warning of warnings) console.warn(process.env.GITHUB_ACTIONS ? `::warning title=Rendimiento de laboratorio::${warning}` : `Aviso: ${warning}`);
        console.log('Informes: performance-results/report.json y summary.md');
    }
}
