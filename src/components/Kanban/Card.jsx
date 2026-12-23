import { TrashIcon, CalendarIcon, Bars3Icon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Badge, IconButton } from '../ui';

const PRIORITY_TONES = { low: 'success', medium: 'warning', high: 'danger' };
export default function Card({ card, onClick, onDelete, dragHandleProps, moveOptions = [], moving = false, onMove }) {
    const { t } = useTranslation();
    const [option, setOption] = useState('');
    return <article className="group min-w-0 rounded-ds-md border border-line bg-panel p-3 shadow-ds-sm transition-colors hover:border-brand">
        <div className="flex items-start justify-between gap-2">
            {dragHandleProps && <span {...dragHandleProps} aria-label={t('kanban.dragCard', { name: card.title })} className="ds-button ds-button--ghost ds-button--icon cursor-grab"><Bars3Icon className="h-5 w-5" aria-hidden="true" /></span>}
            <button id={'kanban-card-' + card.id} type="button" onClick={onClick} className="min-h-[44px] min-w-0 flex-1 break-words text-left text-sm font-semibold leading-snug text-ink hover:text-brand hover:underline">{card.title}</button>
            <IconButton label={t('kanban.deleteCard')} onClick={onDelete} className="text-danger"><TrashIcon className="h-4 w-4" aria-hidden="true" /></IconButton>
        </div>
        {moveOptions.length > 0 && <details className="mt-2">
            <summary className="min-h-[44px] cursor-pointer py-3 text-sm font-medium text-brand">{t('kanban.moveCard')}</summary>
            <form className="flex flex-wrap gap-2" onSubmit={event => { event.preventDefault(); if (option && moveOptions.some(item => item.value === option)) { onMove(option); setOption(''); } }}>
                <select className="ds-control min-w-0 flex-1 text-sm" aria-label={t('kanban.moveDestination', { name: card.title })} value={option} onChange={event => setOption(event.target.value)} disabled={moving}>
                    <option value="">{t('kanban.chooseDestination')}</option>
                    {moveOptions.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
                <button className="ds-button ds-button--secondary" disabled={moving || !moveOptions.some(item => item.value === option)} type="submit">{t('kanban.moveCard')}</button>
            </form>
        </details>}
        {card.description && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{card.description}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2">
            {card.priority && <Badge tone={PRIORITY_TONES[card.priority] || 'neutral'}>{t('kanban.priority.' + card.priority)}</Badge>}
            {card.due_date && <span className="inline-flex items-center gap-1 text-xs text-muted"><CalendarIcon className="h-4 w-4" aria-hidden="true" />{format(new Date(card.due_date), 'dd/MM/yy')}</span>}
        </div>
    </article>;
}
