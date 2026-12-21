import { useRef, useState } from 'react';
import { ArrowDownTrayIcon, EnvelopeIcon, EyeIcon, GlobeAltIcon, MapPinIcon, PhoneIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';
import Educacion from '../components/CV/Educacion';
import Skills from '../components/CV/Skills';
import Experiencia from '../components/CV/Experiencia';
import Logros from '../components/CV/Logros';
import Resumen from '../components/CV/Resumen';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Button, Notice } from '../components/ui';

const filename = 'CV_Diego_Araneda.pdf';

const CV = ({ isDark, toggleTheme }) => {
    const { t } = useTranslation();
    const cvRef = useRef(null);
    const exporting = useRef(false);
    const [busy, setBusy] = useState(null);
    const [error, setError] = useState(null);

    const exportPDF = async mode => {
        if (exporting.current || !cvRef.current) return;
        setError(null);
        // Open synchronously on the user's click, before any asynchronous work.
        const preview = mode === 'preview' ? window.open('', '_blank') : null;
        if (mode === 'preview' && !preview) {
            setError('cv.popupBlocked');
            return;
        }
        exporting.current = true;
        setBusy(mode);
        let worker;
        try {
            if (preview) {
                preview.opener = null;
                preview.document.title = filename;
                preview.document.body.textContent = t('cv.generating');
            }
            const { default: html2pdf } = await import('html2pdf.js');
            if (document.fonts?.ready) await document.fonts.ready;
            // Export an independent copy; never change the live site theme or layout.
            const clone = cvRef.current.cloneNode(true);
            clone.classList.add('cv-export');
            const options = {
                margin: [10, 10, 10, 10],
                filename,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    backgroundColor: '#ffffff',
                    windowWidth: 794,
                    onclone: documentCopy => {
                        // This is html2canvas's isolated document, not the visible site.
                        documentCopy.documentElement.classList.remove('dark');
                        documentCopy.documentElement.style.colorScheme = 'light';
                    },
                },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
                pagebreak: {
                    mode: ['css', 'legacy'],
                    // Keep the two logical groups together: professional history
                    // on page one, achievements, education and skills on page two.
                    before: '#cv-achievements',
                    avoid: ['.cv-item', '.cv-profile', '.cv-section-title', '#cv-skills'],
                },
            };
            worker = html2pdf().set(options).from(clone);
            if (mode === 'download') {
                await worker.save();
            } else {
                const blob = await worker.outputPdf('blob');
                if (preview.closed) return;
                const url = URL.createObjectURL(blob);
                preview.location.replace(url);
                setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);
            }
        } catch {
            if (preview && !preview.closed) preview.close();
            setError('cv.pdfError');
        } finally {
            // html2pdf normally removes its overlay; also release it on rendering failure.
            worker?.prop?.overlay?.remove();
            exporting.current = false;
            setBusy(null);
        }
    };

    const sections = [
        ['cv-summary','cv.resumenTitle'], ['cv-experience','cv.experienceTitle'],
        ['cv-achievements','cv.achievementsTitle'], ['cv-education','cv.educationTitle'], ['cv-skills','cv.skillsTitle'],
    ];

    return (
        <div className="flex min-h-screen w-full flex-col bg-canvas font-sans text-ink transition-colors duration-300">
            <Header isDark={isDark} toggleTheme={toggleTheme} />
            <main id="main-content" tabIndex={-1} className="flex-1">
                <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
                    <div className="flex flex-wrap items-end justify-between gap-6">
                        <div>
                            <h1 className="font-heading text-4xl font-bold tracking-tight text-ink sm:text-5xl">{t('cv.title')}</h1>
                            <p className="mt-3 max-w-xl text-base text-muted">{t('cv.intro')}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button variant="secondary" onClick={() => exportPDF('preview')} loading={busy === 'preview'} loadingLabel={t('cv.generating')} disabled={!!busy}>
                                <EyeIcon className="h-5 w-5" aria-hidden="true" />{t('cv.preview')}
                            </Button>
                            <Button onClick={() => exportPDF('download')} loading={busy === 'download'} loadingLabel={t('cv.generating')} disabled={!!busy}>
                                <ArrowDownTrayIcon className="h-5 w-5" aria-hidden="true" />{t('cv.downloadPDF')}
                            </Button>
                        </div>
                    </div>
                    {error && <div className="mt-4"><Notice tone="danger">{t(error)}</Notice></div>}
                    <nav aria-label={t('cv.onPage')} className="mb-6 mt-8 flex flex-wrap gap-2 border-y border-line py-3">
                        {sections.map(([id,label]) => <a key={id} href={'#' + id} className="inline-flex min-h-[44px] items-center rounded-ds-md px-3 text-sm font-medium text-muted hover:bg-subtle hover:text-brand">{t(label)}</a>)}
                    </nav>
                    <div ref={cvRef} className="cv-document rounded-ds-xl border border-line bg-panel p-5 sm:p-8 lg:p-10">
                        <div className="cv-profile mb-8 border-b border-line pb-6">
                            <h2 className="font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">Diego Araneda Geldres</h2>
                            <p className="mt-2 text-lg font-medium text-brand">{t('bio.degree')}</p>
                            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
                                <span className="hidden items-center gap-1.5" data-pdf-only><PhoneIcon className="h-4 w-4 shrink-0" aria-hidden="true" />+56 9 6760 3803</span>
                                <a href="mailto:daranedag@gmail.com" className="inline-flex min-h-[44px] items-center gap-1.5 break-all text-brand hover:underline"><EnvelopeIcon className="h-4 w-4 shrink-0" aria-hidden="true" />daranedag@gmail.com</a>
                                <a href="https://diegui.dev" className="inline-flex min-h-[44px] items-center gap-1.5 text-brand hover:underline"><GlobeAltIcon className="h-4 w-4 shrink-0" aria-hidden="true" />diegui.dev</a>
                                <span className="inline-flex min-h-[44px] items-center gap-1.5"><MapPinIcon className="h-4 w-4 shrink-0" aria-hidden="true" />Valdivia, Chile</span>
                            </div>
                        </div>
                        <div className="cv-item mb-8 border-b border-line pb-8"><Resumen /></div>
                        <div className="cv-layout grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-12">
                            <div className="cv-column min-w-0 space-y-10">
                                <Experiencia />
                                <Logros />
                            </div>
                            <div className="cv-column min-w-0 space-y-10 lg:border-l lg:border-line lg:pl-8">
                                <Educacion />
                                <Skills />
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};
export default CV;
