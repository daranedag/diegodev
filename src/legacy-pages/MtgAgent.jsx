import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from '@/navigation';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import DeckInput from '../components/MtgAgent/DeckInput';
import AnalysisPanel from '../components/MtgAgent/AnalysisPanel';
import AnalysisHistory from '../components/MtgAgent/AnalysisHistory';
import { MtgAgentService } from '../services/MtgAgentService';
import WorkspaceHeading from '../components/ui/WorkspaceHeading';
import { LoadingState } from '../components/ui';

export default function MtgAgent({ isDark, toggleTheme }) {
    const { user, loading } = useAuth();
    const navigate = useNavigate();
    const { t } = useTranslation();

    const [analysisResult, setAnalysisResult] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState(null);
    const [history, setHistory] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(true);

    // Auth guard — redirect unauthenticated users to home
    useEffect(() => {
        if (!loading && !user) navigate('/');
    }, [user, loading, navigate]);

    const loadHistory = useCallback(async () => {
        setLoadingHistory(true);
        try {
            const data = await MtgAgentService.getAnalysisHistory(12);
            setHistory(data);
        } catch (err) {
            console.error('Failed to load analysis history:', err);
        } finally {
            setLoadingHistory(false);
        }
    }, []);

    useEffect(() => {
        if (user) loadHistory();
    }, [user, loadHistory]);

    const handleAnalyze = async (rawDecklist, formatSlug, deckName) => {
        setIsAnalyzing(true);
        setAnalysisError(null);
        try {
            const deckHash = await MtgAgentService.getDeckHash(rawDecklist, formatSlug);
            const cachedRun = await MtgAgentService.getCachedAnalysisRun(deckHash, user.id);
            if (cachedRun?.analysis_data) {
                setAnalysisResult({
                    ...cachedRun.analysis_data,
                    raw_decklist: rawDecklist,
                    deck_hash: deckHash,
                    cache_hit: true,
                });
                return;
            }

            const result = await MtgAgentService.analyzeDecklist(rawDecklist, formatSlug, deckName);
            // Embed the raw decklist so it's available in the panel and persisted in analysis_data
            const enrichedResult = { ...result, raw_decklist: rawDecklist, deck_hash: result.deck_hash ?? deckHash };
            setAnalysisResult(enrichedResult);
            // Persist the run in the background; refresh history when done
            if (user) {
                MtgAgentService.saveAnalysisRun(user.id, formatSlug, enrichedResult)
                    .then(() => loadHistory())
                    .catch(console.error);
            }
        } catch (err) {
            setAnalysisError(err.message || t('mtg.deckInput.errors.analyzeFailed'));
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleSelectHistory = (run) => {
        setAnalysisResult(run.analysis_data);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (loading || !user) return <div className="flex min-h-screen flex-col bg-canvas"><Header isDark={isDark} toggleTheme={toggleTheme} /><main id="main-content" className="flex flex-1 items-center justify-center"><LoadingState label={t("mtg.loading")} /></main><Footer /></div>;

    return (
        <div className="min-h-screen flex flex-col bg-canvas transition-colors">
            <Header isDark={isDark} toggleTheme={toggleTheme} />

            <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-10 w-full">
                <WorkspaceHeading title={t("mtg.title")} subtitle={t("mtg.subtitle")} />

                {/* Input | Results grid */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-10">
                    <div className="min-w-0 lg:col-span-2">
                        <DeckInput
                            onAnalyze={handleAnalyze}
                            isAnalyzing={isAnalyzing}
                            error={analysisError}
                        />
                    </div>
                    <div className="min-w-0 lg:col-span-3">
                        <AnalysisPanel result={analysisResult} loading={isAnalyzing} />
                    </div>
                </div>

                {/* History section */}
                <div className="border-t border-line pt-8">
                    <AnalysisHistory
                        history={history}
                        loading={loadingHistory}
                        onSelect={handleSelectHistory}
                    />
                </div>
            </main>

            <Footer />
        </div>
    );
}

MtgAgent.propTypes = {
    isDark: PropTypes.bool.isRequired,
    toggleTheme: PropTypes.func.isRequired,
};
