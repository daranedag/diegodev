import { TrashIcon, CalendarIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Badge, IconButton } from '../ui';

const PRIORITY_TONES = { low: 'success', medium: 'warning', high: 'danger' };
export default function Card({ card, onClick, onDelete }) {
    const { t } = useTranslation();
    return <article className="group min-w-0 rounded-ds-md border border-line bg-panel p-3 shadow-ds-sm transition-colors hover:border-brand">
        <div className="flex items-start justify-between gap-2">
            <button type="button" onClick={onClick} className="min-h-[44px] min-w-0 flex-1 break-words text-left text-sm font-semibold leading-snug text-ink hover:text-brand hover:underline">{card.title}</button>
            <IconButton label={t('kanban.deleteCard')} onClick={onDelete} className="text-danger"><TrashIcon className="h-4 w-4" aria-hidden="true" /></IconButton>
        </div>
        {card.description && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{card.description}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2">
            {card.priority && <Badge tone={PRIORITY_TONES[card.priority] || 'neutral'}>{t('kanban.priority.' + card.priority)}</Badge>}
            {card.due_date && <span className="inline-flex items-center gap-1 text-xs text-muted"><CalendarIcon className="h-4 w-4" aria-hidden="true" />{format(new Date(card.due_date), 'dd/MM/yy')}</span>}
        </div>
    </article>;
}
