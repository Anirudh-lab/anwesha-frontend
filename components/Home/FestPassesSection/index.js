import React from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { MarbleButton, SectionFrameMarks } from '../shared/HomePrimitives'
import { formatINR } from '../../../lib/fest'
import { useFestCatalog } from '../../../lib/useFestCatalog'
import styles from './FestPassesSection.module.css'

const PASS_DURATIONS = [
    {
        roman: 'I',
        title: '1-Day Pass',
        detail: 'Experience Day 3 pronite energy and the grand festival finale.',
    },
    {
        roman: 'II',
        title: '2-Day Pass',
        detail: 'Two full days of concerts, competitions, and workshops including Day 3.',
    },
    {
        roman: 'III',
        title: '3-Day All-Access',
        detail: 'Complete Anwesha ’27 access across all three days from opening to finale.',
    },
]

export default function FestPassesSection() {
    const reduceMotion = useReducedMotion()
    const { loading, passesLive, startingPrice, dateRange } = useFestCatalog()

    const reveal = (delay = 0) =>
        reduceMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 24 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.2 },
                  transition: { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] },
              }

    return (
        <section
            id="fest-passes"
            className={styles.section}
            aria-labelledby="fest-passes-heading"
        >
            <img
                src="/home27/common/obsidian-bg.webp"
                alt=""
                aria-hidden="true"
                className={styles.bgTexture}
            />
            <div className={styles.glowBackdrop} aria-hidden="true" />
            <SectionFrameMarks />

            <div className={styles.inner}>
                <motion.div className={styles.header} {...reveal(0)}>
                    <span className={styles.dropBadge}>
                        {loading
                            ? 'Checking Pass Release'
                            : passesLive
                            ? `Passes Live${
                                  startingPrice !== null
                                      ? ` · Starting ${formatINR(startingPrice)}`
                                      : ''
                              }`
                            : 'Passes Drop Soon'}
                    </span>

                    <h2 id="fest-passes-heading" className={styles.heading}>
                        FEST PASSES
                    </h2>
                    <p className={styles.subtitle}>
                        Three Days of Anwesha{dateRange ? ` · ${dateRange}` : ''}
                    </p>
                    <p className={styles.lead}>
                        {passesLive
                            ? 'Choose your 1, 2, or 3-day festival pass. Every pass includes Day 3.'
                            : 'Passes drop soon. Every pass includes Day 3—pick how many days you want before the finale.'}
                    </p>
                </motion.div>

                {/* Open typographic columns (no boxed cards) */}
                <motion.div className={styles.durationsGrid} {...reveal(0.1)}>
                    {PASS_DURATIONS.map((item, idx) => (
                        <React.Fragment key={item.title}>
                            <div className={styles.durationCol}>
                                <span className={styles.romanNumeral} aria-hidden="true">
                                    {item.roman}
                                </span>
                                <h3 className={styles.durationTitle}>{item.title}</h3>
                                <p className={styles.durationDetail}>{item.detail}</p>
                            </div>
                            {idx < PASS_DURATIONS.length - 1 && (
                                <div className={styles.colDivider} aria-hidden="true" />
                            )}
                        </React.Fragment>
                    ))}
                </motion.div>

                {/* Contingent & Group Registration editorial strip */}
                <motion.div className={styles.contingentStrip} {...reveal(0.18)}>
                    <p className={styles.contingentText}>
                        <span className={styles.contingentLead}>
                            Coming with your college?
                        </span>{' '}
                        Register as a contingent or group so your leader can coordinate
                        passes and campus stays together.
                    </p>
                </motion.div>

                <motion.div className={styles.actions} {...reveal(0.24)}>
                    <MarbleButton href="/anweshapass">
                        {passesLive ? 'GET PASSES' : 'VIEW PASSES'}
                    </MarbleButton>
                    <Link href="/anweshapass#teams" className={styles.secondaryLink}>
                        Contingent &amp; Group Registration
                    </Link>
                </motion.div>
            </div>
        </section>
    )
}
