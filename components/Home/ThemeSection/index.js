import React, { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { SectionFrameMarks } from '../shared/HomePrimitives'
import styles from './ThemeSection.module.css'

/**
 * This Year's Theme section matching Figma Frame 239568 (4032:91660):
 * obsidian textured backdrop, DM Serif Display heading + Cinzel Decorative subtitle,
 * golden interlocking Mobius sculpture on the left, and Lisu Bosa body copy with
 * #deb25b gold highlight using the approved Anwesha '27 Palingenesis Reverie theme.
 */
export default function ThemeSection() {
    const sectionRef = useRef(null)
    const reduceMotion = useReducedMotion()

    useEffect(() => {
        if (reduceMotion) return
        gsap.registerPlugin(ScrollTrigger)

        const ctx = gsap.context(() => {
            gsap.fromTo(
                '[data-theme-reveal]',
                { y: 30, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.9,
                    stagger: 0.12,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: 'top 76%',
                        once: true,
                    },
                }
            )

            // Subtle scroll-linked rotation/drift on the golden Mobius sculpture.
            gsap.to('[data-theme-sculpture]', {
                rotation: 12,
                y: -18,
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
            id="theme"
            className={styles.section}
            aria-labelledby="theme-heading"
        >
            <img
                src="/home27/common/obsidian-bg.webp"
                alt=""
                aria-hidden="true"
                className={styles.bgTexture}
            />
            <SectionFrameMarks />

            <div className={styles.inner}>
                <div className={styles.header} data-theme-reveal>
                    <h2 id="theme-heading" className={styles.heading}>
                        THIS YEAR&apos;S THEME
                    </h2>
                    <p className={styles.subtitle}>PALINGENESIS REVERIE</p>
                </div>

                <div className={styles.grid}>
                    <div className={styles.sculptureCol} data-theme-reveal>
                        <div className={styles.goldHalo} aria-hidden="true" />
                        <img
                            data-theme-sculpture
                            src="/home27/theme/mobius-gold.webp"
                            alt="Golden interlocking Mobius sculpture representing Palingenesis Reverie"
                            className={styles.sculpture}
                        />
                    </div>

                    <div className={styles.copyCol} data-theme-reveal>
                        <p className={styles.body}>
                            From the hush of winter&apos;s wane, Anwesha blooms when
                            all seemed finished. Rising from the abyss, broken
                            threads come together, and what once fractured begins to
                            heal. Where the dark once called us, we now move toward
                            the light, dreaming of becoming again.
                        </p>
                        <p className={styles.body}>
                            Anwesha returns not as an ending, but as a rebirth. This
                            is{' '}
                            <span className={styles.highlight}>
                                Palingenesis Reverie
                            </span>
                            , a quiet renewal, a sacred remembering, and a promise
                            that even after everything, we rise again.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}
