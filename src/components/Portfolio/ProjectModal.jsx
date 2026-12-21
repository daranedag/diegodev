import { useTranslation } from 'react-i18next';
import { ArrowUpRightIcon, CodeBracketIcon } from '@heroicons/react/24/outline';
import ProjectImage from './ProjectImage';
import ProjectBadge from './ProjectBadge';
import { Badge, Dialog, ButtonLink } from '../ui';

const ProjectModal = ({ isOpen, onClose, project }) => {
    const { t } = useTranslation();
    if (!isOpen || !project) return null;
    return (
        <Dialog open={isOpen} onClose={onClose} closeLabel={t('portfolio.closeDetails')} title={project.title} wide actions={<>
            {project.githubLink && <ButtonLink href={project.githubLink} target="_blank" rel="noopener noreferrer" variant="secondary">
                <CodeBracketIcon className="h-5 w-5" aria-hidden="true" />GitHub
            </ButtonLink>}
            {project.productionLink && <ButtonLink href={project.productionLink} target="_blank" rel="noopener noreferrer" aria-label={t('work.visitProject',{title:project.title})}>
                {t('work.visitWebsite')}<ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>}
        </>}>
            <div className="space-y-6">
                <div className="flex flex-wrap gap-2"><Badge tone="brand">{t('portfolio.types.' + project.type)}</Badge>{project.badge && <ProjectBadge label={project.badge} />}</div>
                <ProjectImage project={project} detail />
                <p className="text-base leading-relaxed text-muted">{project.detailedDescription || project.description}</p>
                {project.technologies?.length > 0 && <section>
                    <h3 className="mb-3 font-heading text-lg font-semibold text-ink">{t('work.technologies')}</h3>
                    <ul className="flex flex-wrap gap-2">{project.technologies.map(tech => <li key={tech}><Badge>{tech}</Badge></li>)}</ul>
                </section>}
            </div>
        </Dialog>
    );
};
export default ProjectModal;
