import { safeHttpUrl } from '../../lib/site-policy.mjs'
import { Dialog, Button, ConfirmDialog, Notice, LoadingState } from '../ui'
import { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import {
    TrashIcon,
    PencilIcon,
    PlusIcon,
    MapPinIcon,
    PhoneIcon,
    GlobeAltIcon,
    CheckIcon,
} from '@heroicons/react/24/outline'
import { useTranslation } from 'react-i18next'
import { PlacesService } from '../../services/PlacesService'
import { useAuth } from '../../context/AuthContext'

const EMPTY_ITEM = { name: '', price: '', notes: '', visited_date: '' }

const TYPE_STYLES = {
    restaurant: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    bar: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    cafe: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    otro: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
}

function formatDate(dateStr) {
    if (!dateStr) return null
    try {
        return format(parseISO(dateStr), 'dd/MM/yyyy', { locale: es })
    } catch {
        return dateStr
    }
}

export default function PlaceDetailModal({ place, onClose }) {
    const { t } = useTranslation()
    const { user } = useAuth()
    const [deleteItem, setDeleteItem] = useState(null)
    const [deleting, setDeleting] = useState(false)
    const [actionError, setActionError] = useState(false)
    const [items, setItems] = useState([])
    const [loadingItems, setLoadingItems] = useState(true)
    const [itemLoadError, setItemLoadError] = useState(false)
    const [showItemForm, setShowItemForm] = useState(false)
    const [editingItem, setEditingItem] = useState(null) // item object or null
    const [itemForm, setItemForm] = useState({ ...EMPTY_ITEM })
    const [savingItem, setSavingItem] = useState(false)

    useEffect(() => {
        loadItems()
    }, [place.id])

    async function loadItems() {
        setLoadingItems(true)
        setItemLoadError(false)
        try {
            const data = await PlacesService.getPlaceItems(place.id)
            setItems(data)
        } catch (err) {
            console.error(err)
            setItemLoadError(true)
        } finally {
            setLoadingItems(false)
        }
    }

    function openAddItem() {
        setEditingItem(null)
        setItemForm({ ...EMPTY_ITEM })
        setShowItemForm(true)
    }

    function openEditItem(item) {
        setEditingItem(item)
        setItemForm({
            name: item.name ?? '',
            price: item.price ?? '',
            notes: item.notes ?? '',
            visited_date: item.visited_date ?? '',
        })
        setShowItemForm(true)
    }

    function cancelItemForm() {
        setShowItemForm(false)
        setEditingItem(null)
        setItemForm({ ...EMPTY_ITEM })
    }

    function handleItemFormChange(e) {
        const { name, value } = e.target
        setItemForm(prev => ({ ...prev, [name]: value }))
    }

    async function handleItemSubmit(e) {
        e.preventDefault()
        setSavingItem(true)
        setActionError(false)
        try {
            const payload = {
                name: itemForm.name.trim(),
                price: itemForm.price.trim() || null,
                notes: itemForm.notes.trim() || null,
                visited_date: itemForm.visited_date || null,
            }
            if (editingItem) {
                const updated = await PlacesService.updatePlaceItem(editingItem.id, payload)
                setItems(prev => prev.map(i => (i.id === editingItem.id ? updated : i)))
            } else {
                const created = await PlacesService.createPlaceItem({
                    ...payload,
                    place_id: place.id,
                    user_id: user.id,
                })
                setItems(prev => [created, ...prev])
            }
            cancelItemForm()
        } catch (err) {
            console.error(err)
            setActionError(true)
        } finally {
            setSavingItem(false)
        }
    }

    async function handleDeleteItem(itemId) {
        setDeleting(true)
        setActionError(false)
        try {
            await PlacesService.deletePlaceItem(itemId)
            setItems(prev => prev.filter(i => i.id !== itemId))
        } catch (err) {
            console.error(err)
            setActionError(true)
        } finally { setDeleting(false); setDeleteItem(null) }
    }

    const inputClass = 'ds-control'
    const labelClass = 'block text-xs font-medium text-muted mb-1'

    return (
        <>
        <Dialog open title={place.name} onClose={onClose} closeLabel={t('places.cancel')} wide busy={savingItem || deleting}>                {/* Header */}
                <div className="flex items-start justify-between pb-4 border-b border-line">
                    <div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_STYLES[place.type] ?? TYPE_STYLES.otro}`}>
                                {t(`places.types.${place.type}`)}
                            </span>
                        </div>
                        {/* Contact links */}
                        <div className="flex flex-wrap items-center gap-3 mt-2">
                            {safeHttpUrl(place.google_maps_url) && (
                                <a
                                    href={safeHttpUrl(place.google_maps_url)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 text-xs text-brand hover:underline"
                                >
                                    <MapPinIcon className="w-3.5 h-3.5" />
                                    Google Maps
                                </a>
                            )}
                            {place.phone && (
                                <a
                                    href={`tel:${place.phone}`}
                                    className="flex items-center gap-1 text-xs text-muted hover:text-gray-700 dark:hover:text-gray-200"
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
                                    className="flex items-center gap-1 text-xs text-muted hover:text-gray-700 dark:hover:text-gray-200"
                                >
                                    <GlobeAltIcon className="w-3.5 h-3.5" />
                                    {t('places.website')}
                                </a>
                            )}
                        </div>
                        {place.notes && (
                            <p className="text-xs text-muted mt-2">{place.notes}</p>
                        )}
                    </div>
                </div>

                {actionError && <Notice tone="danger">{t('places.actionError')}</Notice>}
                {/* Items section */}
                <div className="flex flex-col gap-4 pt-5">
                    {/* Section title + add button */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-ink">
                            {t('places.items.title')}
                        </h3>
                        {!showItemForm && (
                            <button
                                onClick={openAddItem}
                                className="ds-button ds-button--secondary"
                            >
                                <PlusIcon className="w-4 h-4" />
                                {t('places.items.add')}
                            </button>
                        )}
                    </div>

                    {/* Inline item form */}
                    {showItemForm && (
                        <form
                            onSubmit={handleItemSubmit}
                            className="bg-subtle rounded-xl border border-line p-4 flex flex-col gap-3"
                        >
                            <p className="text-xs font-semibold text-muted uppercase tracking-wide">
                                {editingItem ? t('places.items.editItem') : t('places.items.newItem')}
                            </p>
                            {/* Name */}
                            <div>
                                <label htmlFor="place-item-name" className={labelClass}>{t('places.items.form.name')} *</label>
                                <input
                                    id="place-item-name" name="name"
                                    value={itemForm.name}
                                    onChange={handleItemFormChange}
                                    required
                                    className={inputClass}
                                    placeholder={t('places.items.form.namePlaceholder')}
                                />
                            </div>
                            {/* Price + Date */}
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="flex-1">
                                    <label htmlFor="place-item-price" className={labelClass}>{t('places.items.form.price')}</label>
                                    <input
                                        id="place-item-price" name="price"
                                        value={itemForm.price}
                                        onChange={handleItemFormChange}
                                        className={inputClass}
                                        placeholder={t('places.items.form.pricePlaceholder')}
                                    />
                                </div>
                                <div className="flex-1">
                                    <label htmlFor="place-item-visited_date" className={labelClass}>{t('places.items.form.visitedDate')}</label>
                                    <input
                                        id="place-item-visited_date" name="visited_date"
                                        type="date"
                                        value={itemForm.visited_date}
                                        onChange={handleItemFormChange}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                            {/* Notes */}
                            <div>
                                <label htmlFor="place-item-notes" className={labelClass}>{t('places.items.form.notes')}</label>
                                <textarea
                                    id="place-item-notes" name="notes"
                                    value={itemForm.notes}
                                    onChange={handleItemFormChange}
                                    rows={2}
                                    className={`${inputClass} resize-none`}
                                    placeholder={t('places.items.form.notesPlaceholder')}
                                />
                            </div>
                            {/* Form actions */}
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={cancelItemForm}
                                    className="flex-1 py-1.5 rounded-lg border border-control-line text-muted text-xs font-medium hover:bg-subtle transition-colors"
                                >
                                    {t('places.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingItem || !itemForm.name.trim()}
                                    className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-brand-solid text-on-brand text-xs font-medium hover:bg-brand-solid/90 disabled:opacity-50 transition-colors"
                                >
                                    <CheckIcon className="w-3.5 h-3.5" />
                                    {savingItem ? t('places.saving') : t('places.save')}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Items list */}
                    {loadingItems ? (
                        <LoadingState label={t('places.loading')} />
                    ) : itemLoadError ? (
                        <Notice tone="danger" action={<Button variant="secondary" onClick={loadItems}>{t('blog.reload')}</Button>}>{t('places.actionError')}</Notice>
                    ) : items.length === 0 && !showItemForm ? (
                        <p className="text-sm text-muted text-center py-6">
                            {t('places.items.empty')}
                        </p>
                    ) : (
                        <ul className="flex flex-col gap-2">
                            {items.map(item => {
                                const dateLabel = item.visited_date
                                    ? formatDate(item.visited_date)
                                    : formatDate(item.created_at)
                                const datePrefix = item.visited_date
                                    ? t('places.items.visitedOn')
                                    : t('places.items.addedOn')

                                return (
                                    <li
                                        key={item.id}
                                        className="flex items-start justify-between gap-2 bg-subtle rounded-lg px-3 py-2.5 group"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-sm font-medium text-ink">
                                                    {item.name}
                                                </span>
                                                {item.price && (
                                                    <span className="text-xs font-semibold text-brand bg-brand-soft px-1.5 py-0.5 rounded">
                                                        {item.price}
                                                    </span>
                                                )}
                                            </div>
                                            {item.notes && (
                                                <p className="text-xs text-muted mt-0.5">
                                                    {item.notes}
                                                </p>
                                            )}
                                            <p className="text-xs text-muted mt-1">
                                                {datePrefix} {dateLabel}
                                            </p>
                                        </div>
                                        {/* Item actions */}
                                        <div className="flex gap-1 flex-shrink-0">
                                            <button
                                                onClick={() => openEditItem(item)}
                                                aria-label={t('places.edit')}
                                                className="ds-button ds-button--ghost ds-button--icon"
                                            >
                                                <PencilIcon className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                onClick={() => setDeleteItem(item)}
                                                aria-label={t('places.delete')}
                                                className="ds-button ds-button--ghost ds-button--icon text-danger"
                                            >
                                                <TrashIcon className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </div>
        </Dialog>
        <ConfirmDialog open={!!deleteItem} title={t('places.delete')} description={t('places.deleteItemConfirm', { name: deleteItem?.name || '' })} confirmLabel={t('places.delete')} cancelLabel={t('places.cancel')} busy={deleting} onClose={() => setDeleteItem(null)} onConfirm={() => deleteItem && handleDeleteItem(deleteItem.id)} />
        </>
    )
}
PlaceDetailModal.propTypes = {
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
    onClose: PropTypes.func.isRequired,
}
