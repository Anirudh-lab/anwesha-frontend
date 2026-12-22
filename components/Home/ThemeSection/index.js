import React, { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { SectionFrameMarks } from '../shared/HomePrimitives'
import styles from './ThemeSection.module.css'

/**
 * This Year's Theme section matching Figma Frame 239568 (4032:91660):
 * obsidian textured backdrop, DM Serif Display heading + Cinzel Decorative subtitle,
 * continuously levitating & interactive 3D-tilting golden Mobius sculpture, and
 * Lisu Bosa body copy with #deb25b gold highlight.
 */
export default function ThemeSection() {
    const sectionRef = useRef(null)
    const sculptureWrapRef = useRef(null)
    const reduceMotion = useReducedMotion()

    useEffect(() => {
        if (reduceMotion) return
        gsap.registerPlugin(ScrollTrigger)

        let cleanupPointer = () => {}

        const ctx = gsap.context(() => {
            gsap.from(
                '[data-theme-reveal]',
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

            // Continuous slow 360° rotation on the golden Mobius sculpture
            gsap.to('[data-theme-sculpture]', {
                rotation: 360,
                duration: 34,
                ease: 'none',
                repeat: -1,
            })

            // Continuous gentle levitation + breathing gold halo
            gsap.to('[data-theme-float]', {
                y: -14,
                duration: 3.6,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
            })

            gsap.to('[data-theme-halo]', {
                scale: 1.12,
                opacity: 0.95,
                duration: 3.6,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
            })

            // Interactive 3D tilt on desktop pointer hover
            if (window.matchMedia('(pointer: fine)').matches && sculptureWrapRef.current) {
                const el = sculptureWrapRef.current
                const rotX = gsap.quickTo(el, 'rotateX', { duration: 0.5, ease: 'power2.out' })
                const rotY = gsap.quickTo(el, 'rotateY', { duration: 0.5, ease: 'power2.out' })
                const scaleTo = gsap.quickTo(el, 'scale', { duration: 0.45, ease: 'power2.out' })

                const onMove = (e) => {
                    const rect = el.getBoundingClientRect()
                    const nx = (e.clientX - rect.left) / rect.width - 0.5
                    const ny = (e.clientY - rect.top) / rect.height - 0.5
                    rotY(nx * 20)
                    rotX(ny * -20)
                    scaleTo(1.04)
                }

                const onLeave = () => {
                    rotX(0)
                    rotY(0)
                    scaleTo(1)
                }

                el.addEventListener('mousemove', onMove)
                el.addEventListener('mouseleave', onLeave)
                cleanupPointer = () => {
                    el.removeEventListener('mousemove', onMove)
                    el.removeEventListener('mouseleave', onLeave)
                }
            }
        }, sectionRef)

        return () => {
            cleanupPointer()
            ctx.revert()
        }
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
                        <div className={styles.goldHalo} data-theme-halo aria-hidden="true" />
                        <div ref={sculptureWrapRef} className={styles.sculptureTilt}>
                            <div data-theme-float className={styles.sculptureFloat}>
                                <img
                                    data-theme-sculpture
                                    src="/home27/theme/mobius-gold.webp"
                                    alt="Golden interlocking Mobius sculpture representing Palingenesis Reverie"
                                    className={styles.sculpture}
                                />
                            </div>
                        </div>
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
