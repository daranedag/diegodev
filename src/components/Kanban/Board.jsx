import { useState, useEffect } from 'react'
import { DragDropContext } from '@hello-pangea/dnd'
import { useRef } from 'react'
import { useAuth } from '../../context/AuthContext'
import { neon } from '@/data-client'
import Column from './Column'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import PropTypes from 'prop-types'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog, Notice } from '../ui'

export default function Board({ boardId, onDeleteBoard }) {
    const { user } = useAuth()
    const { t } = useTranslation()
    const [confirmBoard, setConfirmBoard] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [deleteError, setDeleteError] = useState(false)
    const [columns, setColumns] = useState([])
    // cards grouped by column id: { [colId]: Card[] }
    const [cards, setCards] = useState({})
    const reorderInFlight = useRef(false)
    const [moving, setMoving] = useState(false)
    const [moveMessage, setMoveMessage] = useState('')
    const [newColTitle, setNewColTitle] = useState('')
    const [addingCol, setAddingCol] = useState(false)

    useEffect(() => {
        loadAll()
    }, [boardId])

    async function loadAll() {
        const { data: cols } = await neon
            .from('kanban_columns')
            .select('id, title, position, color')
            .eq('board_id', boardId)
            .order('position', { ascending: true })

        const loadedCols = cols || []
        setColumns(loadedCols)

        if (loadedCols.length === 0) {
            setCards({})
            return
        }

        const colIds = loadedCols.map(c => c.id)
        const { data: allCards } = await neon
            .from('kanban_cards')
            .select('id, title, description, position, due_date, priority, column_id')
            .in('column_id', colIds)
            .order('position', { ascending: true })

        const grouped = {}
        loadedCols.forEach(col => { grouped[col.id] = [] })
        ;(allCards || []).forEach(card => {
            if (grouped[card.column_id]) grouped[card.column_id].push(card)
        })
        setCards(grouped)
    }

    async function handleDragEnd(result) {
        if (reorderInFlight.current) return
        const { source, destination } = result
        if (!destination) return
        if (source.droppableId === destination.droppableId && source.index === destination.index) return

        const srcId = source.droppableId
        const dstId = destination.droppableId
        const srcCards = Array.from(cards[srcId] || [])
        const [moved] = srcCards.splice(source.index, 1)
        if (!moved) return

        reorderInFlight.current = true
        setMoving(true)
        setMoveMessage('')
        try {
            let updates
            if (srcId === dstId) {
                srcCards.splice(destination.index, 0, moved)
                setCards(prev => ({ ...prev, [srcId]: srcCards }))
                updates = srcCards.map((card, position) => ({
                    id: card.id,
                    column_id: srcId,
                    position,
                }))
            } else {
                const dstCards = Array.from(cards[dstId] || [])
                dstCards.splice(destination.index, 0, { ...moved, column_id: dstId })
                setCards(prev => ({ ...prev, [srcId]: srcCards, [dstId]: dstCards }))
                updates = [
                    ...srcCards.map((card, position) => ({ id: card.id, column_id: srcId, position })),
                    ...dstCards.map((card, position) => ({ id: card.id, column_id: dstId, position })),
                ]
            }

            const { error } = await neon.rpc('kanban_reorder_cards', {
                p_updates: updates,
            })
            if (error) throw error
            setMoveMessage(t('kanban.movedCard', { name: moved.title, column: columns.find(col => col.id === dstId)?.title, position: destination.index + 1 }))
        } catch (error) {
            console.error('Failed to reorder cards:', error)
            await loadAll()
            setMoveMessage(t('kanban.actionError'))
        } finally {
            reorderInFlight.current = false
            setMoving(false)
        }
    }

    async function moveCard(cardId, sourceId, option) {
        const sourceIndex = (cards[sourceId] || []).findIndex(card => card.id === cardId)
        if (sourceIndex < 0 || reorderInFlight.current) return
        const destinationId = option.startsWith('column:') ? option.slice(7) : sourceId
        if (!columns.some(col => col.id === destinationId)) return
        const destinationIndex = option === 'up' ? sourceIndex - 1 : option === 'down' ? sourceIndex + 1 : (cards[destinationId] || []).length
        if (destinationIndex < 0 || (destinationId === sourceId && destinationIndex >= cards[sourceId].length)) return
        await handleDragEnd({ source: { droppableId: sourceId, index: sourceIndex }, destination: { droppableId: destinationId, index: destinationIndex } })
        requestAnimationFrame(() => document.getElementById('kanban-card-' + cardId)?.focus())
    }

    // Card callbacks (lifted from Column)
    function onCardAdded(colId, card) {
        setCards(prev => ({ ...prev, [colId]: [...(prev[colId] || []), card] }))
    }

    function onCardDeleted(colId, cardId) {
        setCards(prev => ({ ...prev, [colId]: (prev[colId] || []).filter(c => c.id !== cardId) }))
    }

    function onCardUpdated(colId, updated) {
        setCards(prev => ({
            ...prev,
            [colId]: (prev[colId] || []).map(c => c.id === updated.id ? updated : c),
        }))
    }

    // Column CRUD
    async function addColumn(e) {
        e.preventDefault()
        if (!newColTitle.trim()) return
        setAddingCol(true)
        const { data } = await neon
            .from('kanban_columns')
            .insert([{ board_id: boardId, user_id: user.id, title: newColTitle.trim(), position: columns.length }])
            .select()
        if (data) {
            setColumns(prev => [...prev, data[0]])
            setCards(prev => ({ ...prev, [data[0].id]: [] }))
        }
        setNewColTitle('')
        setAddingCol(false)
    }

    async function deleteColumn(colId) {
        const { error } = await neon.from('kanban_columns').delete().eq('id', colId)
        if (error) throw error
        setColumns(prev => prev.filter(c => c.id !== colId))
        setCards(prev => { const n = { ...prev }; delete n[colId]; return n })
    }

    async function updateColumnTitle(colId, title) {
        await neon.from('kanban_columns').update({ title }).eq('id', colId)
        setColumns(prev => prev.map(c => c.id === colId ? { ...c, title } : c))
    }

    return (
        <DragDropContext onDragEnd={handleDragEnd}>
            <div className="min-w-0 flex-1 overflow-hidden">
                <p role="status" className="sr-only">{moveMessage}</p>
                {deleteError && <Notice tone="danger">{t('kanban.actionError')}</Notice>}
                <div className="flex items-start gap-4 overflow-x-auto overscroll-x-contain py-4 pb-8">
                    {columns.map(col => (
                        <Column
                            key={col.id}
                            column={col}
                            userId={user.id}
                            cards={cards[col.id] || []}
                            columns={columns}
                            moving={moving}
                            onMove={(cardId, option) => moveCard(cardId, col.id, option)}
                            onDelete={() => deleteColumn(col.id)}
                            onUpdateTitle={title => updateColumnTitle(col.id, title)}
                            onCardAdded={card => onCardAdded(col.id, card)}
                            onCardDeleted={cardId => onCardDeleted(col.id, cardId)}
                            onCardUpdated={updated => onCardUpdated(col.id, updated)}
                        />
                    ))}

                    {/* Add column panel */}
                    <form
                        onSubmit={addColumn}
                        className="flex-shrink-0 w-[min(83vw,320px)] bg-panel rounded-ds-lg p-4 border border-line flex flex-col gap-2"
                    >
                        <p className="text-sm font-medium text-muted">{t("kanban.addColumn")}</p>
                        <input
                            value={newColTitle}
                            onChange={e => setNewColTitle(e.target.value)}
                            aria-label={t("kanban.newColumn")} placeholder={t("kanban.newColumn")}
                            className="ds-control text-sm"
                        />
                        <button
                            type="submit"
                            disabled={addingCol || !newColTitle.trim()}
                            className="ds-button ds-button--primary"
                        >
                            <PlusIcon className="w-4 h-4" />
                            {t("kanban.addColumn")}
                        </button>
                        <button
                            type="button"
                            onClick={() => setConfirmBoard(true)}
                            className="ds-button ds-button--ghost text-danger"
                        >
                            <TrashIcon className="w-3.5 h-3.5" />
                            {t("kanban.deleteBoard")}
                        </button>
                    </form>
                </div>
            </div>
            <ConfirmDialog open={confirmBoard} title={t('kanban.deleteBoard')} description={t('kanban.confirmBoard')} confirmLabel={t('kanban.delete')} cancelLabel={t('kanban.cancel')} busy={deleting} onClose={() => setConfirmBoard(false)} onConfirm={async () => { setDeleting(true); setDeleteError(false); try { await onDeleteBoard(); } catch { setDeleteError(true); } finally { setConfirmBoard(false); setDeleting(false); } }} />
        </DragDropContext>
    )
}

Board.propTypes = {
    boardId: PropTypes.string.isRequired,
    onDeleteBoard: PropTypes.func.isRequired,
}
