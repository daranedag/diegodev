import FotoProfile from '../../../assets/img/perfilNuevo-web.jpg';
import { useTranslation } from 'react-i18next';
import { MapPinIcon, ArrowRightIcon, EnvelopeIcon, ArrowUpRightIcon } from '@heroicons/react/24/outline';
import { Link } from '@/navigation';
import { ButtonLink } from '../ui';

const socialLinks = [
    ['LinkedIn', 'https://www.linkedin.com/in/daranedag/'],
    ['GitHub', 'https://github.com/daranedag/'],
    ['X / Twitter', 'https://x.com/mr_diegui'],
    ['Instagram', 'https://www.instagram.com/mrdiegui/'],
];

const Aside = ({ ageExperience }) => {
    const { t } = useTranslation();
    return (
        <aside className="min-w-0 rounded-ds-xl border border-line bg-panel p-5 shadow-ds-sm sm:p-6 lg:self-start">
            <img src={FotoProfile.src || FotoProfile} alt={t('hero.name')} width={670} height={652} className="aspect-square w-full max-w-xs rounded-ds-lg object-cover object-center lg:max-w-none" />
            <h1 className="mt-6 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">{t('hero.name')}</h1>
            <p className="mt-2 text-base leading-relaxed text-muted">{t('bio.degree')}</p>
            <p className="mt-3 flex items-center gap-2 text-sm text-muted"><MapPinIcon className="h-5 w-5 text-brand" aria-hidden="true" />Valdivia, Chile</p>
            <div className="mt-5 flex items-baseline gap-3 border-y border-line py-4">
                <span className="font-heading text-3xl font-bold text-brand">{ageExperience}</span>
                <span className="text-sm text-muted">{t('hero.experience')}</span>
            </div>
            <div className="mt-5 grid gap-2">
                <Link to="/cv" className="ds-button ds-button--primary">{t('hero.viewCV')}<ArrowRightIcon className="h-4 w-4" aria-hidden="true" /></Link>
                <ButtonLink href="mailto:daranedag@gmail.com" variant="secondary"><EnvelopeIcon className="h-5 w-5" aria-hidden="true" />{t('connect.email')}</ButtonLink>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-2">
                {socialLinks.map(([name,href]) => <li key={name}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={t('connect.openSocial',{name})} className="flex min-h-[44px] items-center justify-between gap-1 rounded-ds-md px-2 text-sm font-medium text-muted hover:bg-subtle hover:text-brand">
                    {name}<ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a></li>)}
            </ul>
        </aside>
    );
};
export default Aside;
