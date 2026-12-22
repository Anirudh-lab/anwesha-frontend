import React from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { MapPin, ShieldCheck, Ticket, Users } from 'lucide-react'
import { MarbleButton, SectionFrameMarks } from '../shared/HomePrimitives'
import { formatINR } from '../../../lib/fest'
import { useFestCatalog } from '../../../lib/useFestCatalog'
import styles from './StayOnCampus.module.css'

const HIGHLIGHTS = [
    {
        icon: Users,
        title: 'Separate Men & Women Wings',
        text: 'Dedicated hostel wings allotted by gender for comfort and privacy.',
    },
    {
        icon: Ticket,
        title: 'Booked With Fest Passes',
        text: 'Pair your 3-day campus stay directly alongside your Anwesha pass.',
    },
    {
        icon: ShieldCheck,
        title: '24/7 Campus Security',
        text: 'Round-the-clock IIT Patna security and on-ground hospitality desks.',
    },
    {
        icon: MapPin,
        title: 'Walking Distance to Venues',
        text: 'Stay steps away from pronite grounds, stages, and workshops.',
    },
]

export default function StayOnCampus() {
    const reduceMotion = useReducedMotion()
    const { loading, stayOpen, stayStartingPrice } = useFestCatalog()

    const reveal = (delay = 0) =>
        reduceMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 22 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.2 },
                  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
              }

    return (
        <section
            id="stay-on-campus"
            className={styles.section}
            aria-labelledby="stay-heading"
        >
            <img
                src="/home27/common/obsidian-bg.webp"
                alt=""
                aria-hidden="true"
                className={styles.bgTexture}
            />
            <div className={styles.ambientGlow} aria-hidden="true" />
            <SectionFrameMarks />

            <div className={styles.inner}>
                <motion.div className={styles.header} {...reveal(0)}>
                    <span className={styles.statusPill}>
                        <span
                            className={`${styles.statusDot} ${
                                stayOpen ? styles.statusDotLive : ''
                            }`}
                            aria-hidden="true"
                        />
                        {loading
                            ? 'Checking Stay Availability'
                            : stayOpen
                            ? `Booking Open${
                                  stayStartingPrice !== null
                                      ? ` · From ${formatINR(stayStartingPrice)}`
                                      : ''
                              }`
                            : 'Opens Soon'}
                    </span>

                    <h2 id="stay-heading" className={styles.heading}>
                        STAY ON CAMPUS
                    </h2>
                    <p className={styles.subtitle}>
                        Three Days Inside IIT Patna
                    </p>
                </motion.div>

                {/* Editorial tier comparison without generic boxed cards */}
                <motion.div className={styles.tiersRow} {...reveal(0.08)}>
                    <div className={styles.tierCol}>
                        <span className={styles.tierEyebrow}>Tier 01 · Essential</span>
                        <h3 className={styles.tierTitle}>Basic Stay</h3>
                        <p className={styles.tierDesc}>
                            All-3-days on-campus hostel accommodation designed for
                            participants seeking convenient, budget-friendly rest right
                            inside the IIT Patna campus.
                        </p>
                    </div>

                    <div className={styles.tierDivider} aria-hidden="true" />

                    <div className={styles.tierCol}>
                        <span className={styles.tierEyebrow}>Tier 02 · Elevated</span>
                        <h3 className={styles.tierTitle}>Pro Stay</h3>
                        <p className={styles.tierDesc}>
                            Upgraded 3-day residential comfort with enhanced campus
                            hostel amenities, priority check-in support, and seamless
                            access across all festival days.
                        </p>
                    </div>
                </motion.div>

                <hr className={styles.goldRule} />

                {/* Four-column editorial highlights */}
                <motion.ul className={styles.highlightsGrid} {...reveal(0.14)}>
                    {HIGHLIGHTS.map((item) => {
                        const Icon = item.icon
                        return (
                            <li key={item.title} className={styles.highlightItem}>
                                <span className={styles.highlightIcon} aria-hidden="true">
                                    <Icon size={18} strokeWidth={1.8} />
                                </span>
                                <div>
                                    <h4 className={styles.highlightTitle}>{item.title}</h4>
                                    <p className={styles.highlightText}>{item.text}</p>
                                </div>
                            </li>
                        )
                    })}
                </motion.ul>

                <motion.div className={styles.actions} {...reveal(0.2)}>
                    <MarbleButton href="/accommodation">
                        EXPLORE STAYS
                    </MarbleButton>
                    <Link href="/anweshapass#stay" className={styles.secondaryLink}>
                        Book with Fest Pass
                    </Link>
                </motion.div>
            </div>
        </section>
    )
}
