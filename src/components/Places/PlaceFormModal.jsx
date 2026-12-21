import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, Notice, TextField, SelectField, TextareaField } from '../ui';
import { safeHttpUrl } from '../../lib/site-policy.mjs';

const EMPTY_FORM = { name: '', type: 'restaurant', google_maps_url: '', phone: '', instagram: '', website: '', notes: '' };

export default function PlaceFormModal({ place, onSave, onClose }) {
    const { t } = useTranslation();
    const [form, setForm] = useState(() => Object.fromEntries(Object.entries(EMPTY_FORM).map(([key, value]) => [key, place?.[key] ?? value])));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(false);
    const [validateUrls, setValidateUrls] = useState(false);
    const handleChange = e => setForm(previous => ({ ...previous, [e.target.name]: e.target.value }));
    const field = name => ({ name, value: form[name], onChange: handleChange });

    async function handleSubmit(e) {
        e.preventDefault();
        if (saving || !form.name.trim()) return;
        setValidateUrls(true);
        if (['google_maps_url', 'website'].some(name => form[name].trim() && !safeHttpUrl(form[name]))) return;
        setSaving(true);
        setError(false);
        try {
            await onSave({
                name: form.name.trim(), type: form.type,
                google_maps_url: form.google_maps_url.trim() || null,
                phone: form.phone.trim() || null, instagram: form.instagram.trim() || null,
                website: form.website.trim() || null, notes: form.notes.trim() || null,
            });
        } catch (err) { console.error(err); setError(true); }
        finally { setSaving(false); }
    }
    return <Dialog open title={t(place ? 'places.editPlace' : 'places.addPlace')} onClose={onClose} closeLabel={t('places.cancel')} busy={saving}>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)]">
                <TextField {...field('name')} label={t('places.form.name')} required placeholder={t('places.form.namePlaceholder')} />
                <SelectField {...field('type')} label={t('places.form.type')}>{['restaurant','bar','cafe','otro'].map(type => <option key={type} value={type}>{t('places.types.' + type)}</option>)}</SelectField>
            </div>
            <TextField {...field('google_maps_url')} type="url" label={t('places.form.googleMapsUrl')} placeholder="https://maps.google.com/..." error={validateUrls && form.google_maps_url.trim() && !safeHttpUrl(form.google_maps_url) ? t('places.invalidUrl') : undefined} />
            <div className="grid gap-4 sm:grid-cols-2">
                <TextField {...field('phone')} type="tel" label={t('places.form.phone')} placeholder="+56 9 0000 0000" />
                <TextField {...field('instagram')} label={t('places.form.instagram')} placeholder="@usuario" />
            </div>
            <TextField {...field('website')} type="url" label={t('places.form.website')} placeholder="https://..." error={validateUrls && form.website.trim() && !safeHttpUrl(form.website) ? t('places.invalidUrl') : undefined} />
            <TextareaField {...field('notes')} label={t('places.form.notes')} rows={3} placeholder={t('places.form.notesPlaceholder')} />
            {error && <Notice tone="danger">{t('places.actionError')}</Notice>}
            <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                <Button variant="secondary" disabled={saving} onClick={onClose}>{t('places.cancel')}</Button>
                <Button type="submit" loading={saving} disabled={!form.name.trim()} loadingLabel={t('places.saving')}>{t('places.save')}</Button>
            </div>
        </form>
    </Dialog>;
}
