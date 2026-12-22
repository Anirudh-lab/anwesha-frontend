import React, { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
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

/**
 * Anwesha Through the Lens section matching Figma Frame 239568 (4024:91140):
 * obsidian textured backdrop, DM Serif Display heading + Cinzel Decorative subtitle,
 * full-width 624px black filmstrip with warm gold glow, top/bottom sprocket holes,
 * 3 large rounded photographs, glowing triangular arrows, and marble VIEW MORE pill.
 */
export default function GalleryFilmstrip() {
    const sectionRef = useRef(null)
    const reduceMotion = useReducedMotion()
    const pointerStartX = useRef(null)

    const [activeIndex, setActiveIndex] = useState(1)
    const [direction, setDirection] = useState(1)
    const [paused, setPaused] = useState(false)

    const total = FILMSTRIP_IMAGES.length
    const prevIdx = (activeIndex - 1 + total) % total
    const nextIdx = (activeIndex + 1) % total

    const goPrev = useCallback(() => {
        setDirection(-1)
        setActiveIndex((prev) => (prev - 1 + total) % total)
    }, [total])

    const goNext = useCallback(() => {
        setDirection(1)
        setActiveIndex((prev) => (prev + 1) % total)
    }, [total])

    // Auto-slide one by one every 2.8s; resets whenever activeIndex changes so manual clicks never conflict.
    useEffect(() => {
        if (paused) return
        const id = setInterval(goNext, 2800)
        return () => clearInterval(id)
    }, [paused, activeIndex, goNext])

    useEffect(() => {
        if (reduceMotion) return
        gsap.registerPlugin(ScrollTrigger)

        const ctx = gsap.context(() => {
            gsap.fromTo(
                '[data-gallery-reveal]',
                { y: 30, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.85,
                    stagger: 0.1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: 'top 76%',
                        once: true,
                    },
                }
            )
            gsap.fromTo(
                '[data-gallery-strip]',
                { opacity: 0, scaleY: 0.94 },
                {
                    opacity: 1,
                    scaleY: 1,
                    duration: 0.95,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: 'top 72%',
                        once: true,
                    },
                }
            )
        }, sectionRef)

        return () => ctx.revert()
    }, [reduceMotion])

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

    const visibleSlides = [
        { slot: 'left', data: FILMSTRIP_IMAGES[prevIdx] },
        { slot: 'center', data: FILMSTRIP_IMAGES[activeIndex] },
        { slot: 'right', data: FILMSTRIP_IMAGES[nextIdx] },
    ]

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
            <div className={styles.stripContainer} data-gallery-strip>
                <div className={styles.goldGlow} aria-hidden="true" />

                <div
                    className={styles.filmstrip}
                    onMouseEnter={() => setPaused(true)}
                    onMouseLeave={() => setPaused(false)}
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                    role="region"
                    aria-roledescription="carousel"
                    aria-label="Anwesha gallery filmstrip"
                >
                    <div className={styles.sprockets} aria-hidden="true" />

                    <div className={styles.framesRow}>
                        {visibleSlides.map(({ slot, data }) => (
                            <motion.div
                                key={`${slot}-${data.src}`}
                                className={`${styles.frameCard} ${
                                    slot === 'center' ? styles.frameCenter : styles.frameEdge
                                }`}
                                initial={
                                    reduceMotion
                                        ? false
                                        : {
                                              x: direction > 0 ? 160 : -160,
                                              opacity: 0.6,
                                          }
                                }
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                                onClick={() => {
                                    if (slot === 'left') goPrev()
                                    if (slot === 'right') goNext()
                                }}
                            >
                                <img
                                    src={data.src}
                                    alt={data.alt}
                                    className={styles.frameImg}
                                    loading="eager"
                                />
                            </motion.div>
                        ))}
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
