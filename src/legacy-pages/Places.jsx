import { useState, useEffect } from 'react'
import { useNavigate } from '@/navigation'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from 'react-i18next'
import { PlusIcon } from '@heroicons/react/24/outline'
import PropTypes from 'prop-types'
import Header from '../components/Header'
import Footer from '../components/Footer'
import PlaceCard from '../components/Places/PlaceCard'
import PlaceFormModal from '../components/Places/PlaceFormModal'
import PlaceDetailModal from '../components/Places/PlaceDetailModal'
import { PlacesService } from '../services/PlacesService'
import WorkspaceHeading from '../components/ui/WorkspaceHeading'
import { Button, ConfirmDialog, LoadingState, Skeleton, Notice } from '../components/ui'

export default function Places({ isDark, toggleTheme }) {
    const { user, loading } = useAuth()
    const navigate = useNavigate()
    const { t } = useTranslation()

    const [places, setPlaces] = useState([])
    const [itemCounts, setItemCounts] = useState({}) // { placeId: count }
    const [loadingPlaces, setLoadingPlaces] = useState(true)
    const [loadError, setLoadError] = useState(false)
    const [actionError, setActionError] = useState(false)
    const [deletingPlace, setDeletingPlace] = useState(null)
    const [deleting, setDeleting] = useState(false)

    const [isFormOpen, setIsFormOpen] = useState(false)
    const [editingPlace, setEditingPlace] = useState(null)

    const [selectedPlace, setSelectedPlace] = useState(null)
    const [isDetailOpen, setIsDetailOpen] = useState(false)

    // Auth guard
    useEffect(() => {
        if (!loading && !user) navigate('/')
    }, [user, loading, navigate])

    // Load places when user is ready
    useEffect(() => {
        if (user) loadPlaces()
    }, [user])

    async function loadPlaces() {
        setLoadingPlaces(true)
        setLoadError(false)
        try {
            const data = await PlacesService.getPlacesWithItemCounts()
            setPlaces(data)
            const countsMap = Object.fromEntries(data.map(place => [place.id, place.item_count]))
            setItemCounts(countsMap)
        } catch (err) {
            console.error(err)
            setLoadError(true)
        } finally {
            setLoadingPlaces(false)
        }
    }

    function openAddPlace() {
        setEditingPlace(null)
        setIsFormOpen(true)
    }

    function openEditPlace(place) {
        setEditingPlace(place)
        setIsFormOpen(true)
    }

    function openDetail(place) {
        setSelectedPlace(place)
        setIsDetailOpen(true)
    }

    async function closeDetail() {
        const placeId = selectedPlace?.id
        setIsDetailOpen(false)
        setSelectedPlace(null)
        if (!placeId) return
        try {
            const items = await PlacesService.getPlaceItems(placeId)
            setItemCounts(prev => ({ ...prev, [placeId]: items.length }))
        } catch (err) {
            console.error(err)
        }
    }

    async function handleSavePlace(payload) {
        if (editingPlace) {
            const updated = await PlacesService.updatePlace(editingPlace.id, payload)
            setPlaces(prev => prev.map(p => (p.id === editingPlace.id ? updated : p)))
        } else {
            const created = await PlacesService.createPlace({ ...payload, user_id: user.id })
            setPlaces(prev => [created, ...prev])
            setItemCounts(prev => ({ ...prev, [created.id]: 0 }))
        }
        setIsFormOpen(false)
        setEditingPlace(null)
    }

    async function handleDeletePlace(placeId) {
        setDeleting(true)
        setActionError(false)
        try {
            await PlacesService.deletePlace(placeId)
            setPlaces(prev => prev.filter(p => p.id !== placeId))
            setItemCounts(prev => {
                const next = { ...prev }
                delete next[placeId]
                return next
            })
            setDeletingPlace(null)
        } catch (err) {
            console.error(err)
            setActionError(true)
            setDeletingPlace(null)
        } finally {
            setDeleting(false)
        }
    }
    return (
        <div className="min-h-screen flex flex-col bg-canvas">
            <Header isDark={isDark} toggleTheme={toggleTheme} />

            <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 lg:px-12">
                <WorkspaceHeading title={t('places.title')} subtitle={t('places.subtitle')} actions={<Button disabled={!user} onClick={openAddPlace}><PlusIcon className="h-5 w-5" aria-hidden="true" />{t('places.addPlace')}</Button>} />
                {actionError && <div className="mb-5"><Notice tone="danger">{t('places.actionError')}</Notice></div>}
                {loadingPlaces || loading || !user ? <LoadingState label={t('places.loading')}><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-40 w-full" />)}</div></LoadingState>
                : loadError ? <div className="ds-card flex flex-col items-start gap-4 p-6"><Notice tone="danger">{t('places.loadError')}</Notice><Button onClick={loadPlaces}>{t('blog.reload')}</Button></div>
                : places.length === 0 ? <div className="ds-card flex flex-col items-start gap-3 p-8"><p className="text-muted">{t('places.empty')}</p><Button variant="secondary" onClick={openAddPlace}><PlusIcon className="h-5 w-5" aria-hidden="true" />{t('places.addPlace')}</Button></div>
                : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {places.map(place => <PlaceCard key={place.id} place={place} itemCount={itemCounts[place.id] ?? 0} onClick={() => openDetail(place)} onEdit={() => openEditPlace(place)} onDelete={() => setDeletingPlace(place)} />)}
                </div>}
            </main>

            <Footer />

            <ConfirmDialog open={!!deletingPlace} title={t('places.deletePlaceTitle')} description={t('places.deletePlaceConfirm', { name: deletingPlace?.name || '' })} confirmLabel={t('places.delete')} cancelLabel={t('places.cancel')} busy={deleting} onClose={() => setDeletingPlace(null)} onConfirm={() => deletingPlace && handleDeletePlace(deletingPlace.id)} />

            {/* Modals */}
            {isFormOpen && (
                <PlaceFormModal
                    place={editingPlace}
                    onSave={handleSavePlace}
                    onClose={() => { setIsFormOpen(false); setEditingPlace(null) }}
                />
            )}

            {isDetailOpen && selectedPlace && (
                <PlaceDetailModal
                    place={selectedPlace}
                    onClose={closeDetail}
                />
            )}
        </div>
    )
}

Places.propTypes = {
    isDark: PropTypes.bool.isRequired,
    toggleTheme: PropTypes.func.isRequired,
}
