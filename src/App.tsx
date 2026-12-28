import { lazy, Suspense, useEffect, useState } from 'react'
import { AppHeader } from './components/AppHeader'
import type { PhPlace } from './data/phPlaces'
import { LoginForm, useAuth } from './features/auth'
import {
  LocationGate,
  LocationPanel,
  nearestPlace,
  useGeolocation,
  type Coordinates,
} from './features/location'
import {
  BadgeUnlock,
  fetchRewards,
  newBadges,
  RewardsPanel,
} from './features/gamification'
import type { RewardsView, UserBadge } from './features/gamification/types'
import { PostCard, usePins, type NewPin } from './features/pins'
import { usePinSocial } from './features/social/usePinSocial'
import './App.css'

const PhBasemap = lazy(() => import('./features/map'))

function App() {
  const location = useGeolocation()
  const auth = useAuth()
  const { pins, error: pinsError, addPin, pendingPin, clearPendingUpload } =
    usePins(location.coords)
  const [selectedPlace, setSelectedPlace] = useState<PhPlace | null>(null)
  const [addingPin, setAddingPin] = useState(false)
  const [draftPin, setDraftPin] = useState<Coordinates | null>(null)
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null)
  /** Existing pin to peek at on the map while add-pin mode stays active. */
  const [referencePinId, setReferencePinId] = useState<string | null>(null)
  const [showLogin, setShowLogin] = useState(false)
  const [panelExpanded, setPanelExpanded] = useState(
    () => typeof window === 'undefined' || window.innerWidth > 860,
  )
  const [saveFlash, setSaveFlash] = useState<string | null>(null)
  const [showRewards, setShowRewards] = useState(false)
  const [rewards, setRewards] = useState<RewardsView | null>(null)
  const [rewardsError, setRewardsError] = useState<string | null>(null)
  const [rewardsLoading, setRewardsLoading] = useState(false)
  const [unlockedBadges, setUnlockedBadges] = useState<UserBadge[]>([])

  const selectedPin = pins.find((pin) => pin.id === selectedPinId) ?? null
  const referencePin = pins.find((pin) => pin.id === referencePinId) ?? null
  const social = usePinSocial(
    selectedPinId,
    Boolean(selectedPin && !selectedPin.commentsClosed),
  )

  useEffect(() => {
    if (!saveFlash) return
    const timer = window.setTimeout(() => setSaveFlash(null), 3500)
    return () => window.clearTimeout(timer)
  }, [saveFlash])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (unlockedBadges.length > 0) {
        setUnlockedBadges([])
        return
      }
      if (showRewards) {
        setShowRewards(false)
        return
      }
      if (showLogin) {
        setShowLogin(false)
        return
      }
      if (addingPin) {
        clearPendingUpload()
        setAddingPin(false)
        setDraftPin(null)
        setReferencePinId(null)
        return
      }
      if (selectedPinId) setSelectedPinId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [addingPin, clearPendingUpload, selectedPinId, showLogin, showRewards, unlockedBadges.length])

  function focusPin(id: string) {
    if (addingPin) {
      setReferencePinId((current) => (current === id ? null : id))
      return
    }
    setSelectedPinId(id)
    setSelectedPlace(null)
    if (window.innerWidth <= 860) setPanelExpanded(false)
  }

  function startAddingPin() {
    requireAuth(() => {
      setAddingPin(true)
      setSelectedPinId(null)
      setReferencePinId(null)
    })
  }

  function cancelAddingPin() {
    clearPendingUpload()
    setAddingPin(false)
    setDraftPin(null)
    setReferencePinId(null)
  }

  if (!location.coords) {
    return (
      <LocationGate
        status={location.status}
        onRequestLocation={location.requestLocation}
      />
    )
  }

  const nearest = nearestPlace(location.coords)

  function requireAuth(action: () => void) {
    if (!auth.user) {
      setShowLogin(true)
      return
    }
    action()
  }

  async function savePin(input: NewPin, image: File | null) {
    const prior = auth.user
    const { pin, points, pointsEarned } = await addPin(input, image)
    if (points != null) auth.applyPoints(points)
    const next = await auth.syncUser()
    if (prior && next) {
      const unlocked = newBadges(prior.badges, next.badges)
      const earned = (pointsEarned ?? 0) + (image ? 5 : 0)
      if (unlocked.length > 0) {
        setUnlockedBadges(unlocked)
      } else if (earned) {
        setSaveFlash(`Pin saved · +${earned} pts`)
      }
    } else if (pointsEarned) {
      setSaveFlash(`Pin saved · +${pointsEarned + (image ? 5 : 0)} pts`)
    }
    setAddingPin(false)
    setDraftPin(null)
    setSelectedPinId(pin.id)
    setSelectedPlace(null)
  }

  async function confirmSelectedPin() {
    const prior = auth.user
    const result = await social.confirmThisPin()
    if (result?.points != null) auth.applyPoints(result.points)
    const next = await auth.syncUser()
    if (prior && next) {
      const unlocked = newBadges(prior.badges, next.badges)
      if (unlocked.length > 0) setUnlockedBadges(unlocked)
    }
  }

  async function openRewards() {
    setShowRewards(true)
    setRewardsLoading(true)
    setRewardsError(null)
    try {
      setRewards(await fetchRewards())
      await auth.syncUser()
    } catch (error) {
      setRewardsError(error instanceof Error ? error.message : 'Could not load rewards.')
    } finally {
      setRewardsLoading(false)
    }
  }

  return (
    <div className="app-shell">
      {saveFlash ? (
        <p className="app-flash" role="status">
          {saveFlash}
        </p>
      ) : null}
      <AppHeader
        user={auth.user}
        onOpenLogin={() => setShowLogin(true)}
        onLogout={() => void auth.logout()}
        onOpenRewards={() => void openRewards()}
      />

      {showRewards && auth.user ? (
        <RewardsPanel
          username={auth.user.username}
          rewards={rewards}
          error={rewardsError}
          loading={rewardsLoading}
          onClose={() => setShowRewards(false)}
        />
      ) : null}

      {unlockedBadges.length > 0 ? (
        <BadgeUnlock badges={unlockedBadges} onClose={() => setUnlockedBadges([])} />
      ) : null}

      {showLogin && !auth.user ? (
        <div
          className="login-scrim"
          role="presentation"
          onClick={() => setShowLogin(false)}
        >
          <div
            className="login-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="icon-button login-dialog-close"
              aria-label="Close"
              onClick={() => setShowLogin(false)}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path
                  d="M6.4 5.3 12 10.9l5.6-5.6 1.1 1.1-5.6 5.6 5.6 5.6-1.1 1.1L12 13.1l-5.6 5.6-1.1-1.1 5.6-5.6-5.6-5.6z"
                  fill="currentColor"
                />
              </svg>
            </button>
            <LoginForm
              onLogin={async (username, password) => {
                await auth.login(username, password)
                setShowLogin(false)
              }}
              onRegister={async (username, password) => {
                await auth.register(username, password)
                setShowLogin(false)
              }}
            />
          </div>
        </div>
      ) : null}

      <div className="workspace">
        <aside
          className={panelExpanded ? 'side-panel is-expanded' : 'side-panel'}
          aria-label="Your location"
        >
          <LocationPanel
            nearest={nearest}
            origin={location.coords}
            pins={pins}
            pinsError={pinsError}
            adding={addingPin}
            addingPin={addingPin}
            selectedPlaceId={selectedPlace?.id ?? null}
            selectedPinId={selectedPinId}
            highlightPinId={addingPin ? referencePinId : selectedPinId}
            expanded={panelExpanded}
            onToggleExpanded={() => {
              setPanelExpanded((open) => !open)
            }}
            onStartAdd={startAddingPin}
            onCancelAdd={cancelAddingPin}
            onSelectPlace={(place) => {
              setSelectedPlace(place)
              if (place) setSelectedPinId(null)
            }}
            onSelectPin={focusPin}
            onClearPin={() => setSelectedPinId(null)}
            viewerUsername={auth.user?.username ?? null}
          />
        </aside>

        <section className="map-panel" aria-label="Philippines basemap">
          <Suspense fallback={<div className="map-fallback">Loading Philippines map…</div>}>
            <PhBasemap
              userLocation={location.coords}
              userAccuracyMeters={location.accuracyMeters}
              selectedPlace={
                selectedPlace
                  ? { lat: selectedPlace.lat, lng: selectedPlace.lng }
                  : null
              }
              pins={pins}
              pendingPin={pendingPin}
              draftPin={draftPin}
              addingPin={addingPin}
              selectedPinId={selectedPinId}
              referencePinId={referencePinId}
              referencePin={referencePin}
              layoutKey={panelExpanded ? 'expanded' : 'collapsed'}
              onMapClick={(coords) => {
                setDraftPin(coords)
              }}
              onPinSelect={focusPin}
              onStartAdd={startAddingPin}
              onCancelAdd={cancelAddingPin}
              onSavePin={savePin}
            />
          </Suspense>
          {!addingPin && selectedPin ? (
            <div className="post-card-anchor">
              <PostCard
                pin={selectedPin}
                origin={location.coords}
                user={auth.user}
                comments={social.comments}
                reactions={social.reactions}
                commentReactions={social.commentReactions}
                commentsError={social.error}
                nextOffset={social.nextOffset}
                onClose={() => setSelectedPinId(null)}
                onLoadMore={social.loadMore}
                onAddComment={social.addComment}
                onReactPin={social.reactToPin}
                onReactComment={social.reactToComment}
                onReportPin={social.reportThisPin}
                onReportComment={social.reportThisComment}
                confirmations={social.confirmations}
                confirmBusy={social.confirmBusy}
                confirmToast={social.confirmToast}
                onConfirmPin={confirmSelectedPin}
                onLogin={() => setShowLogin(true)}
              />
            </div>
          ) : null}
        </section>
      </div>
    </div>
  )
}

export default App