import { Link, useLocation } from '@/navigation';
import { ArrowRightIcon, ArrowUpRightIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';
import ProjectImage from '../Portfolio/ProjectImage';
import ProjectBadge from '../Portfolio/ProjectBadge';
import { Badge } from '../ui';
import { getProjects } from '../../data/projects';
import { projectPath } from '../../lib/commercial-routes.mjs';
const ProjectCard = ({ project, featured = false }) => {
    const { t } = useTranslation();
    const { localizedRouting } = useLocation();
    const detailPath = localizedRouting && projectPath(project.id);
    const CardLink = detailPath ? Link : 'a';

    return (
        <article className={featured ? 'min-w-0 sm:col-span-2 lg:col-span-3' : 'min-w-0'}>
            <CardLink
                {...(detailPath ? { to: detailPath } : { href: project.productionLink, target: '_blank', rel: 'noopener noreferrer' })}
                className={`group grid h-full overflow-hidden rounded-ds-lg border border-line bg-panel text-ink no-underline transition-colors hover:border-brand focus-visible:border-brand ${featured ? 'lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center' : 'grid-rows-[auto_1fr]'}`}
                aria-label={t(detailPath ? 'portfolio.caseOf' : 'work.visitProject', { title: project.title })}
            >
                <ProjectImage project={project} />
                <div className={`flex min-w-0 flex-col items-start ${featured ? 'gap-4 p-6 sm:p-8 lg:p-10' : 'gap-3 p-5 sm:p-6'}`}>
                    {project.badge && <ProjectBadge label={project.badge} />}
                    <h3 className={`font-semibold leading-tight text-ink group-hover:text-brand ${featured ? 'text-3xl sm:text-4xl' : 'text-xl'}`}>
                        {project.title}
                    </h3>
                    <p className="text-base leading-relaxed text-muted">{featured ? project.detailedDescription : project.description}</p>
                    {!!project.technologies?.length && (
                        <ul className="flex flex-wrap gap-2" aria-label={t('work.technologies')}>
                            {project.technologies.slice(0, 3).map(technology => (
                                <li key={technology}><Badge>{technology}</Badge></li>
                            ))}
                        </ul>
                    )}
                    <span className="mt-auto inline-flex min-h-[44px] items-center gap-2 pt-2 text-sm font-semibold text-brand">
                        {t(detailPath ? 'portfolio.caseLink' : 'work.visitWebsite')}
                        {detailPath ? <ArrowRightIcon className="h-4 w-4" aria-hidden="true" /> : <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />}
                    </span>
                </div>
            </CardLink>
        </article>
    );
};

const FeaturedWork = () => {
    const { t } = useTranslation();
    const projects = getProjects(t);
    const featured = projects.find(project => project.milestone);

    return (
        <section className="mt-16 sm:mt-24" id="work" aria-labelledby="work-title">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 sm:mb-8">
                <h2 id="work-title" className="font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                    {t('work.title')}
                </h2>
                <Link to="/portfolio" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-brand hover:underline">
                    {t('hero.portfolio')}
                    <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {featured && <ProjectCard project={featured} featured />}
                {projects.filter(project => project.id !== featured?.id).map(project => (
                    <ProjectCard key={project.id} project={project} />
                ))}
            </div>
        </section>
    );
};

export default FeaturedWork;
