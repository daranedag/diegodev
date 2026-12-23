import PropTypes from 'prop-types';
import { Link, useLocation } from '@/navigation';
import { useTranslation } from 'react-i18next';
import {
    Bars3Icon, ChevronDownIcon, CubeTransparentIcon, KeyIcon, MoonIcon,
    PuzzlePieceIcon, Squares2X2Icon, SunIcon, XMarkIcon, MapPinIcon,
    RectangleGroupIcon, SparklesIcon,
} from '@heroicons/react/24/outline';
import { useEffect, useRef, useState } from 'react';
import LogoLight from '../../assets/img/logoBlanco-ui.webp';
import LogoDark from '../../assets/img/logoNegro-ui.webp';
import AuthButton from './Auth/AuthButton';
import { useAuth } from '../context/AuthContext';
import { IconButton } from './ui';
import { isPrivatePage, languageSwitchPath, unlocalizedPath } from '../lib/site-policy.mjs';

const publicLinks = [
    { label: 'header.home', to: '/' },
    { label: 'header.services', to: '/services', nextOnly: true },
    { label: 'header.portfolio', to: '/portfolio' },
    { label: 'header.bio', to: '/bio' },
    { label: 'header.cv', to: '/cv' },
    { label: 'header.blog', to: '/blog' },
];

const gameLinks = [
    { label: 'header.wordle', description: 'header.wordleDescription', to: '/games/wordle', Icon: Squares2X2Icon },
    { label: 'header.arrowCube', description: 'header.arrowCubeDescription', to: '/games/arrow-cube', Icon: CubeTransparentIcon },
    { label: 'header.cryptogram', description: 'header.cryptogramDescription', to: '/games/cryptogram', Icon: KeyIcon },
    { label: 'header.tantrix', description: 'header.tantrixDescription', to: '/games/tantrix', Icon: PuzzlePieceIcon },
];

const privateLinks = [
    { label: 'header.kanban', to: '/kanban', Icon: RectangleGroupIcon },
    { label: 'places.navLink', to: '/places', Icon: MapPinIcon },
    { label: 'mtg.navLink', to: '/mtg', Icon: SparklesIcon },
];

const isCurrent = (pathname, to) => unlocalizedPath(pathname) === to || (to !== '/' && unlocalizedPath(pathname).startsWith(to + '/'));
const navClass = active => `inline-flex min-h-[44px] items-center gap-1.5 rounded-ds-md px-3 py-2 text-sm font-medium transition-colors ${active ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-subtle hover:text-ink'}`;

function NavItems({ links, pathname, onSelect, mobile = false }) {
    const { t } = useTranslation();
    return links.map(({ label, description, to, Icon }) => (
        <Link key={to} to={to} onClick={onSelect} aria-current={isCurrent(pathname, to) ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-ds-md px-3 py-2.5 transition-colors ${mobile ? 'min-h-[48px] text-base' : 'min-h-[44px] text-sm'} ${isCurrent(pathname, to) ? 'bg-brand-soft text-brand' : 'text-ink hover:bg-subtle'}`}>
            {!!Icon && <Icon className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />}
            <span className="min-w-0">
                <span className="block font-semibold">{t(label)}</span>
                {description && <span className="mt-0.5 block text-xs leading-relaxed text-muted">{t(description)}</span>}
            </span>
        </Link>
    ));
}

function DesktopDisclosure({ id, label, links, pathname, open, setOpen }) {
    const rootRef = useRef(null);
    const buttonRef = useRef(null);
    useEffect(() => {
        if (!open) return;
        const outside = (event) => { if (!rootRef.current?.contains(event.target)) setOpen(false); };
        const escape = (event) => {
            if (event.key === 'Escape') { setOpen(false); buttonRef.current?.focus(); }
        };
        document.addEventListener('pointerdown', outside);
        document.addEventListener('keydown', escape);
        return () => {
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('keydown', escape);
        };
    }, [open, setOpen]);

    return (
        <div className="relative" ref={rootRef} onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}>
            <button type="button" ref={buttonRef} className={navClass(links.some(item => isCurrent(pathname, item.to)))}
                aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
                {label}
                <ChevronDownIcon className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            <div id={id} hidden={!open} className="absolute right-0 top-full z-10 mt-2 w-72 rounded-ds-lg border border-line bg-panel p-2 shadow-ds-lg">
                <NavItems links={links} pathname={pathname} onSelect={() => setOpen(false)} />
            </div>
        </div>
    );
}

const Header = ({ isDark, toggleTheme, alternateAvailable = true }) => {
    const { t, i18n } = useTranslation();
    const { user } = useAuth();
    const { pathname, localizedRouting } = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [mobileGames, setMobileGames] = useState(false);
    const [openDropdown, setOpenDropdown] = useState(null);
    const mobileButton = useRef(null);
    const headerRef = useRef(null);
    const english = i18n.language.startsWith('en');

    useEffect(() => {
        setMobileOpen(false);
        setMobileGames(false);
        setOpenDropdown(null);
    }, [pathname]);

    useEffect(() => {
        if (!mobileOpen) return;
        const escape = event => {
            if (event.key === 'Escape') {
                setMobileOpen(false);
                mobileButton.current?.focus();
            }
        };
        const outside = event => {
            if (!headerRef.current?.contains(event.target)) setMobileOpen(false);
        };
        document.addEventListener('keydown', escape);
        document.addEventListener('pointerdown', outside);
        return () => {
            document.removeEventListener('keydown', escape);
            document.removeEventListener('pointerdown', outside);
        };
    }, [mobileOpen]);

    const closeMobile = () => { setMobileOpen(false); setMobileGames(false); };
    const toggleLanguage = () => i18n.changeLanguage(english ? 'es' : 'en');

    return (
        <header ref={headerRef} className={`sticky top-0 z-30 w-full border-b border-line ${mobileOpen ? 'bg-panel shadow-ds-sm' : 'bg-panel/95 backdrop-blur-md'}`}>
            <a href="#main-content" onClick={closeMobile} className="ds-skip-link">{t('header.skipContent')}</a>
            <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
                <div className="flex min-h-[72px] items-center justify-between gap-2">
                    <Link to="/" onClick={closeMobile} aria-label={t('header.homeLabel')} className="inline-flex min-h-[44px] min-w-0 shrink-0 items-center">
                        <img src={isDark ? (LogoLight.src || LogoLight) : (LogoDark.src || LogoDark)} alt="DieGui DeV" width={160} height={137} className="h-14 w-auto max-w-[120px] object-contain xl:h-11 xl:max-w-[148px]" />
                    </Link>

                    <nav className="hidden items-center gap-0.5 xl:flex" aria-label={t('header.mainNavigation')}>
                        {publicLinks.filter(item => !item.nextOnly || localizedRouting).map(item => (
                            <Link key={item.to} to={item.to} aria-current={isCurrent(pathname, item.to) ? 'page' : undefined} className={navClass(isCurrent(pathname, item.to))}>{t(item.label)}</Link>
                        ))}
                        <DesktopDisclosure id="desktop-games" label={t('header.games')} links={gameLinks} pathname={pathname} open={openDropdown === 'games'} setOpen={value => setOpenDropdown(value ? 'games' : null)} />
                        {user && <DesktopDisclosure id="desktop-tools" label={t('header.tools')} links={privateLinks} pathname={pathname} open={openDropdown === 'tools'} setOpen={value => setOpenDropdown(value ? 'tools' : null)} />}
                    </nav>

                    <div className="flex shrink-0 items-center gap-2">
                        <div className="hidden xl:block"><AuthButton /></div>
                        {localizedRouting && !isPrivatePage(pathname) ? (
                            <a href={languageSwitchPath(pathname, english ? 'es' : 'en', alternateAvailable)} hrefLang={english ? 'es' : 'en'} aria-label={(english ? 'ES' : 'EN') + ' — ' + t('header.languageToggle')} className="ds-button ds-button--ghost ds-button--icon">
                                <span className="text-sm font-semibold">{english ? 'ES' : 'EN'}</span>
                            </a>
                        ) : (
                            <button type="button" onClick={toggleLanguage} aria-label={(english ? 'ES' : 'EN') + ' — ' + t('header.languageToggle')} className="ds-button ds-button--ghost ds-button--icon">
                                <span className="text-sm font-semibold">{english ? 'ES' : 'EN'}</span>
                            </button>
                        )}
                        <IconButton label={t('header.themeToggle', { mode: isDark ? t('header.light') : t('header.dark') })} onClick={toggleTheme}>
                            {isDark ? <SunIcon className="h-5 w-5" aria-hidden="true" /> : <MoonIcon className="h-5 w-5" aria-hidden="true" />}
                        </IconButton>
                        <button type="button" ref={mobileButton} className="ds-button ds-button--secondary ds-button--icon xl:hidden"
                            onClick={() => { setMobileOpen(value => !value); setOpenDropdown(null); }} aria-controls="mobile-navigation" aria-expanded={mobileOpen} aria-label={t('header.menuToggle')}>
                            {mobileOpen ? <XMarkIcon className="h-6 w-6" aria-hidden="true" /> : <Bars3Icon className="h-6 w-6" aria-hidden="true" />}
                        </button>
                    </div>
                </div>

                <div id="mobile-navigation" hidden={!mobileOpen} className="max-h-[calc(100dvh-72px)] overflow-y-auto overscroll-contain border-t border-line pb-5 pt-3 xl:hidden">
                    <nav aria-label={t('header.mainNavigation')} className="space-y-1">
                        <NavItems links={publicLinks.filter(item => !item.nextOnly || localizedRouting)} pathname={pathname} onSelect={closeMobile} mobile />
                        <button type="button" aria-expanded={mobileGames} aria-controls="mobile-games" onClick={() => setMobileGames(value => !value)} className={`flex min-h-[48px] w-full items-center gap-2 rounded-ds-md px-3 py-2 text-left text-base font-semibold ${gameLinks.some(link => isCurrent(pathname, link.to)) ? 'bg-brand-soft text-brand' : 'text-ink hover:bg-subtle'}`}>
                            <PuzzlePieceIcon className="h-5 w-5 text-brand" aria-hidden="true" />
                            <span className="flex-1">{t('header.games')}</span>
                            <ChevronDownIcon className={`h-4 w-4 transition-transform ${mobileGames ? 'rotate-180' : ''}`} aria-hidden="true" />
                        </button>
                        <div id="mobile-games" hidden={!mobileGames} className="ml-3 space-y-1 border-l border-line pl-2">
                            <NavItems links={gameLinks} pathname={pathname} onSelect={closeMobile} mobile />
                        </div>
                        {user && <div className="mt-3 space-y-1 border-t border-line pt-3">
                            <p className="px-3 pb-1 text-xs font-semibold text-muted">{t('header.tools')}</p>
                            <NavItems links={privateLinks} pathname={pathname} onSelect={closeMobile} mobile />
                        </div>}
                    </nav>
                    <div className="mt-3 border-t border-line px-3 pt-3"><AuthButton className="w-full" /></div>
                </div>
            </div>
        </header>
    );
};

Header.propTypes = { isDark: PropTypes.bool.isRequired, toggleTheme: PropTypes.func.isRequired, alternateAvailable: PropTypes.bool };

export default Header;
