import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { Link, useLocation } from '@/navigation';
import { useTranslation } from 'react-i18next';
import Header from '../components/Header';
import Hero from '../components/Home/Hero';
import FeaturedWork from '../components/Home/FeaturedWork';
import ConnectSection from '../components/Home/ConnectSection';
import Footer from '../components/Footer';
import PropTypes from 'prop-types';

const Home = ({ isDark, toggleTheme }) => {
    const { t } = useTranslation();
    const { localizedRouting } = useLocation();

    return (
        <div className="flex min-h-screen w-full flex-col bg-canvas font-sans text-ink transition-colors duration-300">
            <Header isDark={isDark} toggleTheme={toggleTheme} />

            <main id="main-content" tabIndex={-1} className="flex-1">
                <div className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16 lg:px-12 lg:pt-24">
                    <Hero />
                    {localizedRouting && <section className="mt-16 rounded-ds-lg border border-line bg-panel p-6 sm:mt-20 sm:p-8" aria-labelledby="services-home-title">
                        <h2 id="services-home-title" className="font-heading text-3xl font-bold tracking-tight">{t('home.servicesTitle')}</h2>
                        <p className="mt-3 max-w-3xl leading-relaxed text-muted">{t('home.servicesIntro')}</p>
                        <Link to="/services" className="mt-4 inline-flex min-h-[44px] items-center gap-2 font-semibold text-brand hover:underline">{t('home.servicesLink')}<ArrowRightIcon className="h-4 w-4" aria-hidden="true" /></Link>
                    </section>}
                    <FeaturedWork />
                    <section id="about" aria-labelledby="about-title" className="mt-16 grid gap-6 border-y border-line py-10 sm:mt-24 sm:py-14 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1fr)] lg:gap-16">
                        <div>
                            <h2 id="about-title" className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{t('home.aboutTitle')}</h2>
                            <Link to="/bio" className="mt-3 inline-flex min-h-[44px] items-center gap-2 font-semibold text-brand hover:underline">
                                {t('home.readBio')}
                                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </div>
                        <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{t('home.about')}</p>
                    </section>
                    <ConnectSection />
                </div>
            </main>

            <Footer />
        </div>
    );
};

Home.propTypes = {
    isDark: PropTypes.bool.isRequired,
    toggleTheme: PropTypes.func.isRequired,
};

export default Home;
