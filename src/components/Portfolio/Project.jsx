import { useTranslation } from 'react-i18next';
import { ArrowRightIcon, ArrowUpRightIcon } from '@heroicons/react/24/outline';
import ProjectImage from './ProjectImage';
import ProjectBadge from './ProjectBadge';
import { Badge, Button, ButtonLink } from '../ui';
import { Link, useLocation } from '@/navigation';
import { projectPath } from '../../lib/commercial-routes.mjs';

const Project = ({ project, onClick, featured = false }) => {
    const { t } = useTranslation();
    const { localizedRouting } = useLocation();

    return (
        <article className={`grid min-w-0 overflow-hidden rounded-ds-lg border border-line bg-panel transition-colors hover:border-brand ${featured ? 'sm:col-span-2 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center' : 'grid-rows-[auto_1fr]'}`}>
            <ProjectImage project={project} />
            <div className={`flex min-w-0 flex-col items-start gap-4 ${featured ? 'p-6 sm:p-8 lg:p-10' : 'p-5 sm:p-6'}`}>
                <div className="flex flex-wrap gap-2">
                    <Badge tone="brand">{t('portfolio.types.' + project.type)}</Badge>
                    {project.badge && <ProjectBadge label={project.badge} />}
                </div>
                <h2 className={`font-heading font-semibold text-ink ${featured ? 'text-3xl sm:text-4xl' : 'text-2xl'}`}>{project.title}</h2>
                <p className="text-base leading-relaxed text-muted">{featured ? project.detailedDescription : project.description}</p>
                {project.technologies?.length > 0 && <ul className="flex flex-wrap gap-2" aria-label={t('work.technologies')}>
                    {project.technologies.map(tech => <li key={tech}><Badge>{tech}</Badge></li>)}
                </ul>}
                <div className="mt-auto flex w-full flex-wrap gap-2 pt-2">
                    {localizedRouting && projectPath(project.id) && <Link to={projectPath(project.id)} className="ds-button ds-button--primary" aria-label={t('portfolio.caseOf', { title: project.title })}>{t('portfolio.caseLink')}</Link>}
                    <Button onClick={onClick} variant="secondary" aria-label={t('portfolio.detailsOf',{ title: project.title })}>
                        {t('portfolio.details')}<ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    {project.productionLink && <ButtonLink variant="ghost" href={project.productionLink} target="_blank" rel="noopener noreferrer" aria-label={t('work.visitProject',{ title: project.title })}>
                        {t('work.visitWebsite')}<ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
                    </ButtonLink>}
                </div>
            </div>
        </article>
    );
};

export default Project;
