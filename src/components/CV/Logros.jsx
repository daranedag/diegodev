import { TrophyIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';

const Logros = () => {
    const { t } = useTranslation();
    return (
        <section id="cv-achievements" aria-labelledby="cv-achievements-title">
            <h2 id="cv-achievements-title" className="cv-section-title"><TrophyIcon className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{t('cv.achievementsTitle')}</h2>
            <ul className="list-disc space-y-3 pl-5 text-sm leading-relaxed text-muted marker:text-brand">
                {['achievement1','achievement2','achievement3','achievement4','achievement5'].map(id => <li key={id} className="cv-item">{t('cv.achievements.' + id)}</li>)}
            </ul>
        </section>
    );
};
export default Logros;
