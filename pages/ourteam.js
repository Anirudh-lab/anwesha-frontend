import Head from 'next/head'
import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import styles from '../styles/ourteam.module.css'
import { fetchTeamSectionsFromSheet } from '../lib/teamSheet'

const LANTERNS = [
    { id: 1, src: '/ourteam/lantern-1.svg', className: styles.lantern1, delay: 0.05, floatY: -10, duration: 4.6 },
    { id: 2, src: '/ourteam/lantern-2.svg', className: styles.lantern2, delay: 0.18, floatY: -8, duration: 5.2 },
    { id: 3, src: '/ourteam/lantern-3.svg', className: styles.lantern3, delay: 0.1, floatY: -12, duration: 4.9 },
    { id: 4, src: '/ourteam/lantern-4.svg', className: styles.lantern4, delay: 0.28, floatY: -7, duration: 4.2 },
    { id: 5, src: '/ourteam/lantern-5.svg', className: styles.lantern5, delay: 0.22, floatY: -6, duration: 4.8 },
    { id: 6, src: '/ourteam/lantern-6.svg', className: styles.lantern6, delay: 0.32, floatY: -7, duration: 5.0 },
    { id: 7, src: '/ourteam/lantern-7.svg', className: styles.lantern7, delay: 0.14, floatY: -8, duration: 4.4 },
]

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

function TeamMemberCard({ item, defaultRole }) {
    const [flipped, setFlipped] = useState(false)
    const [imgSrc, setImgSrc] = useState(item.image || '/ourteam/member-placeholder.png')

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
                            onError={() => {
                                if (imgSrc !== '/ourteam/member-placeholder.png') {
                                    setImgSrc('/ourteam/member-placeholder.png')
                                }
                            }}
                        />
                        <div className={styles.photoScrim} aria-hidden="true" />
                    </div>
                    <div className={styles.flipBack}>
                        <img
                            src="/ourteam/card-mandala.png"
                            alt=""
                            aria-hidden="true"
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
                <p className={styles.memberRole}>{item.role || defaultRole}</p>
            </div>
        </div>
    )
}

function CommitteeSection({ data, titleLine1, titleLine2, defaultRole }) {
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
                        defaultRole={defaultRole}
                    />
                ))}
            </div>
        </section>
    )
}

export async function getStaticProps() {
    try {
        const initialSections = await fetchTeamSectionsFromSheet()
        return {
            props: { initialSections },
            revalidate: 60,
        }
    } catch (error) {
        console.error('Failed to fetch team data from Google Sheet:', error)
        return {
            props: { initialSections: [] },
            revalidate: 60,
        }
    }
}

export default function Ourteam({ initialSections = [] }) {
    const [sections, setSections] = useState(initialSections)

    useEffect(() => {
        let active = true
        fetchTeamSectionsFromSheet()
            .then((freshSections) => {
                if (active && freshSections.length > 0) {
                    setSections(freshSections)
                }
            })
            .catch((error) => {
                console.error('Live team sheet refresh failed:', error)
            })
        return () => {
            active = false
        }
    }, [])
    return (
        <div className={styles.parentContainer}>
            <Head>
                <title>Team - Anwesha 2027</title>
                <meta name="description" content="Team - Anwesha 2027, IIT Patna" />
            </Head>

            <section className={styles.heroSection}>
                <img
                    src="/ourteam/hero-bg.png"
                    alt=""
                    aria-hidden="true"
                    className={styles.heroBg}
                />

                <div className={styles.heroContent}>
                    <h1 className="sr-only">Team Anwesha&apos;26</h1>
                    <p className={styles.heroSubTitle} aria-hidden="true">
                        Team
                    </p>
                    <p className={styles.heroMainTitle} aria-hidden="true">
                        Anwesha’26
                    </p>
                </div>

                <div className={styles.lanternLayer} aria-hidden="true">
                    {LANTERNS.map((lantern) => (
                        <motion.div
                            key={lantern.id}
                            className={`${styles.lantern} ${lantern.className}`}
                            initial={{ opacity: 0, y: 120 }}
                            animate={{
                                opacity: 1,
                                y: [0, lantern.floatY, 0],
                            }}
                            transition={{
                                opacity: {
                                    duration: 1.02,
                                    delay: lantern.delay,
                                    ease: [0.22, 1, 0.36, 1],
                                },
                                y: {
                                    duration: lantern.duration,
                                    delay: lantern.delay,
                                    repeat: Infinity,
                                    repeatType: 'mirror',
                                    ease: 'easeInOut',
                                },
                            }}
                        >
                            <img
                                src={lantern.src}
                                alt=""
                                className={styles.lanternImg}
                            />
                        </motion.div>
                    ))}
                </div>

                <div className={styles.heroFadeBottom} aria-hidden="true" />
            </section>

            <div className={styles.teamsSection}>
                <div className={styles.cosmicBackdrop} aria-hidden="true">
                    <div className={`${styles.cosmicTile} ${styles.cosmicTileTop}`}>
                        <img src="/ourteam/cosmic-bg.png" alt="" className={styles.cosmicImg} />
                    </div>
                    <div className={`${styles.cosmicTile} ${styles.cosmicTileMid}`}>
                        <img src="/ourteam/cosmic-bg.png" alt="" className={styles.cosmicImg} />
                    </div>
                    <div className={`${styles.cosmicTile} ${styles.cosmicTileLow}`}>
                        <img src="/ourteam/cosmic-bg.png" alt="" className={styles.cosmicImg} />
                    </div>
                    <div className={`${styles.cosmicTile} ${styles.cosmicTileDeep}`}>
                        <img src="/ourteam/cosmic-bg.png" alt="" className={styles.cosmicImg} />
                    </div>
                </div>

                <div className={styles.committeesStack}>
                    {sections.map((committee) => (
                        <CommitteeSection
                            key={committee.key}
                            data={committee.members}
                            titleLine1={committee.titleLine1}
                            titleLine2={committee.titleLine2}
                            defaultRole={committee.defaultRole}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}
