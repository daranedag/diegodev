import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Project from '../components/Portfolio/Project';
import ProjectModal from '../components/Portfolio/ProjectModal';
import { Button } from '../components/ui';
import PropTypes from 'prop-types';
import { getProjects, filterProjects } from '../data/projects';

const Portfolio = ({ isDark, toggleTheme }) => {
    const { t } = useTranslation();
    const [selectedId, setSelectedId] = useState(null);
    const [filter, setFilter] = useState('all');
    const projects = getProjects(t);
    const visible = filterProjects(projects, filter);
    const selected = projects.find(project => project.id === selectedId) || null;

    return (
        <div className="flex min-h-screen w-full flex-col bg-canvas font-sans text-ink transition-colors duration-300">
            <Header isDark={isDark} toggleTheme={toggleTheme} />
            <main id="main-content" tabIndex={-1} className="flex-1">
                <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
                    <h1 className="font-heading text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">{t('portfolio.title')}</h1>
                    <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{t('portfolio.description')}</p>

                    <div className="mb-6 mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
                        <div role="group" aria-label={t('portfolio.filterLabel')} className="flex flex-wrap gap-2">
                            {['all', 'frontend', 'fullstack'].map(type => (
                                <Button key={type} variant={filter === type ? 'primary' : 'secondary'} aria-pressed={filter === type} onClick={() => setFilter(type)}>{t('portfolio.types.' + type)}</Button>
                            ))}
                        </div>
                        <p role="status" className="text-sm text-muted">{t('portfolio.results', { count: visible.length })}</p>
                    </div>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
                        {visible.map(project => <Project key={project.id} project={project} featured={!!project.milestone} onClick={() => setSelectedId(project.id)} />)}
                    </div>
                </div>
            </main>
            <Footer />
            <ProjectModal isOpen={!!selected} project={selected} onClose={() => setSelectedId(null)} />
        </div>
    );
};

Portfolio.propTypes = { isDark: PropTypes.bool.isRequired, toggleTheme: PropTypes.func.isRequired };
export default Portfolio;
