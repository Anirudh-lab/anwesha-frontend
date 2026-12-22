import React, { useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { formatINR } from '../../../lib/fest'
import { useFestCatalog } from '../../../lib/useFestCatalog'
import styles from './FestPassesSection.module.css'

const PODIUM_TIERS = [
    {
        tier: 'day3',
        number: '1',
        title: 'One day',
        description: 'Day 3, the finale.',
        podiumClass: styles.podiumOne,
    },
    {
        tier: '2day',
        number: '2',
        title: 'Two days',
        description: 'Day 3, plus Day 1 or Day 2.',
        podiumClass: styles.podiumTwo,
    },
    {
        tier: '3day',
        number: '3',
        title: 'All three days',
        description: 'Day 1, Day 2 and Day 3. The whole fest, start to finish.',
        extra: 'Travelling in? Add a stay on campus with your pass.',
        podiumClass: styles.podiumThree,
    },
]

const FOOTLIGHTS = Array.from({ length: 12 }, (_, i) => i)

// Subtle warm gold dust motes floating inside the theater spotlight
const STAGE_MOTES = [
    { left: '28%', top: '34%', size: 3, dur: 4.8, delay: 0.2 },
    { left: '38%', top: '58%', size: 4, dur: 5.6, delay: 0.8 },
    { left: '46%', top: '28%', size: 3, dur: 5.1, delay: 0.4 },
    { left: '53%', top: '62%', size: 4, dur: 6.0, delay: 1.1 },
    { left: '61%', top: '36%', size: 3, dur: 4.9, delay: 0.6 },
    { left: '69%', top: '52%', size: 4, dur: 5.4, delay: 1.4 },
]

/**
 * Fest Passes theater stage section with GSAP ScrollTrigger curtain reveal,
 * staggered 1/2/3 podium entrance (when live) or spotlighted PASSES DROP SOON (when not live),
 * and Framer Motion tactile card/button interactions.
 */
export default function FestPassesSection() {
    const sectionRef = useRef(null)
    const reduceMotion = useReducedMotion()
    const { loading, passesLive, passes } = useFestCatalog()

    const priceByTier = new Map(
        (Array.isArray(passes) ? passes : []).map((p) => [p.tier, p.price])
    )

    useEffect(() => {
        if (reduceMotion || !sectionRef.current || loading) return
        gsap.registerPlugin(ScrollTrigger)

        const isMobile = window.matchMedia('(max-width: 768px)').matches
        let hasPlayed = false

        const ctx = gsap.context(() => {
            ScrollTrigger.refresh()

            const playReveal = () => {
                if (hasPlayed) return
                hasPlayed = true

                const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

                // 1. Curtains sweep in slightly and part smoothly from center
                tl.fromTo(
                    '[data-curtain-left]',
                    { xPercent: 0 },
                    { xPercent: isMobile ? -86 : -82, duration: 1.25, ease: 'power3.inOut' },
                    0
                )
                    .fromTo(
                        '[data-curtain-right]',
                        { xPercent: 0 },
                        { xPercent: isMobile ? 86 : 82, duration: 1.25, ease: 'power3.inOut' },
                        0
                    )
                    .from(
                        '[data-valance]',
                        { y: -10, opacity: 0.4, duration: 0.7 },
                        0.1
                    )
                    .from(
                        '[data-passes-header]',
                        { y: 22, opacity: 0, duration: 0.7 },
                        0.35
                    )

                if (passesLive) {
                    tl.from(
                        '[data-live-beam]',
                        { opacity: 0, scaleY: 0.78, transformOrigin: 'top center', duration: 0.8, stagger: 0.12 },
                        0.3
                    )
                        .from(
                            '[data-podium-col]',
                            { y: 32, opacity: 0, duration: 0.7, stagger: 0.14 },
                            0.4
                        )
                        .from(
                            '[data-podium-num]',
                            { y: 24, opacity: 0, duration: 0.6, stagger: 0.14, ease: 'back.out(1.2)' },
                            0.48
                        )
                } else {
                    tl.from(
                        '[data-notlive-spot]',
                        { opacity: 0.2, scale: 0.8, duration: 0.9 },
                        0.28
                    ).from(
                        '[data-drop-soon]',
                        { y: 28, scale: 0.94, opacity: 0, duration: 0.8 },
                        0.4
                    )
                }

                tl.from(
                    '[data-footlight]',
                    { opacity: 0.25, scale: 0.7, duration: 0.35, stagger: 0.03 },
                    0.5
                ).from(
                    '[data-passes-bottom]',
                    { y: 14, opacity: 0, duration: 0.55 },
                    0.65
                )
            }

            // Ambient golden dust motes
            gsap.utils.toArray('[data-stage-mote]').forEach((mote, i) => {
                const cfg = STAGE_MOTES[i] || { dur: 5, delay: 0 }
                gsap.fromTo(
                    mote,
                    { y: 10, opacity: 0.15 },
                    {
                        y: -22,
                        opacity: 0.72,
                        duration: cfg.dur,
                        delay: cfg.delay,
                        repeat: -1,
                        yoyo: true,
                        ease: 'sine.inOut',
                    }
                )
            })

            // Subtle scroll-linked stage depth
            gsap.to('[data-stage-beams]', {
                yPercent: isMobile ? -3 : -6,
                ease: 'none',
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true,
                },
            })

            // Reliable IntersectionObserver trigger (never gets stuck blank on scroll)
            const rect = sectionRef.current.getBoundingClientRect()
            if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
                playReveal()
                return
            }

            const observer = new IntersectionObserver(
                (entries) => {
                    if (entries.some((entry) => entry.isIntersecting)) {
                        playReveal()
                        observer.disconnect()
                    }
                },
                { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
            )
            observer.observe(sectionRef.current)

            return () => observer.disconnect()
        }, sectionRef)

        return () => ctx.revert()
    }, [reduceMotion, loading, passesLive])

    return (
        <section
            ref={sectionRef}
            id="fest-passes"
            className={styles.section}
            aria-labelledby="fest-passes-heading"
        >
            {/* Theater red velvet side curtains & gold-trimmed top valance */}
            <div className={styles.curtainLeft} data-curtain-left aria-hidden="true" />
            <div className={styles.curtainRight} data-curtain-right aria-hidden="true" />
            <div className={styles.valance} data-valance aria-hidden="true">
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
                <div className={styles.liveSpotlights} data-stage-beams aria-hidden="true">
                    <span className={`${styles.beam} ${styles.beamAmber}`} data-live-beam />
                    <span className={`${styles.beam} ${styles.beamMagenta}`} data-live-beam />
                    <span className={`${styles.beam} ${styles.beamBlue}`} data-live-beam />
                </div>
            ) : (
                <div className={styles.notLiveCurtainBg} data-stage-beams aria-hidden="true">
                    <div className={styles.notLiveSpotlight} data-notlive-spot />
                </div>
            )}

            {/* Subtle warm stage dust motes */}
            {!reduceMotion && (
                <div className={styles.motesLayer} aria-hidden="true">
                    {STAGE_MOTES.map((mote, idx) => (
                        <span
                            key={idx}
                            data-stage-mote
                            className={styles.stageMote}
                            style={{
                                left: mote.left,
                                top: mote.top,
                                width: `${mote.size}px`,
                                height: `${mote.size}px`,
                            }}
                        />
                    ))}
                </div>
            )}

            <div className={styles.inner}>
                <header className={styles.header} data-passes-header>
                    <h2 id="fest-passes-heading" className={styles.heading}>
                        FEST PASSES
                    </h2>
                    <p className={styles.subtitle}>
                        THREE DAYS OF ANWESHA, YOUR PICK
                    </p>
                </header>

                {loading ? (
                    <div className={styles.loadingStage} aria-live="polite">
                        <span className={styles.loadingText}>Checking fest passes…</span>
                    </div>
                ) : passesLive ? (
                    <div className={styles.podiumsStage}>
                        {PODIUM_TIERS.map((item) => {
                            const rawPrice = priceByTier.get(item.tier)
                            const priceLabel =
                                Number.isFinite(Number(rawPrice))
                                    ? formatINR(Number(rawPrice))
                                    : 'View Price'

                            return (
                                <motion.div
                                    key={item.tier}
                                    data-podium-col
                                    className={`${styles.podiumCol} ${item.podiumClass}`}
                                    whileHover={reduceMotion ? undefined : { y: -6 }}
                                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                                >
                                    <span
                                        className={styles.podiumNumber}
                                        data-podium-num
                                        aria-hidden="true"
                                    >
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
                                            <motion.div
                                                whileHover={reduceMotion ? undefined : { scale: 1.05 }}
                                                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                                            >
                                                <Link
                                                    href={`/anweshapass?tier=${item.tier}#passes`}
                                                    className={styles.pillBtn}
                                                >
                                                    GET PASS
                                                </Link>
                                            </motion.div>
                                        </div>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                ) : (
                    <div className={styles.dropSoonStage} data-drop-soon>
                        <p className={styles.dropSoonTitle}>
                            PASSES
                            <br />
                            DROP SOON
                        </p>
                    </div>
                )}
            </div>

            {/* Stage floor plinth with glowing footlights */}
            <div className={styles.stageFloor} aria-hidden="true">
                <div className={styles.footlightsRow}>
                    {FOOTLIGHTS.map((idx) => (
                        <span key={idx} className={styles.footlight} data-footlight />
                    ))}
                </div>
            </div>

            {!loading && !passesLive && (
                <p className={styles.dropSoonSubnote} data-passes-bottom>
                    Choose 1, 2 or all 3 days. Every pass includes Day 3.
                </p>
            )}

            {/* Bottom contingent / group registration bar */}
            <div className={styles.bottomBar} data-passes-bottom>
                <div className={styles.bottomCopy}>
                    <h3 className={styles.bottomHeading}>Coming with your college?</h3>
                    <p className={styles.bottomText}>
                        One leader signs everyone up, picks passes and stays, and pays
                        through a private link.
                    </p>
                </div>
                <motion.div
                    whileHover={reduceMotion ? undefined : { scale: 1.04 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                >
                    <Link href="/anweshapass#teams" className={styles.pillBtnLarge}>
                        REGISTER A GROUP
                    </Link>
                </motion.div>
            </div>
        </section>
    )
}
