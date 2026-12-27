import Head from 'next/head'
import Link from 'next/link'
import { Fragment, useEffect, useMemo, useState } from 'react'
import PalingenesisFooter from '../components/AboutUs/PalingenesisFooter'
import Loader from '../components/Loader'
import SponsorsStrip from '../components/Events/SponsorsStrip'
import {
    buildProvisionalSchedule,
    buildSchedule,
    currentDay,
    loadEvents,
} from '../components/Schedule/scheduleData'
import { useFestCatalog } from '../lib/useFestCatalog'
import styles from '../styles/schedule.module.css'

const PAGE_TITLE = 'Schedule | Anwesha 2027, IIT Patna'
const PAGE_DESCRIPTION =
    'What’s on at Anwesha 2027, day by day: event timings and venues at the annual socio-cultural festival of IIT Patna.'
const PAGE_URL = 'https://anwesha.iitp.ac.in/schedule'

// Day picker photos, one per day in order.
const PHOTOS = [
    '/schedule/day-1.webp',
    '/schedule/day-2.webp',
    '/home27/gallery/film-center.webp',
]

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

function DayPicker({ days, selected, onSelect, ready }) {
    const onKeyDown = (event) => {
        const at = days.findIndex((day) => day.number === selected)
        const to = {
            ArrowRight: (at + 1) % days.length,
            ArrowLeft: (at - 1 + days.length) % days.length,
            Home: 0,
            End: days.length - 1,
        }[event.key]
        if (to === undefined) return
        event.preventDefault()
        onSelect(days[to].number)
        document.getElementById(`day-tab-${days[to].number}`)?.focus()
    }

    return (
        <div className={styles.film}>
            <div
                className={styles.frames}
                role="tablist"
                aria-label="Fest days"
                onKeyDown={onKeyDown}
            >
                {days.map((day, i) => {
                    const active = day.number === selected
                    return (
                        <button
                            key={day.number}
                            type="button"
                            role="tab"
                            id={`day-tab-${day.number}`}
                            aria-controls="day-panel"
                            aria-selected={active}
                            tabIndex={active ? 0 : -1}
                            className={styles.frame}
                            onClick={() => onSelect(day.number)}
                        >
                            <img src={PHOTOS[i % PHOTOS.length]} alt="" />
                            <span className={styles.frameName}>{day.name}</span>
                            <span className={styles.frameCount}>
                                {ready && day.count > 0
                                    ? plural(day.count, 'event')
                                    : ''}
                            </span>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

function Slot({ slot }) {
    return (
        <li className={styles.slot}>
            <div>
                <h4>
                    <Link href={slot.href}>{slot.title}</Link>
                </h4>
                {slot.category && (
                    <p className={styles.category}>{slot.category}</p>
                )}
            </div>
            <div className={styles.where}>
                <p>{slot.venues.join(', ') || 'Venue to be announced'}</p>
                {slot.until && (
                    <p className={styles.until}>Until {slot.until}</p>
                )}
            </div>
        </li>
    )
}

function Tiles({ id, heading, note, items }) {
    if (items.length === 0) return null
    return (
        <section aria-labelledby={id}>
            <h2 id={id}>{heading}</h2>
            {note && <p className={styles.moreNote}>{note}</p>}
            <ul className={styles.tiles}>
                {items.map((item) => (
                    <li key={item.id}>
                        <h3>
                            <Link href={item.href}>{item.title}</Link>
                        </h3>
                        <p>
                            {[item.by || item.category, item.note]
                                .filter(Boolean)
                                .join(', ')}
                        </p>
                    </li>
                ))}
            </ul>
        </section>
    )
}

function Unslotted({ items }) {
    if (items.length === 0) return null
    if (items.length > 6) {
        return (
            <p className={styles.unslotted}>
                {items.length} events are still waiting for a slot.{' '}
                <Link href="/events">See them all on the Events page</Link>.
            </p>
        )
    }
    return (
        <p className={styles.unslotted}>
            Still waiting for a slot:{' '}
            {items.map((item, i) => (
                <Fragment key={item.id}>
                    {i > 0 && (i === items.length - 1 ? ' and ' : ', ')}
                    <Link href={item.href}>{item.title}</Link>
                    {item.category && ` (${item.category})`}
                </Fragment>
            ))}
            .
        </p>
    )
}

export default function Schedule() {
    const host = process.env.NEXT_PUBLIC_HOST || '/api/backend'
    const { festDays, dateRange } = useFestCatalog()

    // null while loading; an empty list when nothing is published or the server can't be reached.
    const [events, setEvents] = useState(null)
    const [picked, setPicked] = useState(null)

    useEffect(() => {
        let gone = false
        loadEvents(host)
            .catch(() => [])
            .then((list) => !gone && setEvents(list))
        return () => {
            gone = true
        }
    }, [host])

    const ready = events !== null
    const provisional = ready && events.length === 0
    const schedule = useMemo(
        () =>
            events?.length
                ? buildSchedule(events, festDays)
                : buildProvisionalSchedule(festDays),
        [events, festDays]
    )

    const { days, online, otherDates, unslotted, total } = schedule
    const day =
        days.find((entry) => entry.number === (picked ?? currentDay(days))) ||
        days[0]
    const dates =
        dateRange ||
        (days[0].date &&
            [days[0].date, days[days.length - 1].date]
                .filter((d, i, all) => all.indexOf(d) === i)
                .join(' to '))

    return (
        <div className={styles.page}>
            <Head>
                <title>{PAGE_TITLE}</title>
                <meta name="description" content={PAGE_DESCRIPTION} />
                <link rel="canonical" href={PAGE_URL} key="canonical" />
                <meta property="og:url" content={PAGE_URL} key="og:url" />
                <meta property="og:title" content={PAGE_TITLE} key="og:title" />
                <meta
                    property="og:description"
                    content={PAGE_DESCRIPTION}
                    key="og:description"
                />
                <meta
                    name="twitter:title"
                    content={PAGE_TITLE}
                    key="twitter:title"
                />
                <meta
                    name="twitter:description"
                    content={PAGE_DESCRIPTION}
                    key="twitter:description"
                />
                <link
                    href="https://fonts.googleapis.com/css2?family=Italianno&family=Quicksand:wght@400;500&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <div className={styles.stage}>
                <header className={styles.masthead}>
                    <h1>
                        Schedule <span>Anwesha’27</span>
                    </h1>
                    <p>
                        {ready &&
                            `${plural(total, 'event')} over ${plural(
                                days.length,
                                'day'
                            )}. `}
                        Pick a day to see what’s on. Rules and registration are
                        on the <Link href="/events">Events page</Link>.
                    </p>
                    {provisional && (
                        <p className={styles.provisional}>
                            These timings are provisional. They’ll update here
                            once the final schedule is out.
                        </p>
                    )}
                </header>

                <DayPicker
                    days={days}
                    selected={day.number}
                    onSelect={setPicked}
                    ready={ready}
                />

                <ul className={styles.facts}>
                    <li>IIT Patna, Bihta</li>
                    <li>{dates || 'Dates to be announced'}</li>
                    <li>All times in IST</li>
                </ul>

                <div
                    className={styles.timetable}
                    role="tabpanel"
                    id="day-panel"
                    aria-labelledby={`day-tab-${day.number}`}
                    aria-busy={!ready}
                >
                    <aside className={styles.summary}>
                        <h2>{day.name}</h2>
                        <p className={styles.date}>
                            {day.date || 'Date to be announced'}
                        </p>
                        {ready && day.count > 0 && (
                            <>
                                <p className={styles.hours}>
                                    {[plural(day.count, 'event'), day.hours]
                                        .filter(Boolean)
                                        .join(', ')}
                                </p>
                                <h3>Where it happens</h3>
                                <ul className={styles.venues}>
                                    {day.venues.map((venue) => (
                                        <li key={venue}>{venue}</li>
                                    ))}
                                    {day.venuesPending && (
                                        <li>To be announced</li>
                                    )}
                                </ul>
                                <Link href="/map" className={styles.map}>
                                    Open campus map
                                </Link>
                                <p className={styles.caution}>
                                    Timings can change, so check back on the
                                    day.
                                </p>
                            </>
                        )}
                    </aside>

                    {!ready ? (
                        <Loader label="Loading the schedule…" />
                    ) : day.count === 0 ? (
                        <p className={styles.empty}>
                            The timings for this day aren’t out yet. Meanwhile,{' '}
                            <Link href="/events">browse all events</Link>.
                        </p>
                    ) : (
                        <ol className={styles.groups} key={day.number}>
                            {day.groups.map((group) => (
                                <li key={group.time} className={styles.group}>
                                    <h3
                                        data-pending={
                                            group.time === 'Time TBA'
                                                ? 'true'
                                                : undefined
                                        }
                                    >
                                        {group.time}
                                    </h3>
                                    <ul>
                                        {group.slots.map((slot) => (
                                            <Slot key={slot.id} slot={slot} />
                                        ))}
                                    </ul>
                                </li>
                            ))}
                        </ol>
                    )}
                </div>
            </div>

            {ready &&
                online.length + otherDates.length + unslotted.length > 0 && (
                    <div className={styles.more}>
                        <Tiles
                            id="online-heading"
                            heading="Online events"
                            note={
                                online.some((item) => item.note)
                                    ? 'Enter from anywhere'
                                    : 'Enter from anywhere, dates to be announced'
                            }
                            items={online}
                        />
                        <Tiles
                            id="other-heading"
                            heading="On other dates"
                            items={otherDates}
                        />
                        <Unslotted items={unslotted} />
                    </div>
                )}

            <SponsorsStrip />
            <PalingenesisFooter />
        </div>
    )
}
