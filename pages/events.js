import Head from 'next/head'
import { useCallback, useEffect, useMemo, useState } from 'react'
import PalingenesisHeader from '../components/AboutUs/PalingenesisHeader'
import EventsHero from '../components/Events/EventsHero'
import EventsGrid from '../components/Events/EventsGrid'
import SponsorsStrip from '../components/Events/SponsorsStrip'
import PalingenesisFooter from '../components/AboutUs/PalingenesisFooter'
import {
    DEFAULT_POSTER,
    getSpotlightEvents,
    normalizeArchivedEvents,
    normalizeEvent,
    sortEventsForGrid,
} from '../components/Events/eventsData'
import styles from '../styles/events.module.css'

const PAGE_TITLE = 'Events | Anwesha 2027, IIT Patna'
const PAGE_DESCRIPTION =
    "Explore competitions, stage battles, literary contests, fine arts, film, and flagship cultural events at Anwesha 2027, IIT Patna's annual socio-cultural festival."
const PAGE_URL = 'https://anwesha.iitp.ac.in/events'

const Events = () => {
    const host = process.env.NEXT_PUBLIC_HOST || '/api/backend'
    const mediaBase = process.env.NEXT_PUBLIC_MEDIA_BASE || host

    const [events, setEvents] = useState([])
    const [specialEvents, setSpecialEvents] = useState([])
    const [subEvents, setSubEvents] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [searchQuery, setSearchQuery] = useState('')

    const loadEvents = useCallback(async () => {
        setLoading(true)
        setError('')

        try {
            const res = await fetch(`${host}/events`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
            })
            if (!res.ok) throw new Error(`Request failed (${res.status})`)

            const data = await res.json()
            const eventsArray = Array.isArray(data) ? data : data.events || []
            const normalized = eventsArray.map((ev) =>
                normalizeEvent(ev, mediaBase, false)
            )
            const topLevel = normalized.filter((ev) => !ev.parent_event_id)

            if (topLevel.length > 0) {
                setEvents(topLevel)
                setSubEvents(normalized.filter((ev) => ev.parent_event_id))

                try {
                    const specialRes = await fetch(`${host}/events/special`, {
                        method: 'GET',
                        headers: { 'Content-Type': 'application/json' },
                    })
                    if (specialRes.ok) {
                        const specialData = await specialRes.json()
                        const specialList = Array.isArray(specialData)
                            ? specialData
                            : specialData.events ||
                              specialData.special_events ||
                              specialData.specialEvents ||
                              specialData.data ||
                              []
                        setSpecialEvents(
                            specialList
                                .map((ev) => normalizeEvent(ev, mediaBase, false))
                                .filter((ev) => !ev.parent_event_id)
                        )
                    } else {
                        setSpecialEvents([])
                    }
                } catch {
                    setSpecialEvents([])
                }
                return
            }

            throw new Error('No live events returned')
        } catch {
            // Fallback to the repository's existing events_data.json when offline
            try {
                const archiveRes = await fetch('/events/events_data.json')
                if (!archiveRes.ok) throw new Error('Archive unavailable')
                const archiveJson = await archiveRes.json()
                // Show only the 24 Figma poster-backed events (excludes posterless RangMerch & Photostory fallback row)
                const figmaEvents = normalizeArchivedEvents(archiveJson).filter(
                    (ev) => ev.poster && ev.poster !== DEFAULT_POSTER
                )
                setEvents(figmaEvents)
                setSpecialEvents([])
                setSubEvents([])
            } catch {
                setEvents([])
                setSpecialEvents([])
                setSubEvents([])
                setError(
                    'We could not load the events list right now. Please check your connection and try again.'
                )
            }
        } finally {
            setLoading(false)
        }
    }, [host, mediaBase])

    useEffect(() => {
        loadEvents()
    }, [loadEvents])

    const orderedEvents = useMemo(() => sortEventsForGrid(events), [events])

    const trimmedQuery = searchQuery.trim()
    const isSearching = trimmedQuery.length > 0

    const filteredEvents = useMemo(() => {
        if (!isSearching) return orderedEvents
        const needle = trimmedQuery.toLowerCase()
        const matchingParents = new Set(
            subEvents
                .filter((sub) => (sub.title || '').toLowerCase().includes(needle))
                .map((sub) => sub.parent_event_id)
        )
        return orderedEvents.filter((ev) => {
            if (matchingParents.has(ev.id)) return true
            return [ev.title, ev.subtitle, ev.club, ev.venue, ev.shortDescription]
                .filter(Boolean)
                .join(' ')
                .toLowerCase()
                .includes(needle)
        })
    }, [orderedEvents, subEvents, isSearching, trimmedQuery])

    const spotlightEvents = useMemo(() => {
        if (isSearching) return filteredEvents.slice(0, 3)
        return getSpotlightEvents(orderedEvents, specialEvents)
    }, [isSearching, filteredEvents, orderedEvents, specialEvents])

    return (
        <div className={styles.page}>
            <Head>
                <title>{PAGE_TITLE}</title>
                <meta name="description" content={PAGE_DESCRIPTION} />
                <link rel="canonical" href={PAGE_URL} key="canonical" />
                <meta property="og:type" content="website" key="og:type" />
                <meta property="og:url" content={PAGE_URL} key="og:url" />
                <meta property="og:title" content={PAGE_TITLE} key="og:title" />
                <meta
                    property="og:description"
                    content={PAGE_DESCRIPTION}
                    key="og:description"
                />
                <meta name="twitter:card" content="summary_large_image" key="twitter:card" />
                <meta name="twitter:title" content={PAGE_TITLE} key="twitter:title" />
                <meta
                    name="twitter:description"
                    content={PAGE_DESCRIPTION}
                    key="twitter:description"
                />
                <link rel="icon" href="/logo_no_bg.svg" />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Italiana&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <PalingenesisHeader />

            {/* Section 1: Pure Black Spotlight Hero — EXPLORE THE EVENTS, Search & 3 Featured Cards */}
            <EventsHero
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                spotlightEvents={spotlightEvents}
                isSearching={isSearching}
                loading={loading}
                hasResults={filteredEvents.length > 0}
            />

            {/* Section 2: Pure Black Full Events Grid with Figma Ratios & Glowing Golden Row Lines */}
            <EventsGrid
                events={filteredEvents}
                loading={loading}
                error={error}
                isSearching={isSearching}
                searchQuery={searchQuery}
                onResetSearch={() => setSearchQuery('')}
                onRetry={loadEvents}
            />

            {/* Sponsors Band */}
            <SponsorsStrip />

            {/* Matching Palingenesis Reverie Footer (same as About Us) */}
            <PalingenesisFooter />
        </div>
    )
}

export default Events
