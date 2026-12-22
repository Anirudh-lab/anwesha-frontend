import React from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { formatINR } from '../../../lib/fest'
import { useFestCatalog } from '../../../lib/useFestCatalog'
import styles from './FestPassesSection.module.css'

const PODIUM_TIERS = [
    {
        tier: 'day3',
        number: '1',
        title: 'One day',
        description: 'Day 3, the finale.',
        spotlightClass: styles.spotAmber,
        podiumClass: styles.podiumOne,
    },
    {
        tier: '2day',
        number: '2',
        title: 'Two days',
        description: 'Day 3, plus Day 1 or Day 2.',
        spotlightClass: styles.spotMagenta,
        podiumClass: styles.podiumTwo,
    },
    {
        tier: '3day',
        number: '3',
        title: 'All three days',
        description: 'Day 1, Day 2 and Day 3. The whole fest, start to finish.',
        extra: 'Travelling in? Add a stay on campus with your pass.',
        spotlightClass: styles.spotBlue,
        podiumClass: styles.podiumThree,
    },
]

const FOOTLIGHTS = Array.from({ length: 12 }, (_, i) => i)

/**
 * Fest Passes section matching the Figma theater stage design:
 * - State 1 (passesLive === true): 3 colored spotlights + 1 / 2 / 3 ascending podiums + GET PASS
 * - State 2 (passesLive === false): red stage curtain + dramatic "PASSES DROP SOON" gold typography
 * Preserves live useFestCatalog() pricing, pass availability, and contingent registration links.
 */
export default function FestPassesSection() {
    const reduceMotion = useReducedMotion()
    const { loading, passesLive, passes } = useFestCatalog()

    const priceByTier = new Map(
        (Array.isArray(passes) ? passes : []).map((p) => [p.tier, p.price])
    )

    const reveal = (delay = 0) =>
        reduceMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 20 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.2 },
                  transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
              }

    return (
        <section
            id="fest-passes"
            className={styles.section}
            aria-labelledby="fest-passes-heading"
        >
            {/* Theater red velvet side curtains & gold-trimmed top valance */}
            <div className={styles.curtainLeft} aria-hidden="true" />
            <div className={styles.curtainRight} aria-hidden="true" />
            <div className={styles.valance} aria-hidden="true">
                <svg viewBox="0 0 1440 76" preserveAspectRatio="none" className={styles.valanceSvg}>
                    <path
                        d="M0,0 L1440,0 L1440,28 Q1320,72 1200,28 Q1080,72 960,28 Q840,72 720,28 Q600,72 480,28 Q360,72 240,28 Q120,72 0,28 Z"
                        fill="#32090e"
                    />
                    <path
                        d="M0,28 Q120,72 240,28 Q360,72 480,28 Q600,72 720,28 Q840,72 960,28 Q1080,72 1200,28 Q1320,72 1440,28"
                        fill="none"
                        stroke="#d8a948"
                        strokeWidth="2.5"
                    />
                </svg>
            </div>

            {passesLive ? (
                /* 3-spotlight live stage backdrop */
                <div className={styles.liveSpotlights} aria-hidden="true">
                    <span className={`${styles.beam} ${styles.beamAmber}`} />
                    <span className={`${styles.beam} ${styles.beamMagenta}`} />
                    <span className={`${styles.beam} ${styles.beamBlue}`} />
                </div>
            ) : (
                /* Red curtain backdrop + warm center spotlight for "PASSES DROP SOON" */
                <div className={styles.notLiveCurtainBg} aria-hidden="true">
                    <div className={styles.notLiveSpotlight} />
                </div>
            )}

            <div className={styles.inner}>
                <motion.header className={styles.header} {...reveal(0)}>
                    <h2 id="fest-passes-heading" className={styles.heading}>
                        FEST PASSES
                    </h2>
                    <p className={styles.subtitle}>
                        THREE DAYS OF ANWESHA, YOUR PICK
                    </p>
                </motion.header>

                {loading ? (
                    <div className={styles.loadingStage} aria-live="polite">
                        <span className={styles.loadingText}>Checking fest passes…</span>
                    </div>
                ) : passesLive ? (
                    /* LIVE STATE: 1 · 2 · 3 Ascending Podiums */
                    <div className={styles.podiumsStage}>
                        {PODIUM_TIERS.map((item, idx) => {
                            const rawPrice = priceByTier.get(item.tier)
                            const priceLabel =
                                Number.isFinite(Number(rawPrice))
                                    ? formatINR(Number(rawPrice))
                                    : 'View Price'

                            return (
                                <motion.div
                                    key={item.tier}
                                    className={`${styles.podiumCol} ${item.podiumClass}`}
                                    {...reveal(0.08 * idx)}
                                >
                                    <span className={styles.podiumNumber} aria-hidden="true">
                                        {item.number}
                                    </span>
                                    <div className={styles.podiumBlock}>
                                        <div className={styles.podiumTopRim} aria-hidden="true" />
                                        <div className={styles.podiumBody}>
                                            <h3 className={styles.podiumTitle}>{item.title}</h3>
                                            <p className={styles.podiumDesc}>{item.description}</p>
                                            {item.extra && (
                                                <p className={styles.podiumExtra}>{item.extra}</p>
                                            )}
                                        </div>
                                        <div className={styles.podiumFooter}>
                                            <span className={styles.podiumPrice}>{priceLabel}</span>
                                            <Link
                                                href={`/anweshapass?tier=${item.tier}#passes`}
                                                className={styles.pillBtn}
                                            >
                                                GET PASS
                                            </Link>
                                        </div>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                ) : (
                    /* NOT LIVE STATE: Dramatic gold "PASSES DROP SOON" */
                    <motion.div className={styles.dropSoonStage} {...reveal(0.08)}>
                        <p className={styles.dropSoonTitle}>
                            PASSES
                            <br />
                            DROP SOON
                        </p>
                    </motion.div>
                )}
            </div>

            {/* Stage floor plinth with glowing footlights */}
            <div className={styles.stageFloor} aria-hidden="true">
                <div className={styles.footlightsRow}>
                    {FOOTLIGHTS.map((idx) => (
                        <span key={idx} className={styles.footlight} />
                    ))}
                </div>
            </div>

            {!loading && !passesLive && (
                <p className={styles.dropSoonSubnote}>
                    Choose 1, 2 or all 3 days. Every pass includes Day 3.
                </p>
            )}

            {/* Bottom contingent / group registration bar */}
            <div className={styles.bottomBar}>
                <div className={styles.bottomCopy}>
                    <h3 className={styles.bottomHeading}>Coming with your college?</h3>
                    <p className={styles.bottomText}>
                        One leader signs everyone up, picks passes and stays, and pays
                        through a private link.
                    </p>
                </div>
                <Link href="/anweshapass#teams" className={styles.pillBtnLarge}>
                    REGISTER A GROUP
                </Link>
            </div>
        </section>
    )
}
