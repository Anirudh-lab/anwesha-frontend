import React, { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { Play } from 'lucide-react'
import { MarbleButton } from '../shared/HomePrimitives'
import Glow from '../shared/Glow'
import styles from './Aftermovie.module.css'

const YOUTUBE_ID = 'WLTo_hYLc1A'
const THUMBNAIL = '/home27/aftermovie/thumbnail.webp'

const FRONT_SEATS = Array.from({ length: 12 }, (_, i) => i)
const BACK_SEATS = Array.from({ length: 15 }, (_, i) => i)
// Seats that are taken, and how far each head leans.
const HEADS = { 1: -6, 2: 4, 5: -3, 8: 5, 9: -4 }

/** Rows of cinema seats with a few people in them, drawn against the light of the screen. */
function Seats() {
    return (
        <svg className={styles.seats} viewBox="0 0 1440 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <g fill="#20100c" data-after-row="back">
                {BACK_SEATS.map((i) => (
                    <path key={i} d={`M${i * 98 - 14},210 V92 q0,-24 24,-24 h42 q24,0 24,24 V210 Z`} />
                ))}
            </g>
            <g fill="#080404" data-after-row="front">
                {FRONT_SEATS.map((i) => (
                    <g key={i}>
                        {i in HEADS && (
                            <g transform={`rotate(${HEADS[i]} ${i * 124 + 40} 150)`}>
                                <ellipse cx={i * 124 + 40} cy="78" rx="24" ry="29" />
                                <path d={`M${i * 124 - 8},150 q6,-40 48,-42 q42,2 48,42 Z`} />
                            </g>
                        )}
                        <path d={`M${i * 124 - 16},214 V144 q0,-26 26,-26 h60 q26,0 26,26 V214 Z`} />
                    </g>
                ))}
            </g>
        </svg>
    )
}

/**
 * Aftermovie, watched from the back row. The letterbox opens as the screen arrives, and its
 * light spills over the seats. Playing the film swaps in the YouTube player and dims the house.
 */
export default function AftermovieSection() {
    const sectionRef = useRef(null)
    const reduceMotion = useReducedMotion()
    const [playing, setPlaying] = useState(false)

    useEffect(() => {
        if (reduceMotion) return undefined
        gsap.registerPlugin(ScrollTrigger)

        const ctx = gsap.context(() => {
            gsap.timeline({
                defaults: { ease: 'none' },
                scrollTrigger: { trigger: '[data-after-screen]', start: 'top 96%', end: 'center 54%', scrub: 0.6 },
            })
                .fromTo('[data-after-screen]', { scale: 0.74 }, { scale: 1 }, 0)
                .fromTo('[data-after-bar]', { scaleY: 1 }, { scaleY: 0 }, 0)
                .fromTo('[data-after-poster]', { scale: 1.22 }, { scale: 1 }, 0)
                .fromTo('[data-after-spill]', { opacity: 0.2 }, { opacity: 1 }, 0)
                .fromTo('[data-after-title]', { y: 34, opacity: 0 }, { y: 0, opacity: 1 }, 0.12)
            // Nearer rows move further.
            const drift = { trigger: sectionRef.current, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 }
            gsap.fromTo('[data-after-row="back"]', { y: 46 }, { y: 0, ease: 'none', scrollTrigger: drift })
            gsap.fromTo('[data-after-row="front"]', { y: 110 }, { y: 0, ease: 'none', scrollTrigger: { ...drift } })
        }, sectionRef)

        return () => ctx.revert()
    }, [reduceMotion])

    const watch = () => {
        setPlaying(true)
        sectionRef.current?.querySelector('[data-after-screen]')?.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'center',
        })
    }

    return (
        <section
            ref={sectionRef}
            id="aftermovie"
            className={styles.section}
            data-playing={playing || undefined}
            aria-labelledby="aftermovie-heading"
        >
            <div className={styles.spill} data-after-spill aria-hidden="true">
                <Glow src={THUMBNAIL} />
            </div>

            <h2 id="aftermovie-heading" className={styles.heading}>
                ANWESHA 2025: THE AFTERMOVIE
            </h2>

            <div className={styles.screen} data-after-screen>
                {playing ? (
                    <iframe
                        className={styles.iframe}
                        src={`https://www.youtube.com/embed/${YOUTUBE_ID}?autoplay=1&rel=0&modestbranding=1`}
                        title="Anwesha 2025 Official Aftermovie"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                    />
                ) : (
                    <button type="button" className={styles.posterBtn} onClick={watch} aria-label="Play Anwesha 2025 Aftermovie">
                        <img
                            src={THUMBNAIL}
                            alt="Anwesha 2025 Aftermovie stage fireworks thumbnail"
                            className={styles.posterImg}
                            data-after-poster
                            loading="lazy"
                        />
                        <span className={styles.bar} data-after-bar aria-hidden="true" />
                        <span className={`${styles.bar} ${styles.barBottom}`} data-after-bar aria-hidden="true" />
                        <span className={styles.titleCard} data-after-title>
                            Last Year&apos;s Magic
                        </span>
                        <span className={styles.playOverlay}>
                            <motion.span
                                className={styles.playCircle}
                                whileHover={reduceMotion ? undefined : { scale: 1.08 }}
                                whileTap={reduceMotion ? undefined : { scale: 0.94 }}
                            >
                                <Play size={34} fill="currentColor" strokeWidth={0} />
                            </motion.span>
                        </span>
                    </button>
                )}
            </div>

            <div className={styles.ctaWrap}>
                <MarbleButton onClick={watch}>{playing ? 'PLAYING NOW' : 'WATCH NOW'}</MarbleButton>
            </div>

            <Seats />
        </section>
    )
}
