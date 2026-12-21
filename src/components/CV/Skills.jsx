import { StarIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';
import { Badge } from '../ui';

const groups = [
    { key: 'frontend', skills: ['HTML','CSS','React','JavaScript'] },
    { key: 'backend', skills: ['PHP','Python','SQL'] },
    { key: 'tools', skills: ['Git'] },
];
const Skills = () => {
    const { t } = useTranslation();
    return (
        <section id="cv-skills" aria-labelledby="cv-skills-title">
            <h2 id="cv-skills-title" className="cv-section-title"><StarIcon className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{t('cv.skillsTitle')}</h2>
            <div className="space-y-4">
                {groups.map(group => <div className="cv-item" key={group.key}>
                    <h3 className="mb-2 text-sm font-semibold text-ink">{t('cv.skillGroups.' + group.key)}</h3>
                    <ul className="flex flex-wrap gap-2">{group.skills.map(skill => <li key={skill}><Badge>{skill}</Badge></li>)}</ul>
                </div>)}
            </div>
        </section>
    );
};
export default Skills;
