import React, { useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { MapPin, ShieldCheck, Ticket, Users } from 'lucide-react'
import { formatINR } from '../../../lib/fest'
import { useFestCatalog } from '../../../lib/useFestCatalog'
import styles from './StayOnCampus.module.css'

const FEATURES = [
    {
        icon: Ticket,
        title: 'Book with your pass',
        text: 'Or add it later if you already have one.',
    },
    {
        icon: Users,
        title: 'Separate hostels',
        text: 'Allotted by the gender on your profile.',
    },
    {
        icon: ShieldCheck,
        title: '24/7 security',
        text: 'With a hospitality help desk on campus.',
    },
    {
        icon: MapPin,
        title: 'Walk to every venue',
        text: 'Stages, arenas and food courts are close.',
    },
]

/**
 * Stay on Campus section with GSAP ScrollTrigger miniature-world reveal,
 * warm ambient dorm lighting pulse, scroll parallax depth, and Framer Motion interactions.
 */
export default function StayOnCampus() {
    const sectionRef = useRef(null)
    const reduceMotion = useReducedMotion()
    const { loading, stayOpen, stayStartingPrice } = useFestCatalog()

    useEffect(() => {
        if (reduceMotion || !sectionRef.current) return
        gsap.registerPlugin(ScrollTrigger)

        const isMobile = window.matchMedia('(max-width: 768px)').matches

        const ctx = gsap.context(() => {
            const tl = gsap.timeline({
                defaults: { ease: 'power3.out' },
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top 82%',
                    once: true,
                },
            })

            tl.fromTo(
                '[data-stay-bg]',
                { scale: 1.08, opacity: 0.28 },
                { scale: 1, opacity: 1, duration: 1.2 },
                0
            )
                .fromTo(
                    '[data-stay-header]',
                    { y: 26, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.75 },
                    0.15
                )
                .fromTo(
                    '[data-stay-pro]',
                    { x: isMobile ? 0 : 32, y: 18, opacity: 0 },
                    { x: 0, y: 0, opacity: 1, duration: 0.7 },
                    0.35
                )
                .fromTo(
                    '[data-stay-basic]',
                    { x: isMobile ? 0 : -32, y: 18, opacity: 0 },
                    { x: 0, y: 0, opacity: 1, duration: 0.7 },
                    0.45
                )
                .fromTo(
                    '[data-stay-cta]',
                    { scale: 0.9, opacity: 0 },
                    { scale: 1, opacity: 1, duration: 0.55 },
                    0.55
                )
                .fromTo(
                    '[data-stay-feature]',
                    { y: 18, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.55, stagger: 0.09 },
                    0.62
                )

            // Warm pulsing lights over the 5-bed dorm hall & 2-bed room
            gsap.fromTo(
                '[data-stay-warm-light]',
                { opacity: 0.28, scale: 0.95 },
                {
                    opacity: 0.88,
                    scale: 1.08,
                    duration: 3.2,
                    repeat: -1,
                    yoyo: true,
                    stagger: 0.9,
                    ease: 'sine.inOut',
                }
            )

            // Separate wrapper for scroll-linked depth so it never conflicts with scale reveal
            gsap.to('[data-stay-parallax]', {
                yPercent: isMobile ? -2 : -5,
                ease: 'none',
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true,
                },
            })
        }, sectionRef)

        return () => ctx.revert()
    }, [reduceMotion])

    return (
        <section
            ref={sectionRef}
            id="stay-on-campus"
            className={styles.section}
            aria-labelledby="stay-heading"
        >
            {/* Full-bleed Figma isometric 3D dorms background */}
            <div className={styles.sceneParallax} data-stay-parallax aria-hidden="true">
                <img
                    src="/home27/stay/dorms-isometric.jpg"
                    alt="Isometric view of Basic shared hall and Pro two-bed campus dormitories"
                    data-stay-bg
                    className={styles.sceneBg}
                    loading="lazy"
                />
            </div>
            <div className={styles.sceneVignette} aria-hidden="true" />

            {/* Warm ambient room light pools synced to the dorm interiors */}
            {!reduceMotion && (
                <div className={styles.warmLightsLayer} aria-hidden="true">
                    <span className={`${styles.roomGlow} ${styles.roomGlowBasic}`} data-stay-warm-light />
                    <span className={`${styles.roomGlow} ${styles.roomGlowPro}`} data-stay-warm-light />
                </div>
            )}

            <div className={styles.inner}>
                <header className={styles.header} data-stay-header>
                    <h2 id="stay-heading" className={styles.heading}>
                        STAY ON CAMPUS
                    </h2>
                    <p className={styles.subtitle}>
                        SLEEP WHERE THE FEST HAPPENS, ALL 3 DAYS
                    </p>
                </header>

                <div className={styles.stageArea}>
                    <motion.div
                        className={styles.proCallout}
                        data-stay-pro
                        whileHover={reduceMotion ? undefined : { y: -3 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                    >
                        <h3 className={styles.tierTitle}>Pro stay</h3>
                        <p className={styles.tierDesc}>
                            A two-bed room, separate for men and women.
                        </p>
                    </motion.div>

                    <div className={styles.bottomStageRow}>
                        <motion.div
                            className={styles.basicCallout}
                            data-stay-basic
                            whileHover={reduceMotion ? undefined : { y: -3 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                        >
                            <h3 className={styles.tierTitle}>Basic stay</h3>
                            <p className={styles.tierDesc}>
                                A bed in a big shared hall. Separate halls for men and
                                women.
                            </p>
                        </motion.div>

                        <motion.div
                            className={styles.ctaWrap}
                            data-stay-cta
                            whileHover={reduceMotion ? undefined : { scale: 1.04 }}
                            whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                        >
                            {loading ? (
                                <span className={styles.statusBtn} aria-live="polite">
                                    CHECKING AVAILABILITY
                                </span>
                            ) : stayOpen ? (
                                <Link href="/anweshapass#stay" className={styles.liveBtn}>
                                    BOOK WITH YOUR PASS
                                    {stayStartingPrice !== null
                                        ? ` · FROM ${formatINR(stayStartingPrice)}`
                                        : ''}
                                </Link>
                            ) : (
                                <Link href="/accommodation" className={styles.statusBtn}>
                                    BOOKING OPENS SOON
                                </Link>
                            )}
                        </motion.div>
                    </div>
                </div>

                {/* Bottom 4-column feature strip */}
                <ul className={styles.featuresGrid}>
                    {FEATURES.map((item) => {
                        const Icon = item.icon
                        return (
                            <motion.li
                                key={item.title}
                                className={styles.featureItem}
                                data-stay-feature
                                whileHover={reduceMotion ? undefined : { y: -3 }}
                                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                            >
                                <span className={styles.featureIcon} aria-hidden="true">
                                    <Icon size={17} strokeWidth={1.8} />
                                </span>
                                <div>
                                    <h4 className={styles.featureTitle}>{item.title}</h4>
                                    <p className={styles.featureText}>{item.text}</p>
                                </div>
                            </motion.li>
                        )
                    })}
                </ul>
            </div>
        </section>
    )
}
