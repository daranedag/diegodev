import { useTranslation } from 'react-i18next';
import { Link } from '@/navigation';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

const MainData = ({ age, ageExperience }) => {
    const { t } = useTranslation();
    const sections = [
        { id: 'about', title: 'bio.aboutTitle', body: 'bio.about', args: { age, ageExperience } },
        { id: 'journey', title: 'bio.journeyTitle', body: 'bio.journey', args: { ageExperience } },
        { id: 'interests', title: 'bio.interestsTitle', body: 'bio.interests' },
    ];
    return (
        <div className="min-w-0">
            <nav aria-label={t('bio.onPage')} className="mb-8 flex flex-wrap gap-2 border-b border-line pb-4">
                {sections.map(section => <a key={section.id} href={'#' + section.id} className="inline-flex min-h-[44px] items-center rounded-ds-md border border-line bg-panel px-3 text-sm font-medium text-muted hover:border-brand hover:text-brand">{t(section.title)}</a>)}
            </nav>
            <div className="space-y-10 sm:space-y-12">
                {sections.map((section, index) => <section id={section.id} key={section.id} aria-labelledby={section.id + '-title'} className={index ? 'border-t border-line pt-8 sm:pt-10' : ''}>
                    <h2 id={section.id + '-title'} className="font-heading text-3xl font-semibold tracking-tight text-ink">{t(section.title)}</h2>
                    <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-muted sm:text-lg">{t(section.body, section.args)}</p>
                    {section.id === 'journey' && <Link to="/portfolio" className="ds-button ds-button--ghost mt-4">{t('hero.portfolio')}<ArrowRightIcon className="h-4 w-4" aria-hidden="true" /></Link>}
                </section>)}
            </div>
        </div>
    );
};
export default MainData;
