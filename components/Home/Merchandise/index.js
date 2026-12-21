import React, { useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import { motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { MarbleButton, SectionFrameMarks } from '../shared/HomePrimitives'
import styles from './Merchandise.module.css'

/**
 * Official Merchandise section matching Figma Frame 239568 (4024:91101):
 * obsidian textured backdrop, DM Serif Display 64px uppercase heading,
 * Cinzel + Lisu Bosa copy on the left, black tee / cream hoodie / blue tee
 * layered composition on the right, and marble GRAB NOW button.
 */
export default function MerchandiseSection() {
    const router = useRouter()
    const sectionRef = useRef(null)
    const reduceMotion = useReducedMotion()

    useEffect(() => {
        if (reduceMotion) return
        gsap.registerPlugin(ScrollTrigger)

        const ctx = gsap.context(() => {
            gsap.fromTo(
                '[data-merch-copy]',
                { y: 28, opacity: 0 },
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

            // Gentle depth stagger across the three garments.
            gsap.fromTo(
                '[data-merch-garment="side"]',
                { y: 36, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.9,
                    stagger: 0.12,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: 'top 74%',
                        once: true,
                    },
                }
            )

            gsap.fromTo(
                '[data-merch-garment="center"]',
                { y: 48, scale: 0.94, opacity: 0 },
                {
                    y: 0,
                    scale: 1,
                    opacity: 1,
                    duration: 1.0,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: 'top 74%',
                        once: true,
                    },
                }
            )
        }, sectionRef)

        return () => ctx.revert()
    }, [reduceMotion])

    return (
        <section
            ref={sectionRef}
            id="merch"
            className={styles.section}
            aria-labelledby="merch-heading"
        >
            <img
                src="/home27/common/obsidian-bg.webp"
                alt=""
                aria-hidden="true"
                className={styles.bgTexture}
            />
            <SectionFrameMarks />

            <div className={styles.inner}>
                <h2 id="merch-heading" className={styles.heading} data-merch-copy>
                    OFFICIAL MERCHANDISE
                </h2>

                <div className={styles.grid}>
                    <div className={styles.copyCol}>
                        <h3 className={styles.subheading} data-merch-copy>
                            Own the Unforgettable Experience
                        </h3>
                        <p className={styles.body} data-merch-copy>
                            The designs are a fusion of elegance and innovation,
                            capturing the true spirit of Anwesha. T-shirts are made
                            of supreme quality with GSM 200 and 100% cotton,
                            ensuring maximum comfort and durability. Hoodies are
                            made from Premium Quality Woven Cotton with 350+ GSM
                            cloth.
                        </p>
                    </div>

                    <div className={styles.showcaseCol}>
                        <div className={styles.garmentStage}>
                            {/* Black T-shirt (left) */}
                            <motion.div
                                className={styles.teeLeft}
                                data-merch-garment="side"
                                whileHover={reduceMotion ? undefined : { y: -8, rotate: -2 }}
                                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                            >
                                <img
                                    src="/home27/merchandise/tshirt-black.webp"
                                    alt="Anwesha Palingenesis Reverie black t-shirt"
                                    className={styles.garmentImg}
                                />
                            </motion.div>

                            {/* Blue T-shirt (right) */}
                            <motion.div
                                className={styles.teeRight}
                                data-merch-garment="side"
                                whileHover={reduceMotion ? undefined : { y: -8, rotate: 2 }}
                                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                            >
                                <img
                                    src="/home27/merchandise/tshirt-blue.webp"
                                    alt="Anwesha Palingenesis Reverie blue t-shirt"
                                    className={styles.garmentImg}
                                />
                            </motion.div>

                            {/* Center cream hoodie with proportional artwork print from Figma */}
                            <motion.div
                                className={styles.hoodieCenter}
                                data-merch-garment="center"
                                whileHover={reduceMotion ? undefined : { y: -10, scale: 1.02 }}
                                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                            >
                                <img
                                    src="/home27/merchandise/hoodie-cream.webp"
                                    alt="Anwesha official cream hoodie"
                                    className={styles.hoodieImg}
                                />
                                <div className={styles.hoodiePrint} aria-hidden="true">
                                    <img
                                        src="/home27/merchandise/hoodie-graphic.webp"
                                        alt=""
                                        className={styles.hoodieGraphic}
                                    />
                                    <img
                                        src="/home27/merchandise/hoodie-bar.svg"
                                        alt=""
                                        className={styles.hoodieBar}
                                    />
                                    <span className={styles.hoodieBrand}>Anwesha</span>
                                    <span className={styles.hoodieEd}>15th ED</span>
                                    <span className={styles.hoodieYear}>2027</span>
                                </div>
                            </motion.div>
                        </div>

                        <div className={styles.ctaWrap} data-merch-copy>
                            <MarbleButton
                                size="sm"
                                onClick={() => router.push('/merch')}
                            >
                                GRAB NOW
                            </MarbleButton>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
