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

/**
 * Aftermovie showcase. The letterbox opens as the screen arrives, and its
 * light spills onto the walls. Playing the film swaps in the YouTube player and dims the house.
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
        </section>
    )
}
