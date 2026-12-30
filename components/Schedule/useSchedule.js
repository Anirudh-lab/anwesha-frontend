import { useEffect, useMemo, useState } from 'react'
import { formatDateRange } from '../../lib/fest'
import { useFestCatalog } from '../../lib/useFestCatalog'
import {
    buildProvisionalSchedule,
    buildSchedule,
    loadEvents,
} from './scheduleData'

const HOST = process.env.NEXT_PUBLIC_HOST || '/api/backend'
const FRESH_MS = 60000

// Shared by the schedule and the profile, so going from one to the other shows it at once
let saved = { at: 0, events: null, failed: false }
let inflight = null

const load = () => {
    inflight =
        inflight ||
        loadEvents(HOST)
            .then((events) => {
                saved = { at: Date.now(), events, failed: false }
            })
            .catch(() => {
                // Keep an answer we already have. Without one the provisional timetable is shown.
                saved = { at: 0, events: saved.events || [], failed: true }
            })
            .finally(() => {
                inflight = null
            })
    return inflight
}

/** The fest days with their events. Looked up again when someone comes back to the tab after a minute. */
export default function useSchedule() {
    const { festDays, dateRange } = useFestCatalog()
    const [{ events, failed }, setState] = useState(saved)

    useEffect(() => {
        let gone = false
        const refresh = () => {
            if (saved.events && Date.now() - saved.at < FRESH_MS) return
            load().then(() => !gone && setState(saved))
        }
        const onVisible = () => {
            if (document.visibilityState === 'visible') refresh()
        }
        setState(saved)
        refresh()
        document.addEventListener('visibilitychange', onVisible)
        return () => {
            gone = true
            document.removeEventListener('visibilitychange', onVisible)
        }
    }, [])

    const schedule = useMemo(
        () =>
            events?.length
                ? buildSchedule(events, festDays)
                : buildProvisionalSchedule(festDays),
        [events, festDays]
    )
    const ready = events !== null
    // Without dates from the admin, the dates of the days on the page
    const keys = schedule.days.map(({ key }) => key).filter(Boolean)
    return {
        ...schedule,
        ready,
        dateRange: dateRange || formatDateRange(keys[0], keys[keys.length - 1]),
        provisional: ready && events.length === 0,
        failed: failed && events?.length === 0,
    }
}
