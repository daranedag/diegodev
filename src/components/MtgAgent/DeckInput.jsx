import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { Button, TextField, SelectField, TextareaField, Notice } from '../ui';

const FORMATS = [
    { slug: 'standard' },
    { slug: 'modern' },
    { slug: 'pauper' },
];

export default function DeckInput({ onAnalyze, isAnalyzing, error }) {
    const { t } = useTranslation();
    const [formatSlug, setFormatSlug] = useState('');
    const [deckName, setDeckName] = useState('');
    const [rawDecklist, setRawDecklist] = useState('');
    const [validationError, setValidationError] = useState(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        setValidationError(null);

        if (!rawDecklist.trim()) {
            setValidationError(t('mtg.deckInput.errors.emptyDecklist'));
            return;
        }
        if (!formatSlug) {
            setValidationError(t('mtg.deckInput.errors.noFormat'));
            return;
        }

        onAnalyze(rawDecklist.trim(), formatSlug, deckName.trim() || null);
    };

    const displayError = validationError || error;

    return (
        <form onSubmit={handleSubmit} className="ds-card p-5 flex flex-col gap-4 h-full">
            <h2 className="text-lg font-semibold text-ink">{t('mtg.deckInput.title')}</h2>
            <SelectField name="format" label={t('mtg.deckInput.format')} value={formatSlug} onChange={e => setFormatSlug(e.target.value)} required>
                <option value="">{t('mtg.deckInput.selectFormat')}</option>
                {FORMATS.map(f => <option key={f.slug} value={f.slug}>{t(`mtg.formats.${f.slug}`)}</option>)}
            </SelectField>
            <TextField name="deckName" label={t('mtg.deckInput.deckName')} value={deckName} onChange={e => setDeckName(e.target.value)} maxLength={120} autoComplete="off" placeholder={t('mtg.deckInput.deckNamePlaceholder')} />
            <TextareaField name="decklist" label={t('mtg.deckInput.decklist')} value={rawDecklist} onChange={e => setRawDecklist(e.target.value)} maxLength={32000} rows={16} required className="font-mono" placeholder={t('mtg.deckInput.decklistPlaceholder')} spellCheck={false} />
            {displayError && <Notice tone="danger">{displayError}</Notice>}
            <Button type="submit" className="w-full" loading={isAnalyzing} loadingLabel={t('mtg.deckInput.analyzing')}>{t('mtg.deckInput.analyze')}</Button>
        </form>
    );
}
DeckInput.propTypes = {
    onAnalyze: PropTypes.func.isRequired,
    isAnalyzing: PropTypes.bool.isRequired,
    error: PropTypes.string,
};
