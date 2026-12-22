import React from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { MapPin, ShieldCheck, Ticket, Users } from 'lucide-react'
import { formatINR } from '../../../lib/fest'
import { useFestCatalog } from '../../../lib/useFestCatalog'
import styles from './StayOnCampus.module.css'

const FEATURES = [
    {
        icon: Ticket,
        title: 'Book with your pass',
        text: 'Or add it later if you already have one.',
    },
    {
        icon: Users,
        title: 'Separate hostels',
        text: 'Allotted by the gender on your profile.',
    },
    {
        icon: ShieldCheck,
        title: '24/7 security',
        text: 'With a hospitality help desk on campus.',
    },
    {
        icon: MapPin,
        title: 'Walk to every venue',
        text: 'Stages, arenas and food courts are close.',
    },
]

/**
 * Stay on Campus section matching the Figma isometric dorms design:
 * centered heading + subtitle, isometric Basic (shared hall) & Pro (two-bed)
 * room illustration with callouts, Booking Opens Soon / Open pill, and 4-column bar.
 */
export default function StayOnCampus() {
    const reduceMotion = useReducedMotion()
    const { loading, stayOpen, stayStartingPrice } = useFestCatalog()

    const reveal = (delay = 0) =>
        reduceMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 20 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.2 },
                  transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
              }

    return (
        <section
            id="stay-on-campus"
            className={styles.section}
            aria-labelledby="stay-heading"
        >
            <div className={styles.bgGlow} aria-hidden="true" />

            <div className={styles.inner}>
                <motion.header className={styles.header} {...reveal(0)}>
                    <h2 id="stay-heading" className={styles.heading}>
                        STAY ON CAMPUS
                    </h2>
                    <p className={styles.subtitle}>
                        SLEEP WHERE THE FEST HAPPENS, ALL 3 DAYS
                    </p>
                </motion.header>

                {/* Isometric dorms stage with Basic & Pro callouts */}
                <motion.div className={styles.stage} {...reveal(0.08)}>
                    <div className={styles.proCallout}>
                        <h3 className={styles.tierTitle}>Pro stay</h3>
                        <p className={styles.tierDesc}>
                            A two-bed room, separate for men and women.
                        </p>
                    </div>

                    <div className={styles.artWrap}>
                        <img
                            src="/home27/stay/dorms-isometric.jpg"
                            alt="Isometric view of Basic shared hall and Pro two-bed campus dormitories"
                            className={styles.artImg}
                            loading="lazy"
                        />
                    </div>

                    <div className={styles.bottomStageRow}>
                        <div className={styles.basicCallout}>
                            <h3 className={styles.tierTitle}>Basic stay</h3>
                            <p className={styles.tierDesc}>
                                A bed in a big shared hall. Separate halls for men and
                                women.
                            </p>
                        </div>

                        <div className={styles.ctaWrap}>
                            {loading ? (
                                <span className={styles.statusBtn} aria-live="polite">
                                    CHECKING AVAILABILITY
                                </span>
                            ) : stayOpen ? (
                                <Link href="/anweshapass#stay" className={styles.liveBtn}>
                                    BOOK WITH YOUR PASS
                                    {stayStartingPrice !== null
                                        ? ` · FROM ${formatINR(stayStartingPrice)}`
                                        : ''}
                                </Link>
                            ) : (
                                <Link href="/accommodation" className={styles.statusBtn}>
                                    BOOKING OPENS SOON
                                </Link>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Bottom 4-column feature strip */}
                <motion.ul className={styles.featuresGrid} {...reveal(0.16)}>
                    {FEATURES.map((item) => {
                        const Icon = item.icon
                        return (
                            <li key={item.title} className={styles.featureItem}>
                                <span className={styles.featureIcon} aria-hidden="true">
                                    <Icon size={17} strokeWidth={1.8} />
                                </span>
                                <div>
                                    <h4 className={styles.featureTitle}>{item.title}</h4>
                                    <p className={styles.featureText}>{item.text}</p>
                                </div>
                            </li>
                        )
                    })}
                </motion.ul>
            </div>
        </section>
    )
}
