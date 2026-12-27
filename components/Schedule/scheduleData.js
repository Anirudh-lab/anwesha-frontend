import { normalizeEvent } from '../Events/eventsData'
import {
    formatDate,
    formatDayDate,
    formatTime,
    istDateKey,
} from '../../lib/fest'
import {
    PROVISIONAL_ONLINE,
    PROVISIONAL_SLOTS,
    PROVISIONAL_UNSLOTTED,
} from './provisionalSlots'

const HOUR = 3600000
const FEST_DAYS = 3
const NUMBERS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven']

// Venue names as visitors know them, for the short forms the events team uses.
const VENUE_NAMES = {
    clh: 'Central Lecture Hall',
    sac: 'Student Activity Centre',
    block9: 'Block 9',
    tut9: 'Block 9',
    nssroom: 'NSS Room',
}

const venuesOf = (raw) =>
    String(raw || '')
        .split('/')
        .map((part) => part.trim())
        .filter(Boolean)
        .map(
            (part) =>
                VENUE_NAMES[part.toLowerCase().replace(/[^a-z0-9]/g, '')] ||
                part
        )

const toMs = (value) => {
    const ms = value ? new Date(value).getTime() : NaN
    return Number.isNaN(ms) ? null : ms
}

// Anything before 5 AM belongs to the night before.
const dayKey = (ms) => istDateKey(ms - 5 * HOUR)
const timeLabel = (ms) => formatTime(ms).toUpperCase()

/* ---------- live data: the same endpoints as the events page ---------- */

const listOf = (data) => {
    if (Array.isArray(data)) return data
    return (
        data?.events ||
        data?.special_events ||
        data?.specialEvents ||
        data?.data ||
        []
    )
}

const get = async (url) => {
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
    })
    if (!res.ok) throw new Error(`Request failed (${res.status})`)
    return listOf(await res.json())
}

/** Every published event, special ones included. An empty list means nothing is published yet. */
export async function loadEvents(host) {
    const [events, special] = await Promise.all([
        get(`${host}/events`),
        get(`${host}/events/special`).catch(() => []),
    ])
    const byId = new Map()
    for (const raw of [...events, ...special]) {
        const event = normalizeEvent(raw, '', false)
        if (!byId.has(event.id)) byId.set(event.id, event)
    }
    return [...byId.values()]
}

/* ---------- days ---------- */

const summarise = (day) => {
    const order = (slot) => slot.order ?? Infinity
    const slots = [...day.slots].sort(
        (a, b) => order(a) - order(b) || a.title.localeCompare(b.title)
    )
    const groups = []
    for (const slot of slots) {
        const last = groups[groups.length - 1]
        if (last && last.time === slot.time) last.slots.push(slot)
        else groups.push({ time: slot.time, slots: [slot] })
    }
    const timed = slots.filter((slot) => slot.from)
    const latest = timed.reduce(
        (max, slot) => (!max || slot.to.order > max.order ? slot.to : max),
        null
    )
    const venues = [...new Set(slots.flatMap((slot) => slot.venues))]
    return {
        ...day,
        groups,
        venues,
        venuesPending: slots.some((slot) => slot.venues.length === 0),
        count: slots.length,
        hours:
            timed.length && latest.order > timed[0].order
                ? `${timed[0].from} to ${latest.label}`
                : timed[0]?.from || '',
    }
}

const emptyDays = (festDays) => {
    const dated = festDays.filter((entry) => toMs(entry.opens_at))
    if (dated.length === 0)
        return Array.from({ length: FEST_DAYS }, (_, i) => ({
            number: i + 1,
            key: '',
            date: '',
        }))
    return dated.map((entry) => ({
        number: Number(entry.day),
        key: dayKey(toMs(entry.opens_at)),
        date: formatDate(entry.opens_at),
    }))
}

const named = (day) => ({
    slots: [],
    ...day,
    name: `Day ${NUMBERS[day.number - 1] || day.number}`,
})

export function buildSchedule(events, festDays = []) {
    // A parent event is only a heading when its sub-events have their own times.
    const timedParents = new Set(
        events
            .filter((ev) => ev.parent_event_id && toMs(ev.start_time))
            .map((ev) => ev.parent_event_id)
    )
    const titles = new Map(events.map((ev) => [ev.id, ev.title]))
    const shown = events.filter(
        (ev) =>
            !timedParents.has(ev.id) &&
            (!ev.parent_event_id || toMs(ev.start_time))
    )

    const entry = (ev) => ({
        id: ev.id,
        title: ev.title,
        category:
            titles.get(ev.parent_event_id) || ev.subtitle || ev.primaryCategory,
        venues: venuesOf(ev.venue),
        href: ev.href,
    })

    const online = shown.filter((ev) => ev.mode === 'Online')
    const onCampus = shown.filter((ev) => ev.mode !== 'Online')
    const timed = onCampus.filter((ev) => toMs(ev.start_time))

    let days = emptyDays(festDays)
    if (!days[0].key && timed.length > 0) {
        // The fest dates aren't published yet, so take them from the events themselves.
        const keys = [
            ...new Set(timed.map((ev) => dayKey(toMs(ev.start_time)))),
        ].sort()
        days = keys.map((key, i) => ({
            number: i + 1,
            key,
            date: formatDate(`${key}T12:00:00+05:30`),
        }))
    }
    days = days.map(named)

    const otherDates = []
    for (const ev of timed) {
        const start = toMs(ev.start_time)
        const end = Math.max(toMs(ev.end_time) || 0, start)
        const firstKey = dayKey(start)
        const lastKey = dayKey(end)
        let placed = false
        for (const day of days) {
            if (day.key < firstKey || day.key > lastKey) continue
            placed = true
            const starts = day.key === firstKey
            const ends = day.key === lastKey
            day.slots.push({
                ...entry(ev),
                order: starts ? start : -1,
                time: starts ? timeLabel(start) : 'Ongoing',
                until:
                    end === start
                        ? ''
                        : ends
                        ? timeLabel(end)
                        : formatDayDate(end),
                from: starts ? timeLabel(start) : '',
                to: ends
                    ? { order: end, label: timeLabel(end) }
                    : { order: start, label: timeLabel(start) },
            })
        }
        if (!placed)
            otherDates.push({
                ...entry(ev),
                note: `${formatDayDate(start)}, ${timeLabel(start)}`,
            })
    }

    return {
        days: days.map(summarise),
        total: shown.length,
        online: online.map((ev) => ({
            ...entry(ev),
            by: ev.club ? `By ${ev.club}` : ev.subtitle || ev.primaryCategory,
            note: ev.dateLabel,
        })),
        otherDates,
        unslotted: onCampus.filter((ev) => !toMs(ev.start_time)).map(entry),
    }
}

/* ---------- provisional timetable ---------- */

const clock = (time) => {
    const [h, m] = time.split(':').map(Number)
    return {
        order: h * 60 + m,
        label: `${h % 12 || 12}:${String(m).padStart(2, '0')} ${
            h < 12 ? 'AM' : 'PM'
        }`,
    }
}

export function buildProvisionalSchedule(festDays = []) {
    const entry = (item) => ({
        id: item.title,
        title: item.title,
        category: item.category,
        venues: venuesOf(item.venue),
        href: `/events/${encodeURIComponent(item.name || item.title)}`,
    })
    const days = emptyDays(festDays).map(named)
    for (const item of PROVISIONAL_SLOTS) {
        const start = item.start ? clock(item.start) : null
        const end = item.end ? clock(item.end) : null
        days.find((day) => day.number === item.day)?.slots.push({
            ...entry(item),
            order: start?.order,
            time: start?.label || 'Time TBA',
            until: end?.label || '',
            from: start?.label || '',
            to: end || start,
        })
    }
    const names = new Set(
        [
            ...PROVISIONAL_SLOTS,
            ...PROVISIONAL_ONLINE,
            ...PROVISIONAL_UNSLOTTED,
        ].map((item) => item.title)
    )
    return {
        days: days.map(summarise),
        total: names.size,
        online: PROVISIONAL_ONLINE.map((item) => ({
            ...entry(item),
            by: `By ${item.club}`,
            note: '',
        })),
        otherDates: [],
        unslotted: PROVISIONAL_UNSLOTTED.map(entry),
    }
}

/** The fest day it is right now, or null outside the fest. */
export const currentDay = (days) =>
    days.find((day) => day.key && day.key === dayKey(Date.now()))?.number ||
    null
