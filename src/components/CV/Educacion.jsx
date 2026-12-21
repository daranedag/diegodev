import { AcademicCapIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';

const Educacion = () => {
    const { t } = useTranslation();
    return (
        <section id="cv-education" aria-labelledby="cv-education-title">
            <h2 id="cv-education-title" className="cv-section-title"><AcademicCapIcon className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{t('cv.educationTitle')}</h2>
            <div className="space-y-5">
                {['university','highschool'].map(id => <div key={id} className="cv-item">
                    <p className="text-sm font-medium text-brand">{t(`cv.education.${id}.period`)}</p>
                    <h3 className="mt-1 font-semibold text-ink">{t(`cv.education.${id}.degree`)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{t(`cv.education.${id}.institution`)}</p>
                    <p className="text-sm text-muted">{t(`cv.education.${id}.location`)}</p>
                </div>)}
            </div>
        </section>
    );
};
export default Educacion;
