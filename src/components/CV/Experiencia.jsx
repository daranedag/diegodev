import { useTranslation } from 'react-i18next';
import { BriefcaseIcon } from '@heroicons/react/24/outline';

const Experiencia = () => {
    const { t } = useTranslation();
    const jobIds = ['job1', 'job2', 'job3', 'job4', 'job5', 'job6'];
    return (
        <section id="cv-experience" aria-labelledby="cv-experience-title">
            <h2 id="cv-experience-title" className="cv-section-title"><BriefcaseIcon className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{t('cv.experienceTitle')}</h2>
            <ol className="space-y-7 border-l border-line pl-5 sm:pl-7">
                {jobIds.map(jobId => {
                    const raw = t(`cv.experience.${jobId}.details`, { returnObjects: true });
                    const details = Array.isArray(raw) ? raw : [raw];
                    return <li key={jobId} className="cv-item relative">
                        <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand sm:-left-[33px]" aria-hidden="true" />
                        <p className="text-sm font-medium text-brand">{t(`cv.experience.${jobId}.period`)}</p>
                        <h3 className="mt-1 font-heading text-xl font-semibold text-ink">{t(`cv.experience.${jobId}.position`)}</h3>
                        <p className="mt-1 font-medium text-ink">{t(`cv.experience.${jobId}.company`)}</p>
                        {details.map((detail,index) => <p key={index} className="mt-2 text-sm leading-relaxed text-muted">{detail}</p>)}
                    </li>;
                })}
            </ol>
        </section>
    );
};
export default Experiencia;
