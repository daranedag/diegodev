import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { neon } from '@/data-client';
import { Button, Dialog, Notice, TextField, TextareaField, SelectField } from '../ui';

export default function CardModal({ card, onClose, onUpdate, onDelete }) {
    const { t } = useTranslation();
    const [title, setTitle] = useState(card.title ?? '');
    const [description, setDescription] = useState(card.description ?? '');
    const [priority, setPriority] = useState(card.priority ?? 'medium');
    const [dueDate, setDueDate] = useState(card.due_date ?? '');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(false);

    async function handleSave(e) {
        e.preventDefault();
        if (saving || !title.trim()) return;
        setSaving(true);
        setError(false);
        try {
            const { data, error: saveError } = await neon.from('kanban_cards')
                .update({ title: title.trim(), description: description.trim() || null, priority, due_date: dueDate || null })
                .eq('id', card.id).select();
            if (saveError || !data?.[0]) throw saveError || new Error('Card update failed');
            onUpdate(data[0]);
            onClose();
        } catch (err) { console.error(err); setError(true); }
        finally { setSaving(false); }
    }
    return <Dialog open title={t('kanban.editCard')} onClose={onClose} closeLabel={t('kanban.cancel')} busy={saving}>
        <form onSubmit={handleSave} className="space-y-4">
            <TextField label={t('kanban.cardTitle')} value={title} onChange={e => setTitle(e.target.value)} required />
            <TextareaField label={t('kanban.description')} value={description} onChange={e => setDescription(e.target.value)} rows={4} />
            <div className="grid gap-4 sm:grid-cols-2">
                <SelectField label={t('kanban.priorityLabel')} value={priority} onChange={e => setPriority(e.target.value)}>
                    {['low','medium','high'].map(value => <option key={value} value={value}>{t('kanban.priority.' + value)}</option>)}
                </SelectField>
                <TextField label={t('kanban.dueDate')} type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
            </div>
            {error && <Notice tone="danger">{t('kanban.actionError')}</Notice>}
            <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-4">
                <Button variant="ghost" className="text-danger" disabled={saving} onClick={onDelete}>{t('kanban.deleteCard')}</Button>
                <Button type="submit" loading={saving} disabled={!title.trim()} loadingLabel={t('kanban.saving')}>{t('kanban.save')}</Button>
            </div>
        </form>
    </Dialog>;
}
