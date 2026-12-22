import React, { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { Play } from 'lucide-react'
import { MarbleButton, SectionFrameMarks } from '../shared/HomePrimitives'
import styles from './Aftermovie.module.css'

const YOUTUBE_ID = 'WLTo_hYLc1A'

/**
 * Aftermovie section matching Figma Frame 239568 (4024:91462):
 * DM Serif Display heading, large rounded video player on the left with
 * warm blurred glow backdrop, curved Cinzel Decorative "Last Year's Magic"
 * riding an iridescent neon wave on the right, and marble WATCH NOW button.
 */
export default function AftermovieSection() {
    const sectionRef = useRef(null)
    const reduceMotion = useReducedMotion()
    const [playing, setPlaying] = useState(false)

    useEffect(() => {
        if (reduceMotion) return
        gsap.registerPlugin(ScrollTrigger)

        const ctx = gsap.context(() => {
            gsap.from(
                '[data-after-reveal]',
                {
                    y: 30,
                    opacity: 0,
                    duration: 0.9,
                    stagger: 0.12,
                    ease: 'power3.out',
                    immediateRender: false,
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: 'top 92%',
                        once: true,
                    },
                }
            )
            gsap.from(
                '[data-after-wave]',
                {
                    opacity: 0,
                    x: -24,
                    duration: 1.1,
                    ease: 'power2.out',
                    immediateRender: false,
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: 'top 92%',
                        once: true,
                    },
                }
            )
        }, sectionRef)

        return () => ctx.revert()
    }, [reduceMotion])

    const handleWatch = () => {
        setPlaying(true)
    }

    return (
        <section
            ref={sectionRef}
            id="aftermovie"
            className={styles.section}
            aria-labelledby="aftermovie-heading"
        >
            <img
                src="/home27/common/obsidian-bg.webp"
                alt=""
                aria-hidden="true"
                className={styles.bgTexture}
            />
            <SectionFrameMarks />

            {/* Iridescent glowing neon wave sweeping behind video to the right */}
            <svg
                data-after-wave
                className={styles.neonWave}
                viewBox="0 0 1920 420"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="anweshaNeonWave" x1="0%" y1="60%" x2="100%" y2="25%">
                        <stop offset="0%" stopColor="#ff9a3d" stopOpacity="0.1" />
                        <stop offset="32%" stopColor="#ff8a3d" stopOpacity="0.95" />
                        <stop offset="56%" stopColor="#ff4fd8" stopOpacity="0.9" />
                        <stop offset="76%" stopColor="#38bdf8" stopOpacity="0.95" />
                        <stop offset="92%" stopColor="#6366f1" stopOpacity="0.65" />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                    </linearGradient>
                    <filter id="waveGlow" x="-10%" y="-60%" width="120%" height="220%">
                        <feGaussianBlur stdDeviation="14" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                <path
                    d="M -20 265 C 240 215, 560 150, 880 200 C 1180 245, 1520 295, 1940 120"
                    stroke="url(#anweshaNeonWave)"
                    strokeWidth="6"
                    filter="url(#waveGlow)"
                />
                <path
                    d="M -20 265 C 240 215, 560 150, 880 200 C 1180 245, 1520 295, 1940 120"
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth="1.6"
                />
            </svg>

            <div className={styles.inner}>
                <h2 id="aftermovie-heading" className={styles.heading} data-after-reveal>
                    ANWESHA 2025: THE AFTERMOVIE
                </h2>

                <div className={styles.layout}>
                    {/* Left: rounded video frame with blurred ambient backdrop */}
                    <div className={styles.playerWrap} data-after-reveal>
                        <img
                            src="/home27/aftermovie/thumbnail.webp"
                            alt=""
                            aria-hidden="true"
                            className={styles.playerGlow}
                        />
                        <div className={styles.playerFrame}>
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
                                <button
                                    type="button"
                                    className={styles.posterBtn}
                                    onClick={handleWatch}
                                    aria-label="Play Anwesha 2025 Aftermovie"
                                >
                                    <img
                                        src="/home27/aftermovie/thumbnail.webp"
                                        alt="Anwesha 2025 Aftermovie stage fireworks thumbnail"
                                        className={styles.posterImg}
                                    />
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
                    </div>

                    {/* Right: curved "Last Year's Magic" text path + WATCH NOW pill */}
                    <div className={styles.rightCol} data-after-reveal>
                        <div className={styles.arcTextWrap}>
                            <svg
                                viewBox="0 0 740 240"
                                className={styles.arcSvg}
                                role="img"
                                aria-label="Last Year's Magic"
                            >
                                <defs>
                                    <path
                                        id="lastYearsMagicArc"
                                        d="M 18 175 Q 370 218 716 74"
                                    />
                                </defs>
                                <text className={styles.arcText}>
                                    <textPath
                                        href="#lastYearsMagicArc"
                                        startOffset="50%"
                                        textAnchor="middle"
                                    >
                                        Last Year&apos;s Magic
                                    </textPath>
                                </text>
                            </svg>
                        </div>

                        <div className={styles.ctaWrap}>
                            <MarbleButton onClick={handleWatch}>
                                {playing ? 'PLAYING NOW' : 'WATCH NOW'}
                            </MarbleButton>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
