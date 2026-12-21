import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { LoadingState, Skeleton } from '../ui';

const TIER_TEXT = {
    1: 'text-yellow-600 dark:text-yellow-400',
    2: 'text-muted',
    3: 'text-orange-600 dark:text-orange-400',
};

export default function AnalysisHistory({ history, loading, onSelect }) {
    const { t } = useTranslation();

    if (loading) {
        return (
            <div>
                <h2 className="text-lg font-semibold text-ink mb-4">
                    {t('mtg.history.title')}
                </h2>
                <LoadingState label={t('mtg.loading')}><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map(index => <Skeleton key={index} className="h-24 w-full" />)}</div></LoadingState>
            </div>
        );
    }

    return (
        <div>
            <h2 className="text-lg font-semibold text-ink mb-4">
                {t('mtg.history.title')}
            </h2>

            {history.length === 0 ? (
                <p className="rounded-ds-lg border border-line bg-panel p-5 text-sm text-muted">
                    {t('mtg.history.empty')}
                </p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {history.map((run) => (
                        <button
                            key={run.id}
                            onClick={() => onSelect(run)}
                            className="text-left bg-panel rounded-xl border border-line p-4 shadow-sm hover:border-brand hover:shadow-md transition-all"
                        >
                            {/* Format + Tier */}
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-xs font-semibold uppercase tracking-wide text-brand">
                                    {t(`mtg.formats.${run.format_slug}`, run.format_slug)}
                                </span>
                                {run.tier_detected && (
                                    <span className={`text-xs font-bold ${TIER_TEXT[run.tier_detected]}`}>
                                        T{run.tier_detected}
                                    </span>
                                )}
                            </div>

                            {/* Deck name */}
                            {(run.mtg_user_decks?.name || run.analysis_data?.deck_name) && (
                                <p className="text-xs font-medium text-muted truncate mb-0.5">
                                    {run.mtg_user_decks?.name || run.analysis_data?.deck_name}
                                </p>
                            )}

                            {/* Archetype or fallback */}
                            <p className="text-sm font-medium text-ink truncate">
                                {run.archetype_detected || '—'}
                            </p>

                            {/* Confidence + date */}
                            <div className="flex items-center justify-between mt-2">
                                {run.confidence_score > 0 && (
                                    <span className="text-xs text-muted">
                                        {Math.round(run.confidence_score * 100)}%
                                    </span>
                                )}
                                <span className="text-xs text-muted ml-auto">
                                    {new Date(run.created_at).toLocaleDateString()}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

AnalysisHistory.propTypes = {
    history: PropTypes.array.isRequired,
    loading: PropTypes.bool.isRequired,
    onSelect: PropTypes.func.isRequired,
};
