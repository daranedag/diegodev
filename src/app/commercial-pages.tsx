import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CommercialShell } from './commercial-shell';
import { StructuredData } from './structured-data';
import { commercialCopy, commercialProjects, caseStudy } from '@/lib/commercial-content.mjs';
import { CASE_SLUGS, CASE_PAGE_METADATA } from '@/lib/commercial-routes.mjs';
import { localizedPath, safeHttpUrl } from '@/lib/site-policy.mjs';
import { publicPageGraph } from '@/lib/structured-data.mjs';
import { noIndex, pageMetadata, type SiteLanguage } from '@/lib/site-metadata';
import ideaGarden from '../../assets/img/ideaGarden-detail.webp';
import chilcos from '../../assets/img/chilcos-detail.webp';
import bibleBff from '../../assets/img/biblebff-detail.webp';

const images: Record<string, string> = { project1: ideaGarden.src, project2: chilcos.src, project3: bibleBff.src, project4: '/previews/simbionte-joyas.jpg' };
const heading = 'font-heading text-2xl font-semibold tracking-tight sm:text-3xl';
const linkClass = 'font-semibold text-brand hover:underline';
const panel = 'rounded-ds-lg border border-line bg-panel p-5 sm:p-7';
const contact = (subject: string) => 'mailto:daranedag@gmail.com?subject=' + encodeURIComponent(subject);
export const caseParams = () => Object.values(CASE_SLUGS).map(slug => ({ slug }));

export function commercialCaseMetadata(slug: string, language: SiteLanguage) {
    const path = '/portfolio/' + slug;
    const entries = CASE_PAGE_METADATA[language] as Record<string, string[]>;
    if (!Object.hasOwn(entries, path)) return { robots: noIndex };
    const [title, description] = entries[path];
    return pageMetadata(path, title, description, { language });
}

export function ServicesPage({ language }: { language: SiteLanguage }) {
    const copy = commercialCopy(language);
    const projects = commercialProjects(language);
    const href = (path: string) => localizedPath(path, language);
    return <><StructuredData data={publicPageGraph('/services', { language })} /><CommercialShell>
        <header className="max-w-3xl">
            <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">{copy.title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">{copy.intro}</p>
            <p className="mt-3 leading-relaxed text-muted">{copy.evidence}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
                <a href={contact(copy.contactSubject)} className="ds-button ds-button--primary">{copy.contact}</a>
                <Link href={href('/cv')} className={linkClass}>{copy.cv}</Link>
            </div>
        </header>
        <section className="mt-14" aria-labelledby="services-title">
            <h2 id="services-title" className={heading}>{copy.areasTitle}</h2>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
                {copy.areas.map(area => <article key={area.id} id={area.id} className={panel + ' scroll-mt-28'}>
                    <h3 className="font-heading text-xl font-semibold">{area.name}</h3>
                    <p className="mt-3 leading-relaxed text-muted">{area.description}</p>
                    <ul className="mt-4 list-disc space-y-1 pl-5 text-muted">{area.examples.map(example => <li key={example}>{example}</li>)}</ul>
                    {area.projects.length > 0 && <div className="mt-5 border-t border-line pt-4">
                        <h4 className="text-sm font-semibold">{copy.related}</h4>
                        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">{projects.filter(p => area.projects.includes(p.id)).map(project => <li key={project.id}><Link className={linkClass} href={href(project.path!)}>{project.title}</Link></li>)}</ul>
                    </div>}
                </article>)}
            </div>
        </section>
        <section className="mt-14" aria-labelledby="process-title">
            <h2 id="process-title" className={heading}>{copy.processTitle}</h2>
            <ol className="mt-5 grid gap-4 md:grid-cols-3">{copy.process.map(([title, description]) => <li key={title} className={panel}><h3 className="font-semibold">{title}</h3><p className="mt-2 leading-relaxed text-muted">{description}</p></li>)}</ol>
        </section>
        <section className="mt-14" aria-labelledby="faq-title">
            <h2 id="faq-title" className={heading}>{copy.faqTitle}</h2>
            <div className="mt-5 divide-y divide-line border-y border-line">{copy.questions.map(([question, answer]) => <article key={question} className="py-5"><h3 className="font-semibold">{question}</h3><p className="mt-2 max-w-3xl leading-relaxed text-muted">{answer}</p></article>)}</div>
        </section>
        <div className="mt-8 flex flex-wrap items-center gap-5"><a className="ds-button ds-button--primary" href={contact(copy.contactSubject)}>{copy.contact}</a><Link className={linkClass} href={href('/portfolio')}>{copy.portfolio}</Link></div>
    </CommercialShell></>;
}

export function CasePage({ slug, language }: { slug: string; language: SiteLanguage }) {
    const project = caseStudy(slug, language);
    if (!project || !project.path) notFound();
    const copy = commercialCopy(language);
    const href = (path: string) => localizedPath(path, language);
    const external = safeHttpUrl(project.productionLink);
    const image = images[project.id];
    return <><StructuredData data={publicPageGraph(project.path, { language })} /><CommercialShell>
        <nav aria-label={language === 'en' ? 'Breadcrumb' : 'Ruta de navegación'} className="mb-7 flex flex-wrap items-center gap-2 text-sm text-muted">
            <Link href={href('/')} className={linkClass}>{language === 'en' ? 'Home' : 'Inicio'}</Link><span aria-hidden="true">/</span>
            <Link href={href('/portfolio')} className={linkClass}>{copy.caseBack}</Link><span aria-hidden="true">/</span><span aria-current="page">{project.title}</span>
        </nav>
        <article className="space-y-8">
            <header className="max-w-3xl"><h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">{project.title}</h1><p className="mt-4 text-lg leading-relaxed text-muted">{project.description}</p></header>
            {image && <div className="aspect-video overflow-hidden rounded-ds-lg border border-line bg-subtle"><img src={image} alt={project.title} className="h-full w-full object-contain" decoding="async" /></div>}
            <section className={panel}><h2 className={heading}>{copy.caseContext}</h2><p className="mt-3 leading-relaxed text-muted">{project.context}</p></section>
            <section className={panel}><h2 className={heading}>{copy.caseScope}</h2><p className="mt-3 leading-relaxed text-muted">{project.detailedDescription}</p><ul className="mt-4 list-disc space-y-2 pl-5 text-muted">{project.scope.map((item: string) => <li key={item}>{item}</li>)}</ul></section>
            {Array.isArray(project.technologies) && project.technologies.length > 0 && <section><h2 className={heading}>{copy.caseTech}</h2><ul className="mt-4 flex flex-wrap gap-2">{project.technologies.map((technology: string) => <li key={technology} className="rounded-ds-md border border-line px-3 py-2 text-sm">{technology}</li>)}</ul></section>}
            {external && <section className={panel}><h2 className={heading}>{copy.caseEvidence}</h2><p className="mt-3 text-muted">{copy.caseEvidenceText}</p><a href={external} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex text-brand font-semibold hover:underline">{copy.caseVisit}</a></section>}
            <section><h2 className={heading}>{copy.caseRelated}</h2><ul className="mt-3 flex flex-wrap gap-4">{copy.areas.filter(area => project.areas.includes(area.id)).map(area => <li key={area.id}><Link className={linkClass} href={href('/services#' + area.id)}>{area.name}</Link></li>)}</ul></section>
            <section><h2 className={heading}>{copy.caseOther}</h2><ul className="mt-3 flex flex-wrap gap-4">{commercialProjects(language).filter(p => p.id !== project.id).map(other => <li key={other.id}><Link className={linkClass} href={href(other.path!)}>{other.title}</Link></li>)}</ul></section>
            <div className="flex flex-wrap gap-5 border-t border-line pt-5"><Link className={linkClass} href={href('/bio')}>{copy.caseAuthor}</Link><a className={linkClass} href={contact(copy.contactSubject)}>{copy.contact}</a></div>
        </article>
    </CommercialShell></>;
}
