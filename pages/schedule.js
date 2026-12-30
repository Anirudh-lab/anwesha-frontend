import { useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { FestPage, Sky, WhenNear, festStyles } from '../components/FestPage'
import Bird from '../components/FestPage/Bird'
import useNow from '../components/Fest/useNow'
import Planner from '../components/Schedule/Planner'
import styles from '../components/Schedule/Schedule.module.css'
import { currentDay } from '../components/Schedule/scheduleData'
import { clock, isPast, isToday } from '../components/Schedule/times'
import useSchedule from '../components/Schedule/useSchedule'
import { loginUrl } from '../lib/api'
import { formatTime } from '../lib/fest'
import { useMyFest } from '../lib/useMyFest'

const EventCard = dynamic(() => import('../components/Schedule/EventCard'), {
    ssr: false,
})
const SponsorsStrip = dynamic(
    () => import('../components/Events/SponsorsStrip'),
    { ssr: false }
)

const PAGE_TITLE = 'Schedule | Anwesha 2027, IIT Patna'
const PAGE_DESCRIPTION =
    'What’s on at Anwesha 2027, day by day: event timings and venues at the annual socio-cultural festival of IIT Patna.'
const PAGE_URL = 'https://anwesha.iitp.ac.in/schedule'

const BRIGHTNESS = [0.35, 0.75, 1]
const FILTERS = [
    { id: 'all', name: 'All' },
    { id: 'own', name: 'Your events' },
    { id: 'competition', name: 'Competitions' },
    { id: 'show', name: 'Shows' },
    { id: 'workshop', name: 'Workshops' },
]
const KEY = [
    { name: 'Competitions', colour: '#ffe9cf' },
    { name: 'Shows', colour: '#c79bf2' },
    { name: 'Workshops', colour: '#0a9aa6' },
]

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

const DATE_PARTS = { timeZone: 'Asia/Kolkata' }
const datePart = (day, options) =>
    day.key
        ? new Date(`${day.key}T12:00:00+05:30`).toLocaleDateString('en-IN', {
              ...DATE_PARTS,
              ...options,
          })
        : ''

function DayPicker({ days, selected, ready, now, ownIds, onSelect }) {
    const noteOf = (day) => {
        if (!ready) return ''
        if (isPast(day, now)) return 'Finished'
        if (day.count === 0) return 'Times soon'
        const own = day.slots.filter((slot) => ownIds.has(slot.id)).length
        return `${plural(day.count, 'event')}${own ? `, ${own} yours` : ''}`
    }
    return (
        <div
            className={`${styles.pickday} ${festStyles.opens}`}
            role="group"
            aria-label="Choose a day"
        >
            {days.map((day) => (
                <button
                    key={day.number}
                    type="button"
                    aria-pressed={day === selected}
                    onClick={() => onSelect(day.number)}
                >
                    <b>{datePart(day, { day: 'numeric' }) || day.number}</b>
                    <span>
                        <strong>
                            {ready && isToday(day, now)
                                ? 'Today'
                                : `Day ${day.number}`}
                        </strong>
                        {datePart(day, { weekday: 'long' })}
                    </span>
                    <small>{noteOf(day)}</small>
                </button>
            ))}
            <Bird className={styles.bird} />
        </div>
    )
}

function EventList({ id, heading, note, items }) {
    if (items.length === 0) return null
    return (
        <section className={styles.list} aria-labelledby={id}>
            <h2 id={id} className={festStyles.title}>
                {heading}
            </h2>
            {note && <p>{note}</p>}
            <ul>
                {items.map((item) => (
                    <li key={item.id}>
                        <Link href={item.href}>{item.title}</Link>
                        {[item.by || item.category, item.note]
                            .filter(Boolean)
                            .join(', ')}
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default function Schedule() {
    const { query } = useRouter()
    const {
        days,
        online,
        otherDates,
        unslotted,
        ready,
        dateRange,
        provisional,
        failed,
    } = useSchedule()
    const { registrations, enabled: signedIn } = useMyFest()
    const now = useNow(30000)
    const [picked, setPicked] = useState(null)
    const [filter, setFilter] = useState('all')
    const [openSlot, setOpenSlot] = useState(null)

    const today = ready ? currentDay(days, now) : null
    const byNumber = (number) => days.find((day) => day.number === number)
    const day =
        byNumber(picked) ||
        byNumber(Number(query.day)) ||
        byNumber(today) ||
        days[0]
    const at = days.indexOf(day)

    const ownIds = useMemo(
        () => new Set((registrations || []).map(({ id }) => id)),
        [registrations]
    )
    // Signing out while "Your events" is chosen
    const shown = filter === 'own' && !signedIn ? 'all' : filter
    const { slots, untimed } = useMemo(() => {
        const list = day.slots.filter(
            (slot) =>
                shown === 'all' ||
                (shown === 'own' ? ownIds.has(slot.id) : slot.kind === shown)
        )
        list.sort((a, b) => (a.begin ?? 99) - (b.begin ?? 99))
        return {
            slots: list,
            untimed: list.filter((slot) => typeof slot.begin !== 'number'),
        }
    }, [day, shown, ownIds])

    // Only once nothing has a time, not when a single day is empty
    const noTimes = ready && days.every((entry) => entry.count === 0)
    const hasOwn = day.slots.some((slot) => ownIds.has(slot.id))

    return (
        <FestPage motionKey={ready ? 'ready' : ''}>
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
            </Head>

            <section
                className={styles.top}
                data-hero
                style={{
                    '--p': BRIGHTNESS[Math.min(at, 2)],
                    '--d': at,
                    '--days': days.length,
                }}
            >
                <Sky className={styles.sky} sunClass={styles.sun} />
                <header className={`${styles.head} ${festStyles.opens}`}>
                    <h1>Schedule</h1>
                    <ul className={festStyles.facts}>
                        <li>{dateRange || 'Dates to be announced'}</li>
                        <li>IIT Patna, Bihta</li>
                        <li>
                            {today
                                ? `It is ${formatTime(now)} now`
                                : 'All times are Indian time'}
                        </li>
                    </ul>
                </header>
                <DayPicker
                    days={days}
                    selected={day}
                    ready={ready}
                    now={now}
                    ownIds={ownIds}
                    onSelect={setPicked}
                />
            </section>

            <div className={festStyles.dark}>
                {!noTimes && (
                    <section aria-labelledby="day-title" aria-busy={!ready}>
                        <div className={festStyles.headrow}>
                            <h2 id="day-title" className={festStyles.title}>
                                Day {day.number}
                                {day.key &&
                                    `, ${datePart(day, { weekday: 'long' })}`}
                            </h2>
                            <div
                                className={styles.chips}
                                role="group"
                                aria-label="Show"
                            >
                                {FILTERS.filter(
                                    ({ id }) => id !== 'own' || signedIn
                                ).map(({ id, name }) => (
                                    <button
                                        key={id}
                                        type="button"
                                        aria-pressed={shown === id}
                                        onClick={() => setFilter(id)}
                                    >
                                        {name}
                                    </button>
                                ))}
                            </div>
                        </div>
                        {provisional && (
                            <p className={`${festStyles.warn} ${styles.early}`}>
                                {failed
                                    ? 'We could not load the latest schedule. These times are from an earlier plan and can change.'
                                    : 'These times are not final. The final schedule will show here as soon as it is out.'}
                            </p>
                        )}
                        {ready && !signedIn && !provisional && (
                            <p className={styles.hint}>
                                <Link
                                    className={`${festStyles.link} ${festStyles.light}`}
                                    href={loginUrl('/schedule')}
                                >
                                    Sign in
                                </Link>{' '}
                                to see your own events in orange.
                            </p>
                        )}
                        {!ready ? (
                            <div className={styles.waiting} role="status">
                                <span className={festStyles.unseen}>
                                    Loading the schedule
                                </span>
                                <i />
                                <i />
                                <i />
                                <i />
                            </div>
                        ) : slots.length === 0 ? (
                            <div className={styles.none}>
                                <p>
                                    {day.count === 0
                                        ? 'The times for this day are not out yet.'
                                        : shown === 'own'
                                        ? 'You have not joined anything on this day.'
                                        : 'Nothing of this kind on this day.'}
                                </p>
                                {day.count === 0 ? (
                                    <Link
                                        className={festStyles.button}
                                        href="/events"
                                    >
                                        See all events
                                    </Link>
                                ) : (
                                    <button
                                        type="button"
                                        className={festStyles.button}
                                        onClick={() => setFilter('all')}
                                    >
                                        Show all events
                                    </button>
                                )}
                            </div>
                        ) : (
                            <>
                                <Planner
                                    key={`${day.number}-${shown}`}
                                    day={day}
                                    slots={slots}
                                    now={now}
                                    ownIds={ownIds}
                                    onOpen={setOpenSlot}
                                />
                                {untimed.length > 0 && (
                                    <div className={styles.untimed}>
                                        <h3>Time not fixed yet</h3>
                                        <ul>
                                            {untimed.map((slot) => (
                                                <li key={slot.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setOpenSlot(slot)
                                                        }
                                                    >
                                                        {slot.title}
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                <ul className={styles.key}>
                                    {(hasOwn
                                        ? [
                                              {
                                                  name: 'Your events',
                                                  colour: '#ffa31a',
                                              },
                                              ...KEY,
                                          ]
                                        : KEY
                                    ).map(({ name, colour }) => (
                                        <li key={name}>
                                            <i style={{ background: colour }} />
                                            {name}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </section>
                )}

                {ready && (
                    <>
                        <EventList
                            id="unslotted"
                            heading={
                                noTimes
                                    ? 'The times are not out yet'
                                    : 'Waiting for a time'
                            }
                            note={
                                noTimes
                                    ? 'We are still fixing the times and places. These events are confirmed.'
                                    : 'These events are confirmed. We are still fixing when they start.'
                            }
                            items={unslotted}
                        />
                        <EventList
                            id="online"
                            heading="Online events"
                            note={
                                online.some((item) => item.note)
                                    ? 'Enter from anywhere.'
                                    : 'Enter from anywhere. The dates will be announced.'
                            }
                            items={online}
                        />
                        <EventList
                            id="other-dates"
                            heading="On other dates"
                            items={otherDates}
                        />
                    </>
                )}

                <section className={styles.after}>
                    <div>
                        <h2>Find your way</h2>
                        <p>
                            See every place on the campus map. Times can change,
                            so look here again on the day.
                        </p>
                    </div>
                    <Link className={festStyles.button} href="/map">
                        Open the campus map
                    </Link>
                    <Link className={festStyles.button} href="/profile">
                        Go to my profile
                    </Link>
                </section>
            </div>

            <WhenNear height={260}>
                <SponsorsStrip />
            </WhenNear>

            {openSlot && (
                <EventCard
                    key={openSlot.id}
                    slot={openSlot}
                    day={day}
                    now={now}
                    ownIds={ownIds}
                    onClose={() => setOpenSlot(null)}
                />
            )}
        </FestPage>
    )
}
