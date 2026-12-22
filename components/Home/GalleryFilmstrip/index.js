import React, { useCallback, useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { MarbleButton, SectionFrameMarks } from '../shared/HomePrimitives'
import styles from './GalleryFilmstrip.module.css'

// Primary extracted Figma Frame 239568 filmstrip frames supplemented by existing repo moments.
const FILMSTRIP_IMAGES = [
    { src: '/home27/gallery/film-left.webp', alt: 'Stage performance illuminated in blue and purple lights' },
    { src: '/home27/gallery/film-center.webp', alt: 'Anwesha concert crowd and performers on main stage' },
    { src: '/home27/gallery/film-right.webp', alt: 'Vocalist performing under dramatic red stage lighting' },
    { src: '/pics/moments/dj.png', alt: 'DJ night crowd under festival lasers' },
    { src: '/pics/moments/band.png', alt: 'Live band performing during Anwesha pronite' },
    { src: '/pics/moments/song.jpg', alt: 'Audience celebrating during Anwesha musical evening' },
]

// Duplicate slides for seamless infinite horizontal filmstrip loop
const LOOP_SLIDES = [...FILMSTRIP_IMAGES, ...FILMSTRIP_IMAGES]
const LOOP_DURATION = 26

/**
 * Anwesha Through the Lens section matching Figma Frame 239568 (4024:91140):
 * continuous GSAP cinema filmstrip with smooth hover pause/resume and
 * non-conflicting manual Left/Right step controls.
 */
export default function GalleryFilmstrip() {
    const sectionRef = useRef(null)
    const trackRef = useRef(null)
    const loopTweenRef = useRef(null)
    const pointerStartX = useRef(null)
    const reduceMotion = useReducedMotion()

    const stepBy = useCallback((dir) => {
        const tween = loopTweenRef.current
        if (!tween) return
        const stepTime = LOOP_DURATION / FILMSTRIP_IMAGES.length
        const target = tween.totalTime() + dir * stepTime
        gsap.to(tween, {
            totalTime: target < 0 ? target + LOOP_DURATION : target,
            duration: 0.6,
            ease: 'power2.out',
            overwrite: 'auto',
        })
    }, [])

    const goPrev = useCallback(() => stepBy(-1), [stepBy])
    const goNext = useCallback(() => stepBy(1), [stepBy])

    // Continuous GSAP horizontal filmstrip marquee + ScrollTrigger reveal
    useEffect(() => {
        if (reduceMotion) return
        gsap.registerPlugin(ScrollTrigger)

        const ctx = gsap.context(() => {
            if (trackRef.current) {
                loopTweenRef.current = gsap.to(trackRef.current, {
                    xPercent: -50,
                    duration: LOOP_DURATION,
                    ease: 'none',
                    repeat: -1,
                })
            }

            gsap.from(
                '[data-gallery-reveal]',
                {
                    y: 26,
                    opacity: 0,
                    duration: 0.8,
                    stagger: 0.1,
                    ease: 'power3.out',
                    immediateRender: false,
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: 'top 92%',
                        once: true,
                    },
                }
            )
        }, sectionRef)

        return () => {
            loopTweenRef.current = null
            ctx.revert()
        }
    }, [reduceMotion])

    const handleMouseEnter = () => {
        if (!loopTweenRef.current) return
        gsap.to(loopTweenRef.current, { timeScale: 0, duration: 0.35, ease: 'power2.out' })
    }

    const handleMouseLeave = () => {
        if (!loopTweenRef.current) return
        gsap.to(loopTweenRef.current, { timeScale: 1, duration: 0.45, ease: 'power2.inOut' })
    }

    const handlePointerDown = (e) => {
        pointerStartX.current = e.clientX ?? e.touches?.[0]?.clientX ?? null
    }

    const handlePointerUp = (e) => {
        if (pointerStartX.current === null) return
        const endX = e.clientX ?? e.changedTouches?.[0]?.clientX ?? null
        if (endX !== null) {
            const dx = endX - pointerStartX.current
            if (dx > 40) goPrev()
            else if (dx < -40) goNext()
        }
        pointerStartX.current = null
    }

    return (
        <section
            ref={sectionRef}
            id="gallery"
            className={styles.section}
            aria-labelledby="gallery-heading"
        >
            <img
                src="/home27/common/obsidian-bg.webp"
                alt=""
                aria-hidden="true"
                className={styles.bgTexture}
            />
            <SectionFrameMarks />

            <div className={styles.header} data-gallery-reveal>
                <h2 id="gallery-heading" className={styles.heading}>
                    ANWESHA THROUGH THE LENS
                </h2>
                <p className={styles.subtitle}>
                    Relive the Moments That Defined Us
                </p>
            </div>

            {/* Warm light-gold ambient glow behind the 624px black cinema filmstrip */}
            <div className={styles.stripContainer}>
                <div className={styles.goldGlow} aria-hidden="true" />

                <div
                    className={styles.filmstrip}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                    role="region"
                    aria-roledescription="carousel"
                    aria-label="Anwesha gallery filmstrip"
                >
                    <div className={styles.sprockets} aria-hidden="true" />

                    <div className={styles.marqueeViewport}>
                        <div ref={trackRef} className={styles.marqueeTrack}>
                            {LOOP_SLIDES.map((data, idx) => (
                                <div
                                    key={`${data.src}-${idx}`}
                                    className={`${styles.frameCard} ${
                                        idx % 2 === 1 ? styles.frameWide : styles.frameStandard
                                    }`}
                                >
                                    <img
                                        src={data.src}
                                        alt={data.alt}
                                        className={styles.frameImg}
                                        loading={idx < 6 ? 'eager' : 'lazy'}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={styles.sprockets} aria-hidden="true" />
                </div>
            </div>

            <div className={styles.controls} data-gallery-reveal>
                <button
                    type="button"
                    className={styles.arrowBtn}
                    onClick={goPrev}
                    aria-label="Previous gallery photo"
                >
                    <img
                        src="/home27/gallery/arrow-left.png"
                        alt=""
                        aria-hidden="true"
                        className={styles.arrowImg}
                    />
                </button>

                <MarbleButton href="/gallery">
                    VIEW MORE
                </MarbleButton>

                <button
                    type="button"
                    className={styles.arrowBtn}
                    onClick={goNext}
                    aria-label="Next gallery photo"
                >
                    <img
                        src="/home27/gallery/arrow-right.png"
                        alt=""
                        aria-hidden="true"
                        className={`${styles.arrowImg} ${styles.arrowFlip}`}
                    />
                </button>
            </div>
        </section>
    )
}
