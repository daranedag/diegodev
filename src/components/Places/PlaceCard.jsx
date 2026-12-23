import { safeHttpUrl } from '../../lib/site-policy.mjs'
import PropTypes from 'prop-types'
import { TrashIcon, PencilIcon, MapPinIcon, PhoneIcon, GlobeAltIcon } from '@heroicons/react/24/outline'
import { useTranslation } from 'react-i18next'
import { IconButton } from '../ui'

const TYPE_STYLES = {
    restaurant: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    bar: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    cafe: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    otro: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
}

export default function PlaceCard({ place, itemCount, onClick, onEdit, onDelete }) {
    const { t } = useTranslation()

    function handleEdit(e) {
        e.stopPropagation()
        onEdit()
    }

    function handleDelete(e) {
        e.stopPropagation()
        onDelete()
    }

    return (
        <div
            className="ds-card p-5 flex flex-col gap-3"
        >
            {/* Header row */}
            <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                    <h2 className="font-heading text-xl font-semibold text-ink break-words">
                        <button type="button" onClick={onClick} className="text-left min-h-11 hover:text-brand hover:underline">{place.name}</button>
                    </h2>
                    <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_STYLES[place.type] ?? TYPE_STYLES.otro}`}>
                        {t(`places.types.${place.type}`)}
                    </span>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                    <IconButton onClick={handleEdit} label={t('places.edit')} variant="secondary">
                        <PencilIcon className="w-5 h-5" aria-hidden="true" />
                    </IconButton>
                    <IconButton onClick={handleDelete} label={t('places.delete')} className="text-danger">
                        <TrashIcon className="w-5 h-5" aria-hidden="true" />
                    </IconButton>
                </div>
            </div>

            {/* Notes excerpt */}
            {place.notes && (
                <p className="text-sm text-muted line-clamp-2">
                    {place.notes}
                </p>
            )}

            {/* Contact/links row */}
            <div className="flex flex-wrap items-center gap-3 mt-1">
                {safeHttpUrl(place.google_maps_url) && (
                    <a
                        href={safeHttpUrl(place.google_maps_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="inline-flex min-h-[44px] items-center gap-1 text-sm text-brand hover:underline"
                    >
                        <MapPinIcon className="w-3.5 h-3.5" />
                        Maps
                    </a>
                )}
                {place.phone && (
                    <a
                        href={`tel:${place.phone}`}
                        onClick={e => e.stopPropagation()}
                        className="inline-flex min-h-[44px] items-center gap-1 text-sm text-muted hover:text-gray-700 dark:hover:text-gray-200"
                    >
                        <PhoneIcon className="w-3.5 h-3.5" />
                        {place.phone}
                    </a>
                )}
                {place.instagram && (
                    <a
                        href={`https://instagram.com/${place.instagram.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="text-xs text-pink-500 hover:underline"
                    >
                        {place.instagram.startsWith('@') ? place.instagram : `@${place.instagram}`}
                    </a>
                )}
                {safeHttpUrl(place.website) && (
                    <a
                        href={safeHttpUrl(place.website)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="inline-flex min-h-[44px] items-center gap-1 text-sm text-muted hover:text-gray-700 dark:hover:text-gray-200"
                    >
                        <GlobeAltIcon className="w-3.5 h-3.5" />
                        {t('places.website')}
                    </a>
                )}
            </div>

            {/* Footer: item count */}
            <div className="mt-auto pt-3 border-t border-line">
                <span className="text-xs text-muted">
                    {itemCount === 1
                        ? t('places.itemCount_one', { count: itemCount })
                        : t('places.itemCount_other', { count: itemCount })}
                </span>
            </div>
        </div>
    )
}

PlaceCard.propTypes = {
    place: PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
        type: PropTypes.string.isRequired,
        google_maps_url: PropTypes.string,
        phone: PropTypes.string,
        instagram: PropTypes.string,
        website: PropTypes.string,
        notes: PropTypes.string,
    }).isRequired,
    itemCount: PropTypes.number.isRequired,
    onClick: PropTypes.func.isRequired,
    onEdit: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
}
