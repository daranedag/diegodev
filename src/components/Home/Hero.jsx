import { useTranslation } from 'react-i18next';
import { ArrowDownIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { ButtonLink } from '../ui';
import { Link } from '@/navigation';
import portrait from '../../../assets/img/perfilNuevo-670.webp';
import portraitSmall from '../../../assets/img/perfilNuevo-360.webp';

const Hero = () => {
    const { t } = useTranslation();

    return (
        <section aria-labelledby="home-title" className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.64fr)] lg:gap-16">
            <div className="min-w-0">
                <p className="text-base font-semibold text-brand">{t('hero.tagline')}</p>
                <h1 id="home-title" className="mt-3 font-heading text-5xl font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl lg:text-7xl">
                    {t('hero.name')}
                </h1>
                <p className="mt-5 max-w-xl font-heading text-xl font-medium leading-snug text-ink sm:text-2xl">
                    {t('hero.role')}
                </p>
                <p className="mt-3 max-w-lg text-lg leading-relaxed text-muted">
                    {t('hero.slogan')}
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <ButtonLink href="#work" className="px-6 py-3">
                        {t('hero.projects')}
                        <ArrowDownIcon className="h-4 w-4" aria-hidden="true" />
                    </ButtonLink>
                    <ButtonLink href="#ConnectSection" variant="secondary" className="px-6 py-3">
                        {t('hero.connect')}
                    </ButtonLink>
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-5 text-sm text-muted">
                    <span className="inline-flex items-center gap-2">
                        <MapPinIcon className="h-5 w-5 text-brand" aria-hidden="true" />
                        Valdivia, Chile
                    </span>
                    <Link to="/cv" className="inline-flex min-h-[44px] items-center font-medium text-brand hover:underline">
                        {t('hero.viewCV')}
                    </Link>
                </div>
            </div>
            <figure className="mx-auto w-full max-w-[400px] rounded-ds-xl border border-line bg-panel p-3 shadow-ds-sm lg:mx-0 lg:justify-self-end">
                <img
                    src={portrait.src || portrait}
                    srcSet={`${portraitSmall.src || portraitSmall} 360w, ${portrait.src || portrait} 670w`}
                    sizes="(max-width: 439px) calc(100vw - 66px), 374px"
                    alt={t('hero.name')}
                    width={670}
                    height={652}
                    fetchPriority="high"
                    decoding="async"
                    className="aspect-[1/1] w-full rounded-ds-lg object-cover object-center"
                />
                <figcaption className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-3 py-4">
                    <span className="font-heading text-3xl font-bold tracking-tight text-brand">10+</span>
                    <span className="text-sm font-medium text-muted">{t('hero.experience')}</span>
                </figcaption>
            </figure>
        </section>
    );
};

export default Hero;
