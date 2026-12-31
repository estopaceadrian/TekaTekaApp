import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AppHeader, type AppSection } from './components/AppHeader'
import type { PhPlace } from './data/phPlaces'
import { Landing, LoginForm, useAuth, type LoginReason } from './features/auth'
import {
  distanceKm,
  LocationGate,
  useGeolocation,
  type Coordinates,
} from './features/location'
import {
  BadgeUnlock,
  fetchRewards,
  newBadges,
} from './features/gamification'
import type { RewardsView, UserBadge } from './features/gamification'
import { PostCard, updatePinDetails, uploadPinImage, usePins, type NewPin } from './features/pins'
import { usePinSocial } from './features/social'
import { NEARBY_CONFIRM_KM } from '../shared/config.ts'
import { captureClientError, identifyUser, track } from './features/analytics'
import './App.css'

const PhBasemap = lazy(() => import('./features/map'))
const LocationPanel = lazy(() =>
  import('./features/location/panel').then((module) => ({ default: module.LocationPanel })),
)
const WeekPage = lazy(() =>
  import('./features/gamification/pages').then((module) => ({ default: module.WeekPage })),
)
const RewardsPanel = lazy(() =>
  import('./features/gamification/pages').then((module) => ({ default: module.RewardsPanel })),
)

function App() {
  const location = useGeolocation()
  const auth = useAuth()
  const [section, setSection] = useState<AppSection>('map')
  const {
    pins,
    changelog,
    error: pinsError,
    addPin,
    pendingPin,
    clearPendingUpload,
    rememberPin,
    dropPin,
    reloadPins,
  } = usePins(location.coords, section === 'map')
  const [selectedPlace, setSelectedPlace] = useState<PhPlace | null>(null)
  const [addingPin, setAddingPin] = useState(false)
  const [draftPin, setDraftPin] = useState<Coordinates | null>(null)
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null)
  /** Existing pin to peek at on the map while add-pin mode stays active. */
  const [referencePinId, setReferencePinId] = useState<string | null>(null)
  const [showLogin, setShowLogin] = useState(false)
  const [loginReason, setLoginReason] = useState<LoginReason>(null)
  const [panelExpanded, setPanelExpanded] = useState(
    () => typeof window === 'undefined' || window.innerWidth > 860,
  )
  const [saveFlash, setSaveFlash] = useState<string | null>(null)
  const [rewards, setRewards] = useState<RewardsView | null>(null)
  const [rewardsError, setRewardsError] = useState<string | null>(null)
  const [rewardsLoading, setRewardsLoading] = useState(false)
  const [unlockedBadges, setUnlockedBadges] = useState<UserBadge[]>([])
  const [nearbyDismissed, setNearbyDismissed] = useState(false)
  const [showConfirmQuestion, setShowConfirmQuestion] = useState(false)
  const trackedArea = useRef(false)

  const selectedPin = pins.find((pin) => pin.id === selectedPinId) ?? null
  const referencePin = pins.find((pin) => pin.id === referencePinId) ?? null
  const social = usePinSocial(
    selectedPinId,
    Boolean(selectedPin && !selectedPin.commentsClosed),
    location.coords,
  )

  useEffect(() => {
    if (!saveFlash) return
    const timer = window.setTimeout(() => setSaveFlash(null), 3500)
    return () => window.clearTimeout(timer)
  }, [saveFlash])

  useEffect(() => {
    function onError(event: ErrorEvent) {
      captureClientError(event.message || 'The map hit an error.')
    }
    function onRejection(event: PromiseRejectionEvent) {
      const message =
        event.reason instanceof Error ? event.reason.message : 'The map hit an error.'
      captureClientError(message)
    }
    window.addEventListener('error', onError)
    window.addEventListener('unhandledrejection', onRejection)
    return () => {
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onRejection)
    }
  }, [])

  useEffect(() => {
    if (!auth.user) return
    if (!location.coords) {
      track('location_prompt_shown', { status: location.status })
      if (location.status === 'denied' || location.status === 'unavailable') {
        track('location_denied', { reason: location.status })
      }
      return
    }
    if (trackedArea.current) return
    trackedArea.current = true
    track('location_granted')
    track('map_opened')
  }, [auth.user, location.coords, location.status])

  useEffect(() => {
    if (!selectedPinId) return
    const pin = pins.find((item) => item.id === selectedPinId)
    track('pin_opened', { own_pin: Boolean(pin && pin.authorId === auth.user?.id) })
    // Track the open, not later pin-list refreshes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPinId])

  useEffect(() => {
    if (showLogin && !auth.user) track('login_opened')
  }, [showLogin, auth.user])

  const userId = auth.user?.id ?? null
  const userPoints = auth.user?.points ?? null

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    void fetchRewards()
      .then((view) => {
        if (!cancelled) setRewards(view)
      })
      .catch(() => {
        if (!cancelled) setRewards(null)
      })
    return () => {
      cancelled = true
    }
  }, [userId, userPoints])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (unlockedBadges.length > 0) {
        setUnlockedBadges([])
        return
      }
      if (section !== 'map') {
        setSection('map')
        return
      }
      if (showLogin) {
        setShowLogin(false)
        setLoginReason(null)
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
  }, [addingPin, clearPendingUpload, section, selectedPinId, showLogin, unlockedBadges.length])

  function focusPin(id: string) {
    if (addingPin) {
      setReferencePinId((current) => (current === id ? null : id))
      return
    }
    setSelectedPinId(id)
    setSelectedPlace(null)
    if (window.innerWidth <= 860) setPanelExpanded(false)
  }

  function openLogin(reason: LoginReason = null) {
    setLoginReason(reason)
    setShowLogin(true)
  }

  function closeLogin() {
    setShowLogin(false)
    setLoginReason(null)
  }

  function beginAddPin() {
    setAddingPin(true)
    setSelectedPinId(null)
    setReferencePinId(null)
  }

  function startAddingPin() {
    if (!auth.user) {
      openLogin('add')
      return
    }
    beginAddPin()
  }

  function finishLogin() {
    identifyUser()
    const resumeAdd = loginReason === 'add'
    setShowLogin(false)
    setLoginReason(null)
    if (resumeAdd) beginAddPin()
  }

  function cancelAddingPin() {
    clearPendingUpload()
    setAddingPin(false)
    setDraftPin(null)
    setReferencePinId(null)
  }

  if (auth.loading) {
    return (
      <div className="app-shell landing-shell">
        <main className="landing">
          <h1>TekaTeka</h1>
          <p className="landing-lede">Checking your account…</p>
        </main>
      </div>
    )
  }

  if (!auth.user) {
    return (
      <Landing
        onLogin={async (username, password) => {
          await auth.login(username, password)
          identifyUser()
        }}
        onRegister={async (username, password) => {
          await auth.register(username, password)
          track('signed_up')
        }}
      />
    )
  }

  if (!location.coords) {
    return (
      <LocationGate
        status={location.status}
        user={auth.user}
        onRequestLocation={location.requestLocation}
        onLogout={() => void auth.logout()}
      />
    )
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
      } else {
        setSaveFlash(earned ? `Pin is live · +${earned} EXP` : 'Pin is live')
      }
    } else if (pointsEarned) {
      setSaveFlash(`Pin is live · +${pointsEarned + (image ? 5 : 0)} EXP`)
    } else {
      setSaveFlash('Pin is live')
    }
    setAddingPin(false)
    setDraftPin(null)
    setSelectedPinId(pin.id)
    setSelectedPlace(null)
    track('pin_saved', { has_photo: Boolean(image) })
  }

  async function voteSelectedPin(value: 1 | -1) {
    if (!selectedPin) return
    const result = await social.voteThisPin(value)
    if (!result) return
    if (result.removed) {
      dropPin(selectedPin.id)
      setSelectedPinId(null)
      setSaveFlash('Removed due to votes')
      await reloadPins()
      return
    }
    rememberPin({ ...selectedPin, score: result.score })
    track('pin_voted', { value })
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
    if (result) {
      await reloadPins()
      track('pin_confirmed', {
        nearby:
          location.coords != null &&
          selectedPin != null &&
          distanceKm(location.coords, selectedPin) <= NEARBY_CONFIRM_KM,
      })
      try {
        if (localStorage.getItem('tekateka:confirm-question') !== '1') {
          setShowConfirmQuestion(true)
          track('confirm_question_shown')
        }
      } catch {
        setShowConfirmQuestion(true)
        track('confirm_question_shown')
      }
    }
  }

  function answerConfirmQuestion(answer: 'yes' | 'no' | 'skip') {
    track('confirm_question_answered', { answer })
    setShowConfirmQuestion(false)
    try {
      localStorage.setItem('tekateka:confirm-question', '1')
    } catch {
      // Ignore private-mode write failures.
    }
  }

  async function updateSelectedDetails(details: string) {
    if (!selectedPin) return
    if (!location.coords) throw new Error('Share your location to update this pin.')
    const updated = await updatePinDetails(selectedPin.id, details, location.coords)
    rememberPin({ ...selectedPin, ...updated })
    await reloadPins()
    setSaveFlash('Details updated')
    track('pin_updated')
  }

  async function addPhotoToSelected(image: File) {
    if (!selectedPin) return
    const prior = auth.user
    const uploaded = await uploadPinImage(selectedPin.id, image)
    rememberPin(uploaded)
    if (uploaded.points != null) auth.applyPoints(uploaded.points)
    const next = await auth.syncUser()
    if (prior && next) {
      const unlocked = newBadges(prior.badges, next.badges)
      if (unlocked.length > 0) setUnlockedBadges(unlocked)
      else setSaveFlash('Photo added · +5 EXP')
    } else {
      setSaveFlash('Photo added · +5 EXP')
    }
  }

  async function openRewards() {
    setSection('rewards')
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

  function changeSection(next: AppSection) {
    if (next === 'rewards') {
      void openRewards()
      return
    }
    setSection(next)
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
        rewards={rewards}
        section={section}
        onOpenLogin={() => openLogin()}
        onLogout={() => {
          setSection('map')
          void auth.logout()
        }}
        onOpenRewards={() => void openRewards()}
        onSectionChange={changeSection}
      />

      {unlockedBadges.length > 0 ? (
        <BadgeUnlock badges={unlockedBadges} onClose={() => setUnlockedBadges([])} />
      ) : null}

      {showLogin && !auth.user ? (
        <div
          className="login-scrim"
          role="presentation"
          onClick={closeLogin}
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
              onClick={closeLogin}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path
                  d="M6.4 5.3 12 10.9l5.6-5.6 1.1 1.1-5.6 5.6 5.6 5.6-1.1 1.1L12 13.1l-5.6 5.6-1.1-1.1 5.6-5.6-5.6-5.6z"
                  fill="currentColor"
                />
              </svg>
            </button>
            <LoginForm
              reason={loginReason}
              onLogin={async (username, password) => {
                await auth.login(username, password)
                finishLogin()
              }}
              onRegister={async (username, password) => {
                await auth.register(username, password)
                track('signed_up')
                finishLogin()
              }}
            />
          </div>
        </div>
      ) : null}

      {section === 'week' && auth.user ? (
        <Suspense fallback={<main className="section-page"><p>Loading this week…</p></main>}>
          <WeekPage username={auth.user.username} />
        </Suspense>
      ) : null}

      {section === 'rewards' && auth.user ? (
        <Suspense fallback={<main className="section-page"><p>Loading rewards…</p></main>}>
          <RewardsPanel
            username={auth.user.username}
            rewards={rewards}
            error={rewardsError}
            loading={rewardsLoading}
            page
          />
        </Suspense>
      ) : null}

      {section === 'map' ? (
      <div className="workspace">
        <aside
          className={panelExpanded ? 'side-panel is-expanded' : 'side-panel'}
          aria-label="Your location"
        >
          <Suspense fallback={<div className="column-loading">Loading cities…</div>}>
          <LocationPanel
            origin={location.coords}
            pins={pins}
            changelog={changelog}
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
          </Suspense>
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
          {!addingPin && !selectedPin && !nearbyDismissed
            ? (() => {
                const nearbyPin = pins
                  .filter((pin) => pin.authorId !== auth.user?.id)
                  .find(
                    (pin) =>
                      location.coords != null &&
                      distanceKm(location.coords, pin) <= NEARBY_CONFIRM_KM,
                  )
                if (!nearbyPin) return null
                return (
                  <div className="nearby-confirm-banner">
                    <p>
                      You are near {nearbyPin.title}. Still accurate?
                    </p>
                    <div className="nearby-confirm-actions">
                      <button
                        type="button"
                        className="primary-button primary-button-compact"
                        onClick={() => focusPin(nearbyPin.id)}
                      >
                        Open pin
                      </button>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => setNearbyDismissed(true)}
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                )
              })()
            : null}
          {!addingPin && selectedPin ? (
            <div className="post-card-anchor">
              <PostCard
                key={selectedPin.id}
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
                votes={social.votes}
                voteBusy={social.voteBusy}
                voteError={social.voteError}
                onVotePin={voteSelectedPin}
                onUpdateDetails={updateSelectedDetails}
                onAddPhoto={addPhotoToSelected}
                onLogin={(reason) => openLogin(reason ?? null)}
                confirmQuestion={showConfirmQuestion}
                onConfirmQuestion={answerConfirmQuestion}
              />
            </div>
          ) : null}
        </section>
      </div>
      ) : null}
    </div>
  )
}

export default App