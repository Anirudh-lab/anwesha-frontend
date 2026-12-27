const LOCAL_POSTER_MAP = {
    animecon: '/events/latest/animecon.png',
    arteest: '/events/latest/arteest.png',
    bespoke: '/events/latest/bespoke.png',
    chronoshift: '/events/latest/chronoshift.png',
    comedycrunch: '/events/latest/comedy-crunch.png',
    cookoff: '/events/latest/cook-off.png',
    darpan: '/events/latest/darpan.png',
    ekal: '/events/latest/ekal.png',
    escaperoom: '/events/latest/escape-room.png',
    'heelturn(solo-duetandgroup)': '/events/latest/heel-turn.png',
    heelturn: '/events/latest/heel-turn.png',
    imaginationstation: '/events/latest/imagination-station.png',
    incorporartion: '/events/latest/incorporartion.png',
    incorporation: '/events/latest/incorporartion.png',
    kalapravah: '/events/latest/kalapravah.png',
    'maidan-e-jung': '/events/latest/maidan-e-jung.png',
    maidanejung: '/events/latest/maidan-e-jung.png',
    mixology: '/events/latest/mixology.png',
    mrmsanwesha: '/events/latest/mr-ms-anwesha.png',
    'mr-msanwesha': '/events/latest/mr-ms-anwesha.png',
    parakh: '/events/latest/parakh.png',
    protoui: '/events/latest/protoui.png',
    prorui: '/events/latest/protoui.png',
    reelverse: '/events/latest/reelverse.png',
    satanztantrum: '/events/latest/satanz-tantrum.png',
    satanstantrum: '/events/latest/satanz-tantrum.png',
    silentexpo: '/events/latest/silent-expo.png',
    stepup: '/events/latest/step-up.png',
    syngphony: '/events/latest/syngphony.png',
    symphony: '/events/latest/syngphony.png',
    verve: '/events/latest/verve.png',
}

export const DEFAULT_POSTER = '/events/poster.png'

const IST = { timeZone: 'Asia/Kolkata' }

export function normalizeKey(value) {
    return String(value || '')
        .toLowerCase()
        .replace(/[\s_-]+/g, '')
}

export function slugifyEventName(value) {
    return String(value || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
}

export function resolveLocalPoster(name) {
    const key = normalizeKey(name)
    if (!key) return null
    if (LOCAL_POSTER_MAP[key]) return LOCAL_POSTER_MAP[key]
    for (const [pattern, path] of Object.entries(LOCAL_POSTER_MAP)) {
        if (key.includes(normalizeKey(pattern))) return path
    }
    return null
}

export function makePosterUrl(url, mediaBase, fallbackName) {
    const localMatch = resolveLocalPoster(fallbackName)
    if (!url) return localMatch || DEFAULT_POSTER
    if (url.startsWith('http://') || url.startsWith('https://')) return url
    if (
        url === '/events/poster.png' ||
        url === '/events/poster1.png' ||
        url === 'events/poster.png' ||
        url === 'events/poster1.png' ||
        url.startsWith('/events/') ||
        url.startsWith('events/') ||
        url.startsWith('/images/') ||
        url.startsWith('/pics/') ||
        url.startsWith('/home/') ||
        url.startsWith('/assets/') ||
        url.startsWith('/multicity/')
    ) {
        return url.startsWith('/') ? url : `/${url}`
    }
    if (!mediaBase) return localMatch || DEFAULT_POSTER
    const base = String(mediaBase).replace(/\/$/, '')
    const path = url.startsWith('/') ? url : `/${url}`
    return `${base}${path}`
}

export function inferCategoryFromEvent(ev) {
    const tags = Array.isArray(ev.tags)
        ? ev.tags.map((t) => String(t).replace(/_/g, ' ').trim()).filter(Boolean)
        : []
    if (tags.length > 0) return tags

    const text = `${ev.Event || ''} ${ev[' Club'] || ''} ${ev.club || ''} ${ev.name || ''}`.toLowerCase()
    const inferred = []
    if (/dance|heelturn|step up/.test(text)) inferred.push('Dance')
    if (/sing|music|band|syngphony|satanz/.test(text)) inferred.push('Music')
    if (/art|paint|mural|darpan|arteest|incorporart|moodboard|vincestroke|rangmerch/.test(text))
        inferred.push('Fine Arts')
    if (/drama|act|play|mime|ekal|maidan|silent expo|yavanika/.test(text)) inferred.push('Theatre')
    if (/poem|poetry|speaking|quiz|bespoke|parakh|imagination|syahi|hoot|\bqc\b/.test(text))
        inferred.push('Literary & Quiz')
    if (/fashion|verve|mr-ms|mr\. & ms|mrms/.test(text)) inferred.push('Fashion')
    if (/film|reel|photo|pixel|anime/.test(text)) inferred.push('Film & Media')
    if (/cook|mixology|epicurean/.test(text)) inferred.push('Culinary')
    if (/escape|puzzle|hexachrome|chronoshift|protoui|e-cell|ui ux/.test(text))
        inferred.push('Strategy & Design')
    if (/comedy|standup/.test(text)) inferred.push('Comedy')
    if (inferred.length === 0) inferred.push('Cultural')
    return inferred
}

export function formatEventTitle(rawName) {
    const parts = String(rawName || '').split('#')
    return {
        title: (parts[0] || '').trim(),
        subtitle: (parts[1] || '').trim(),
    }
}

export function formatShortDate(startTime, rawDate) {
    if (startTime) {
        const d = new Date(startTime)
        if (!Number.isNaN(d.getTime())) {
            return d.toLocaleDateString('en-IN', {
                ...IST,
                day: 'numeric',
                month: 'short',
            })
        }
    }
    const clean = String(rawDate || '').trim()
    // Ignore malformed placeholder values like "1" in archived json
    if (!clean || /^\d{1,2}$/.test(clean)) return ''
    return clean
}

export function formatFee(fee) {
    const raw = String(fee ?? '').trim()
    if (!raw) return ''
    const num = Number(raw)
    if (Number.isNaN(num)) return raw
    if (num <= 0) return 'Free'
    return `₹${num.toLocaleString('en-IN')}`
}

export function formatTeamLabel(ev) {
    if (ev.max_team_size) {
        if (ev.max_team_size === 1) return 'Solo'
        if (ev.min_team_size === ev.max_team_size) return `${ev.max_team_size} members`
        return `${ev.min_team_size || 1}–${ev.max_team_size} members`
    }
    return ''
}

export function getMode(ev) {
    if (typeof ev.is_online === 'boolean') return ev.is_online ? 'Online' : 'On campus'
    const modeRaw = String(ev.Mode || ev.mode || '').trim().toLowerCase()
    if (modeRaw === 'online') return 'Online'
    if (modeRaw === 'offline' || modeRaw === 'on campus') return 'On campus'
    return ''
}

export function normalizeEvent(ev, mediaBase, isArchived = false) {
    const rawName = ev.name || ev['Event Name'] || ev.Event || ''
    const { title, subtitle } = formatEventTitle(rawName)
    const id = ev.id || ev._id || slugifyEventName(title || rawName)
    const posterCandidate = ev.poster_url || ev.poster || ev.poster_file
    const poster = makePosterUrl(posterCandidate, mediaBase, title || rawName)
    const categories = inferCategoryFromEvent({ ...ev, name: rawName })
    const rawDescription = String(ev.description || ev.Description || '')
        .replace(/<[^>]*>?/gm, ' ')
        .replace(/\\n/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()

    return {
        ...ev,
        id,
        rawName,
        title: title || 'Untitled Event',
        subtitle: subtitle || (ev.Event ? String(ev.Event).trim() : ''),
        club: String(ev[' Club'] || ev.club || '').trim(),
        poster,
        categories,
        primaryCategory: categories[0] || 'Cultural',
        mode: getMode(ev),
        dateLabel: formatShortDate(ev.start_time, ev.Date),
        venue: String(ev.venue || ev.Venue || '').trim(),
        feeLabel: isArchived ? '' : formatFee(ev.registration_fee),
        teamLabel: formatTeamLabel(ev),
        shortDescription: rawDescription,
        isArchived,
        href: `/events/${encodeURIComponent(ev.id || ev._id || title || rawName)}`,
        rulebookUrl:
            ev.video && !/youtu/i.test(ev.video)
                ? ev.video
                : ev.Rulebook && /^https?:\/\//i.test(ev.Rulebook)
                  ? ev.Rulebook
                  : '',
    }
}

export function normalizeArchivedEvents(rawList) {
    if (!Array.isArray(rawList)) return []
    const byKey = new Map()

    rawList.forEach((entry) => {
        const name = String(entry['Event Name'] || '').trim()
        if (!name) return
        const key = normalizeKey(name)
        const existing = byKey.get(key)
        if (!existing) {
            byKey.set(key, { ...entry })
            return
        }
        // Merge non-empty fields from duplicate archive rows (e.g., Online mode row)
        const merged = { ...existing }
        Object.entries(entry).forEach(([k, v]) => {
            const val = String(v || '').trim()
            const cur = String(merged[k] || '').trim()
            if (val && !cur) merged[k] = v
            if (k === 'Mode' && val && cur && val.toLowerCase() !== cur.toLowerCase()) {
                merged.Mode = 'Online'
            }
        })
        byKey.set(key, merged)
    })

    return Array.from(byKey.values()).map((ev) => normalizeEvent(ev, '', true))
}

const ARCHIVED_SPOTLIGHT_ORDER = ['animecon', 'comedycrunch', 'arteest']

export function getSpotlightEvents(events, specialEvents) {
    if (Array.isArray(specialEvents) && specialEvents.length > 0) {
        return specialEvents.slice(0, 3)
    }
    if (!Array.isArray(events) || events.length === 0) return []

    const preferred = []
    for (const key of ARCHIVED_SPOTLIGHT_ORDER) {
        const match = events.find((ev) => normalizeKey(ev.title) === key)
        if (match) preferred.push(match)
    }
    if (preferred.length === 3) return preferred

    const usedIds = new Set(preferred.map((ev) => ev.id))
    for (const ev of events) {
        if (preferred.length >= 3) break
        if (!usedIds.has(ev.id)) {
            preferred.push(ev)
            usedIds.add(ev.id)
        }
    }
    return preferred
}

export function sortEventsForGrid(events) {
    if (!Array.isArray(events) || events.length === 0) return []
    const topIds = ARCHIVED_SPOTLIGHT_ORDER
    const top = []
    const rest = []
    const topMap = new Map()

    events.forEach((ev) => {
        const key = normalizeKey(ev.title)
        if (topIds.includes(key)) {
            topMap.set(key, ev)
        } else {
            rest.push(ev)
        }
    })

    for (const key of topIds) {
        if (topMap.has(key)) top.push(topMap.get(key))
    }

    // Keep poster-backed events first so the opening rows match the Figma grid
    const withPoster = rest.filter((ev) => ev.poster && ev.poster !== DEFAULT_POSTER)
    const withoutPoster = rest.filter((ev) => !ev.poster || ev.poster === DEFAULT_POSTER)

    return [...top, ...withPoster, ...withoutPoster]
}
 