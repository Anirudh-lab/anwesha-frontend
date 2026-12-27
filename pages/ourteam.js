import Head from 'next/head'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import styles from '../styles/ourteam.module.css'
import {
    fetchTeamSectionsFromSheet,
    getDriveImageCandidates,
} from '../lib/teamSheet'

const isValidHttpUrl = (url) =>
    typeof url === 'string' && /^https?:\/\//i.test(url.trim())

const isValidEmail = (email) =>
    typeof email === 'string' &&
    email.trim().length > 0 &&
    email.trim().toLowerCase() !== 'user@example.com'

// Pure image-framing hint by Google Drive asset ID when an uploaded photo is
// wide-screen with white screenshot borders and an off-center subject.
const IMAGE_FRAMING_BY_ID = {
    '14_KebKBJHbO58IFmMIhO53Zt_gWTnDRK': {
        objectPosition: '10% 50%',
        transform: 'scale(1.44)',
        transformOrigin: '24% 46%',
    },
}

const getImageFramingStyle = (src) => {
    if (typeof src !== 'string') return undefined
    for (const [id, style] of Object.entries(IMAGE_FRAMING_BY_ID)) {
        if (src.includes(id)) return style
    }
    return undefined
}

function TeamMemberCard({ item, priority = false }) {
    const [flipped, setFlipped] = useState(false)
    const candidates = useMemo(() => getDriveImageCandidates(item.image), [item.image])
    const [candidateIndex, setCandidateIndex] = useState(0)

    useEffect(() => {
        setCandidateIndex(0)
    }, [candidates])

    const imgSrc = candidates[candidateIndex] || '/ourteam/member-placeholder.png'

    const mailHref = isValidEmail(item.email) ? `mailto:${item.email.trim()}` : null
    const linkedinHref = isValidHttpUrl(item.linkedin) ? item.linkedin.trim() : null
    const instagramHref = isValidHttpUrl(item.instagram) ? item.instagram.trim() : null
    const photoStyle = getImageFramingStyle(imgSrc)

    const socialItems = [
        mailHref && {
            key: 'mail',
            href: mailHref,
            icon: '/ourteam/icon-mail.svg',
            label: `Email ${item.name}`,
            external: false,
        },
        linkedinHref && {
            key: 'linkedin',
            href: linkedinHref,
            icon: '/ourteam/icon-linkedin.svg',
            label: `${item.name} on LinkedIn`,
            external: true,
        },
        instagramHref && {
            key: 'instagram',
            href: instagramHref,
            icon: '/ourteam/icon-instagram.svg',
            label: `${item.name} on Instagram`,
            external: true,
        },
    ].filter(Boolean)

    return (
        <div className={styles.memberCard}>
            <div
                className={`${styles.cardMediaWrap} ${flipped ? styles.cardMediaWrapFlipped : ''}`}
                onClick={() => setFlipped((prev) => !prev)}
                role="button"
                tabIndex={0}
                aria-label={`${item.name} contact links`}
                onKeyDown={(e) => {
                    if (
                        e.target === e.currentTarget &&
                        (e.key === 'Enter' || e.key === ' ')
                    ) {
                        e.preventDefault()
                        setFlipped((prev) => !prev)
                    }
                }}
            >
                <div className={styles.flipInner}>
                    <div className={styles.flipFront}>
                        <img
                            src={imgSrc}
                            alt={item.name}
                            className={styles.memberPhoto}
                            style={photoStyle}
                            loading={priority ? 'eager' : 'lazy'}
                            fetchPriority={priority ? 'high' : undefined}
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={() => {
                                setCandidateIndex((prev) =>
                                    prev + 1 < candidates.length ? prev + 1 : prev
                                )
                            }}
                        />
                        <div className={styles.photoScrim} aria-hidden="true" />
                    </div>
                    <div className={styles.flipBack}>
                        <img
                            src="/ourteam/card-mandala.jpg"
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            decoding="async"
                            className={styles.mandalaBg}
                        />
                        {socialItems.length > 0 && (
                            <div
                                className={styles.socialRow}
                                onClick={(e) => e.stopPropagation()}
                            >
                                {socialItems.map((social, idx) => (
                                    <React.Fragment key={social.key}>
                                        {idx > 0 && <span className={styles.socialDivider} aria-hidden="true" />}
                                        <a
                                            href={social.href}
                                            aria-label={social.label}
                                            className={styles.socialLink}
                                            onClick={(e) => e.stopPropagation()}
                                            {...(social.external
                                                ? { target: '_blank', rel: 'noopener noreferrer' }
                                                : {})}
                                        >
                                            <img
                                                src={social.icon}
                                                alt=""
                                                aria-hidden="true"
                                                className={styles.socialIconImg}
                                            />
                                        </a>
                                    </React.Fragment>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className={styles.memberMeta}>
                <p className={styles.memberName}>{item.name?.trim()}</p>
            </div>
        </div>
    )
}

function CommitteeSection({ data, titleLine1, titleLine2, isFirst = false }) {
    if (!data || data.length === 0) return null

    return (
        <section className={styles.committeeBlock}>
            <div className={styles.headingRow}>
                <div className={styles.headingFlourish} aria-hidden="true">
                    <img
                        src="/ourteam/heading-flourish.png"
                        alt=""
                        className={styles.headingFlourishImg}
                    />
                </div>

                <h2 className={styles.headingText}>
                    {titleLine1}
                    {titleLine2 ? (
                        <>
                            <br />
                            {titleLine2}
                        </>
                    ) : null}
                </h2>

                <div
                    className={`${styles.headingFlourish} ${styles.headingFlourishRight}`}
                    aria-hidden="true"
                >
                    <img
                        src="/ourteam/heading-flourish.png"
                        alt=""
                        className={styles.headingFlourishImg}
                    />
                </div>
            </div>

            <div className={styles.cardsGrid}>
                {data.map((item, index) => (
                    <TeamMemberCard
                        key={`${item.name}-${item.image}-${index}`}
                        item={item}
                        priority={isFirst && index < 6}
                    />
                ))}
            </div>
        </section>
    )
}

const TEAM_CACHE_KEY = 'anwesha_team_sections_v1'
let memoryCachedSections = null

function readCachedTeamSections() {
    if (Array.isArray(memoryCachedSections) && memoryCachedSections.length > 0) {
        return memoryCachedSections
    }
    if (typeof window === 'undefined') return null
    try {
        const raw = window.sessionStorage.getItem(TEAM_CACHE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed) && parsed.length > 0) {
            memoryCachedSections = parsed
            return parsed
        }
    } catch {
        // Ignore storage errors
    }
    return null
}

function writeCachedTeamSections(sections) {
    if (!Array.isArray(sections) || sections.length === 0) return
    memoryCachedSections = sections
    if (typeof window === 'undefined') return
    try {
        window.sessionStorage.setItem(TEAM_CACHE_KEY, JSON.stringify(sections))
    } catch {
        // Ignore storage errors
    }
}

export async function getStaticProps() {
    try {
        const initialSections = await fetchTeamSectionsFromSheet({
            timeoutMs: 3500,
            retries: 0,
            allowApiFallback: false,
        })
        return {
            props: { initialSections },
            revalidate: 60,
        }
    } catch (error) {
        console.warn('Skipping SSR team sheet prefill:', error?.message || error)
        return {
            props: { initialSections: [] },
            revalidate: 60,
        }
    }
}

export default function Ourteam({ initialSections = [] }) {
    const [sections, setSections] = useState(initialSections)
    const [loading, setLoading] = useState(initialSections.length === 0)
    const [loadError, setLoadError] = useState(false)

    const loadTeam = useCallback(async (hasExistingData) => {
        if (!hasExistingData) {
            setLoading(true)
            setLoadError(false)
        }
        try {
            const freshSections = await fetchTeamSectionsFromSheet({
                timeoutMs: 15000,
                retries: 2,
                allowApiFallback: true,
                forceFresh: true,
            })
            if (freshSections.length > 0) {
                setSections(freshSections)
                writeCachedTeamSections(freshSections)
                setLoadError(false)
            } else if (!hasExistingData) {
                setLoadError(true)
            }
        } catch (error) {
            console.warn('Live team sheet refresh failed:', error?.message || error)
            if (!hasExistingData) {
                setLoadError(true)
            }
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        let active = true
        let hasExisting = initialSections.length > 0

        if (hasExisting) {
            writeCachedTeamSections(initialSections)
        } else {
            const cached = readCachedTeamSections()
            if (cached && cached.length > 0) {
                setSections(cached)
                setLoading(false)
                hasExisting = true
            }
        }

        const run = async () => {
            if (!active) return
            await loadTeam(hasExisting)
        }
        run()
        return () => {
            active = false
        }
    }, [initialSections, loadTeam])
    return (
        <div className={styles.parentContainer}>
            <Head>
                <title>Team - Anwesha 2027</title>
                <meta name="description" content="Team - Anwesha 2027, IIT Patna" />
                <link rel="preconnect" href="https://lh3.googleusercontent.com" />
                <link rel="dns-prefetch" href="https://lh3.googleusercontent.com" />
            </Head>

            <div className={styles.skyBackdrop} aria-hidden="true">
                <img
                    src="/ourteam/wave-bg.jpg"
                    alt=""
                    decoding="async"
                    className={styles.skyImg}
                />
            </div>

            <section className={styles.heroSection}>
                <motion.div
                    className={styles.heroContent}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                >
                    <h1 className="sr-only">
                        Team Anwesha&apos;26 — From the ordinary to the extraordinary
                    </h1>
                    <img
                        src="/ourteam/team-title.png"
                        alt=""
                        aria-hidden="true"
                        className={styles.heroTitleImg}
                    />
                </motion.div>
            </section>

            <div className={styles.teamsSection}>
                <div className={styles.committeesStack}>
                    {loading && sections.length === 0 && (
                        <p className={styles.statusText}>Loading team members...</p>
                    )}
                    {!loading && loadError && sections.length === 0 && (
                        <div className={styles.statusBox}>
                            <p className={styles.statusText}>
                                Unable to load team members right now.
                            </p>
                            <button
                                type="button"
                                className={styles.retryBtn}
                                onClick={() => loadTeam(false)}
                            >
                                Retry
                            </button>
                        </div>
                    )}
                    {sections.map((committee, sectionIdx) => (
                        <CommitteeSection
                            key={committee.key}
                            data={committee.members}
                            titleLine1={committee.titleLine1}
                            titleLine2={committee.titleLine2}
                            isFirst={sectionIdx === 0}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}
