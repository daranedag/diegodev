import { useState } from 'react'
import { Droppable, Draggable } from '@hello-pangea/dnd'
import { neon } from '@/data-client'
import Card from './Card'
import CardModal from './CardModal'
import { PlusIcon, TrashIcon, PencilIcon, CheckIcon } from '@heroicons/react/24/outline'
import PropTypes from 'prop-types'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog, Notice } from '../ui'

export default function Column({ column, userId, cards, columns, moving, onMove, onDelete, onUpdateTitle, onCardAdded, onCardDeleted, onCardUpdated }) {
    const { t } = useTranslation()
    const [pendingDelete, setPendingDelete] = useState(null)
    const [deleting, setDeleting] = useState(false)
    const [error, setError] = useState(false)
    const [newCardTitle, setNewCardTitle] = useState('')
    const [addingCard, setAddingCard] = useState(false)
    const [editingTitle, setEditingTitle] = useState(false)
    const [titleInput, setTitleInput] = useState(column.title)
    const [selectedCard, setSelectedCard] = useState(null)

    async function addCard(e) {
        e.preventDefault()
        if (!newCardTitle.trim()) return
        setAddingCard(true)
        const { data } = await neon
            .from('kanban_cards')
            .insert([{
                column_id: column.id,
                user_id: userId,
                title: newCardTitle.trim(),
                position: cards.length,
            }])
            .select()
        if (data) onCardAdded(data[0])
        setNewCardTitle('')
        setAddingCard(false)
    }

    async function deleteCard(cardId) {
        const { error } = await neon.from('kanban_cards').delete().eq('id', cardId)
        if (error) throw error
        onCardDeleted(cardId)
    }

    async function confirmDelete() {
        if (!pendingDelete || deleting) return
        setDeleting(true)
        setError(false)
        try {
            if (pendingDelete.column) await onDelete()
            else {
                await deleteCard(pendingDelete.id)
                if (selectedCard?.id === pendingDelete.id) setSelectedCard(null)
            }
        } catch (err) { console.error(err); setError(true) }
        finally { setPendingDelete(null); setDeleting(false) }
    }

    async function saveTitle() {
        if (titleInput.trim() && titleInput !== column.title) {
            await onUpdateTitle(titleInput.trim())
        }
        setEditingTitle(false)
    }

    return (
        <>
            <div className="flex-shrink-0 w-[min(83vw,320px)] bg-subtle border border-line rounded-ds-lg flex flex-col max-h-[70vh]">
                {/* Column header */}
                <div className="flex items-center justify-between px-3 py-2.5">
                    {editingTitle ? (
                        <div className="flex items-center gap-1 flex-1">
                            <input
                                value={titleInput}
                                onChange={e => setTitleInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && saveTitle()}
                                autoFocus
                                aria-label={t('kanban.renameColumn')}
                                className="ds-control min-w-0 flex-1 text-sm font-semibold"
                            />
                            <button onClick={saveTitle} aria-label={t("kanban.save")} className="ds-button ds-button--ghost ds-button--icon">
                                <CheckIcon className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <>
                            <h3 className="text-sm font-semibold text-ink flex-1 truncate">
                                {column.title}
                                <span className="ml-1.5 text-xs font-normal text-muted">({cards.length})</span>
                            </h3>
                            <div className="flex items-center gap-1">
                                <button onClick={() => setEditingTitle(true)} aria-label={t("kanban.renameColumn")} className="ds-button ds-button--ghost ds-button--icon">
                                    <PencilIcon className="w-3.5 h-3.5" />
                                </button>
                                <button onClick={() => setPendingDelete({ column: true, title: column.title })} aria-label={t("kanban.deleteColumn")} className="ds-button ds-button--ghost ds-button--icon text-danger">
                                    <TrashIcon className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </>
                    )}
                </div>

                {/* Droppable card list */}
                <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                        <div
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            className={`flex-1 overflow-y-auto px-2 pb-2 flex flex-col gap-2 min-h-[4rem] transition-colors rounded-lg ${
                                snapshot.isDraggingOver
                                    ? 'bg-brand-soft'
                                    : ''
                            }`}
                        >
                            {cards.map((card, index) => (
                                <Draggable key={card.id} draggableId={card.id} index={index} isDragDisabled={moving}>
                                    {(dragProvided, dragSnapshot) => (
                                        <div
                                            ref={dragProvided.innerRef}
                                            {...dragProvided.draggableProps}
                                            style={dragProvided.draggableProps.style}
                                            className={`${dragSnapshot.isDragging ? 'rotate-1 shadow-xl' : ''} transition-transform`}
                                        >
                                            <Card
                                                card={card}
                                                dragHandleProps={dragProvided.dragHandleProps}
                                                moveOptions={[
                                                    ...(index > 0 ? [{ value: 'up', label: t('kanban.moveUp') }] : []),
                                                    ...(index < cards.length - 1 ? [{ value: 'down', label: t('kanban.moveDown') }] : []),
                                                    ...columns.filter(col => col.id !== column.id).map(col => ({ value: 'column:' + col.id, label: col.title })),
                                                ]}
                                                moving={moving}
                                                onMove={option => onMove(card.id, option)}
                                                onDelete={() => setPendingDelete(card)}
                                                onClick={() => setSelectedCard(card)}
                                            />
                                        </div>
                                    )}
                                </Draggable>
                            ))}
                            {provided.placeholder}
                        </div>
                    )}
                </Droppable>

                {error && <div className="p-2"><Notice tone="danger">{t('kanban.actionError')}</Notice></div>}
                {/* Add card */}
                <form onSubmit={addCard} className="px-2 pb-2 flex gap-1">
                    <input
                        value={newCardTitle}
                        onChange={e => setNewCardTitle(e.target.value)}
                        aria-label={t("kanban.newCard")} placeholder={t("kanban.newCard")}
                        className="ds-control min-w-0 flex-1 text-sm"
                    />
                    <button
                        type="submit"
                        disabled={addingCard || !newCardTitle.trim()}
                        aria-label={t("kanban.addCard")} className="ds-button ds-button--primary ds-button--icon"
                    >
                        <PlusIcon className="w-3.5 h-3.5" />
                    </button>
                </form>
            </div>

            <ConfirmDialog open={!!pendingDelete} title={t(pendingDelete?.column ? 'kanban.deleteColumn' : 'kanban.deleteCard')} description={t(pendingDelete?.column ? 'kanban.confirmColumn' : 'kanban.confirmCard', { name: pendingDelete?.title || '' })} confirmLabel={t('kanban.delete')} cancelLabel={t('kanban.cancel')} busy={deleting} onClose={() => setPendingDelete(null)} onConfirm={confirmDelete} />
            {selectedCard && (
                <CardModal
                    card={selectedCard}
                    onClose={() => setSelectedCard(null)}
                    onUpdate={updated => { onCardUpdated(updated); setSelectedCard(updated) }}
                    onDelete={() => setPendingDelete(selectedCard)}
                />
            )}
        </>
    )
}

Column.propTypes = {
    column: PropTypes.shape({
        id: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired,
        position: PropTypes.number,
        color: PropTypes.string,
    }).isRequired,
    userId: PropTypes.string.isRequired,
    cards: PropTypes.array.isRequired,
    columns: PropTypes.array.isRequired,
    moving: PropTypes.bool.isRequired,
    onMove: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
    onUpdateTitle: PropTypes.func.isRequired,
    onCardAdded: PropTypes.func.isRequired,
    onCardDeleted: PropTypes.func.isRequired,
    onCardUpdated: PropTypes.func.isRequired,
}
