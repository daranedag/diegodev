import { useTranslation } from 'react-i18next';
import { Link, useLocation } from '@/navigation';
import { EnvelopeIcon, ArrowUpRightIcon } from '@heroicons/react/24/outline';

const Footer = () => {
    const { t } = useTranslation();
    const { localizedRouting } = useLocation();
    return (
        <footer className="border-t border-line bg-panel">
            <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr]">
                    <div>
                        <Link to="/" className="inline-flex min-h-[44px] items-center font-heading text-xl font-bold text-ink hover:text-brand">DieGui DeV</Link>
                        <p className="mt-1 text-sm text-muted">Diego Araneda · Valdivia, Chile</p>
                        <a href="mailto:daranedag@gmail.com" className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-brand hover:underline">
                            <EnvelopeIcon className="h-5 w-5" aria-hidden="true" /> {t('connect.email')}
                        </a>
                    </div>
                    <nav aria-label={t('footer.navigation')} className="flex flex-col items-start gap-1">
                        <h2 className="mb-2 text-sm font-semibold text-ink">{t('footer.navigation')}</h2>
                        {[...(localizedRouting ? ['services'] : []), 'portfolio','bio','cv','blog'].map(page => <Link key={page} to={'/' + page} className="inline-flex min-h-[44px] items-center text-sm text-muted hover:text-brand hover:underline">{t('header.' + page)}</Link>)}
                    </nav>
                    <nav aria-label={t('footer.social')} className="flex flex-col items-start gap-1">
                        <h2 className="mb-2 text-sm font-semibold text-ink">{t('footer.social')}</h2>
                        {[['LinkedIn','https://www.linkedin.com/in/daranedag/'],['GitHub','https://github.com/daranedag/'],['X / Twitter','https://x.com/mr_diegui'],['Instagram','https://www.instagram.com/mrdiegui/']].map(([name, href]) =>
                            <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={t('connect.openSocial', { name })} className="inline-flex min-h-[44px] items-center gap-2 text-sm text-muted hover:text-brand hover:underline">
                                {name}<ArrowUpRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                        )}
                    </nav>
                </div>
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                    <p className="text-sm text-muted">{t('footer.copyright', { year: new Date().getFullYear() })}</p>
                    <nav aria-label={t('footer.legal')} className="flex flex-wrap gap-x-5 gap-y-1">
                        {[['/privacidad','privacy'],['/condiciones-del-servicio/','terms'],['/eliminacion-de-datos/','dataDeletion']].map(([href,key]) =>
                            <a key={href} href={href} className="inline-flex min-h-[44px] items-center text-sm text-muted hover:text-brand hover:underline">{t('footer.' + key)}</a>
                        )}
                    </nav>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
