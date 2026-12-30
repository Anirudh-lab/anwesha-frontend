import {
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react'
import dynamic from 'next/dynamic'
import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { ArrowRight } from 'lucide-react'
import { toast } from 'react-toastify'
import { AuthContext } from '../components/authContext'
import useNow from '../components/Fest/useNow'
import { FestPage, WhenNear, festStyles } from '../components/FestPage'
import Details, { collegeOf } from '../components/ProfilePage/Details'
import { FestDays, ShortSchedule } from '../components/ProfilePage/FestDays'
import Hero, { ActionButton, MessageCard } from '../components/ProfilePage/Hero'
import styles from '../components/ProfilePage/ProfilePage.module.css'
import describe from '../components/ProfilePage/describe'
import useTeam from '../components/ProfilePage/useTeam'
import useSchedule from '../components/Schedule/useSchedule'
import { api } from '../lib/api'
import { startPayment } from '../lib/atomPay'
import { payForOrder } from '../lib/orderPayment'
import { useFestCatalog } from '../lib/useFestCatalog'
import { useMyFest } from '../lib/useMyFest'

const Ticket = dynamic(() => import('../components/ProfilePage/Ticket'), {
    ssr: false,
})
const Workshops = dynamic(() => import('../components/ProfilePage/Workshops'), {
    ssr: false,
})

const HELP = [
    { name: 'Campus map', href: '/map' },
    { name: 'Fest schedule', href: '/schedule' },
    { name: 'Write to us', href: 'mailto:anwesha@iitp.ac.in' },
    { name: 'Call +91 87894 45978', href: 'tel:+918789445978' },
]

/** The signed-in person. A failed answer is told apart from one that is still on the way. */
function useMe(auth) {
    const { token, getUser } = auth
    const user = auth.state?.user || null
    const [failed, setFailed] = useState(false)
    // Reading the profile again can fail. What we already have stays on the screen.
    const last = useRef({ token: null, user: null })
    if (user) last.current = { token, user }
    const shown =
        user || (last.current.token === token ? last.current.user : null)

    const retry = useCallback(async () => {
        setFailed(false)
        if (!(await getUser())) setFailed(true)
    }, [getUser])

    const missing = Boolean(token) && !shown
    useEffect(() => {
        if (!missing) return undefined
        // The sign-in code asks by itself. Only ask again when nothing has come for a while.
        const timer = setTimeout(retry, 8000)
        return () => clearTimeout(timer)
    }, [missing, retry])

    return { user: shown, failed: failed && !shown, retry }
}

function Panel({ about, picture, className, busy, onRun, children }) {
    return (
        <div className={`${styles.panel} ${className}`}>
            <div className={styles.picture2} data-drift>
                {picture}
            </div>
            <p className={styles.label}>{about.label}</p>
            <h2>{about.name}</h2>
            <p>{about.note}</p>
            {about.action && (
                <div className={styles.act}>
                    <ActionButton
                        className={festStyles.button}
                        action={about.action}
                        busy={busy}
                        onRun={onRun}
                    />
                </div>
            )}
            {children}
        </div>
    )
}

export default function Profile() {
    const auth = useContext(AuthContext)
    const router = useRouter()
    const now = useNow(30000)
    const { user, failed, retry } = useMe(auth)
    const { me, registrations, ticket, loading, error, reload } = useMyFest({
        fresh: true,
    })
    const { days, dateRange, provisional, ready } = useSchedule()
    const { passesLive, stayOpen, loading: catalogLoading } = useFestCatalog()
    const leads = me?.memberships?.find(
        ({ role, form_type: type }) =>
            role === 'LEADER' && type === 'CONTINGENT'
    )
    const team = useTeam(leads?.form_id)
    const [busy, setBusy] = useState(false)
    // null: reading. Otherwise the field to start with, or '' for the first one.
    const [edit, setEdit] = useState(null)
    const busyRef = useRef(false)

    const known = Boolean(me && registrations)
    const view = useMemo(
        () =>
            user && known && !catalogLoading
                ? describe({
                      user,
                      me,
                      registrations,
                      ticket,
                      team,
                      days,
                      dateRange,
                      now,
                      passesLive,
                      stayLive: stayOpen,
                  })
                : null,
        [
            user,
            known,
            me,
            registrations,
            ticket,
            team,
            days,
            dateRange,
            now,
            passesLive,
            stayOpen,
            catalogLoading,
        ]
    )
    const ownIds = useMemo(
        () => new Set((registrations || []).map(({ id }) => id)),
        [registrations]
    )

    /** The buttons that do more than open a page. One at a time: a second press must not start a second payment. */
    const run = async (action) => {
        if (action.run === 'ticket') {
            document.getElementById('ticket')?.scrollIntoView()
            return
        }
        if (busyRef.current) return
        busyRef.current = true
        setBusy(true)
        try {
            if (action.run === 'upload') {
                const result = await api.get('/users/id-card/link')
                if (!result.ok) toast.error(result.message)
                else if (result.data.can_submit && result.data.link)
                    await router.push(result.data.link)
                else {
                    toast.info('We already have your ID cards.')
                    await reload()
                }
            } else if (action.run === 'order') {
                const result = await payForOrder(action.orderId)
                if (!result.ok) toast.error(result.message)
            } else if (action.run === 'event') {
                const { event } = action
                await startPayment({
                    domain: event.teamId ? 'TEAM_EVENT' : 'SOLO_EVENT',
                    referenceId: event.id,
                    teamId: event.teamId,
                    authHeaders: auth.getAuthHeaders(),
                })
            }
        } catch (problem) {
            toast.error(
                problem.message ||
                    'Could not open the payment. Please try again.'
            )
        } finally {
            busyRef.current = false
            setBusy(false)
        }
    }

    const locked = view
        ? view.locked
        : (me?.profile?.id_card_status || user?.id_card_status) === 'VERIFIED'

    // Other pages link here with ?edit=gender. Everything above the form must have its final height first.
    const settled = Boolean(user) && !loading && !catalogLoading && ready
    const wanted = router.isReady && settled ? router.query.edit : undefined
    useEffect(() => {
        if (wanted === undefined) return
        if (!locked) {
            setEdit(String(wanted))
        }
        const { edit: _, ...query } = router.query
        router.replace({ pathname: router.pathname, query }, undefined, {
            shallow: true,
            scroll: false,
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [wanted])

    // The ticket is not on the page yet when the browser looks for #ticket
    const ticketLink = view?.ticketLink || ''
    useEffect(() => {
        if (ticketLink && window.location.hash === '#ticket')
            document.getElementById('ticket')?.scrollIntoView()
    }, [ticketLink])

    const message = failed
        ? {
              title: 'We could not load your profile',
              text: 'Check your internet connection and try again.',
              onRetry: retry,
          }
        : user && !loading && !known
        ? {
              title: 'We could not load your pass',
              text: error || 'Something went wrong. Please try again.',
              onRetry: reload,
          }
        : { title: 'One moment', text: 'We are getting your pass and events.' }

    return (
        <FestPage
            motionKey={
                view
                    ? [Boolean(ticketLink), Boolean(view.team), ready].join()
                    : ''
            }
        >
            <Head>
                <title>Your profile | Anwesha 2027</title>
                <meta
                    name="description"
                    content="Your pass, ticket and events at Anwesha 2027."
                />
                <meta name="robots" content="noindex" />
            </Head>

            <Hero
                user={user}
                college={collegeOf(user)}
                view={view}
                busy={busy}
                onRun={run}
            >
                <MessageCard {...message} />
            </Hero>

            {user && (
                <div className={festStyles.dark}>
                    {view && (
                        <>
                            {ticketLink && (
                                <section
                                    id="ticket"
                                    className={styles.anchor}
                                    aria-labelledby="ticket-title"
                                >
                                    <div className={festStyles.headrow}>
                                        <h2
                                            id="ticket-title"
                                            className={festStyles.title}
                                        >
                                            Your ticket
                                        </h2>
                                    </div>
                                    <WhenNear height={300}>
                                        <Ticket link={ticketLink} />
                                    </WhenNear>
                                </section>
                            )}
                            <FestDays
                                view={view}
                                now={now}
                                busy={busy}
                                onRun={run}
                            />
                            <Workshops />
                            {ready && (
                                <ShortSchedule
                                    days={days}
                                    now={now}
                                    ownIds={ownIds}
                                    provisional={provisional}
                                    offTicket={view.offTicket}
                                />
                            )}
                            <section
                                className={`${styles.pair} ${
                                    view.team ? '' : styles.one
                                }`}
                                aria-label="Team and accommodation"
                                data-rise
                            >
                                {view.team && (
                                    <Panel
                                        about={view.team}
                                        className={styles.team}
                                        picture={
                                            <Image
                                                src="/home27/hero/passes-crowd.webp"
                                                alt=""
                                                width={1741}
                                                height={1633}
                                                sizes="330px"
                                            />
                                        }
                                    />
                                )}
                                <Panel
                                    about={{
                                        label: 'Accommodation',
                                        ...view.stay,
                                    }}
                                    className={styles.stay}
                                    picture={
                                        <Image
                                            src="/home27/stay/layer-room.webp"
                                            alt=""
                                            width={746}
                                            height={704}
                                            sizes="300px"
                                        />
                                    }
                                />
                            </section>
                        </>
                    )}
                    <section className={styles.last}>
                        <Details
                            user={user}
                            locked={locked}
                            idText={view?.idText}
                            edit={edit}
                            onEdit={setEdit}
                            onSaved={auth.getUser}
                            onLogout={() => auth.logout()}
                        />
                        <nav
                            className={styles.help}
                            aria-labelledby="help-title"
                        >
                            <h2 id="help-title" className={styles.small}>
                                Need help?
                            </h2>
                            <ul>
                                {HELP.map(({ name, href }) => (
                                    <li key={href}>
                                        <Link href={href}>
                                            {name}
                                            <ArrowRight
                                                size={20}
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    </section>
                </div>
            )}
        </FestPage>
    )
}
