import Head from 'next/head'
import React, { useEffect, useMemo, useState } from 'react'
import styles from '../styles/oursponsors.module.css'
import {
    YEAR_OPTIONS,
    SPONSORS_BY_YEAR,
    getSponsorImageCandidates,
    normalizeSponsorLink,
} from '../lib/sponsorsData'

function SponsorCard({ sponsor, variant }) {
    const candidates = useMemo(() => getSponsorImageCandidates(sponsor), [sponsor])
    const [candidateIndex, setCandidateIndex] = useState(0)

    useEffect(() => {
        setCandidateIndex(0)
    }, [sponsor])

    const imgSrc = candidates[candidateIndex] || ''
    const href = normalizeSponsorLink(sponsor.link)
    const isTitle = variant === 'title'

    const handleImageError = () => {
        setCandidateIndex((prev) => prev + 1)
    }

    const content = (
        <>
            <div className={isTitle ? styles.titleLogoBox : styles.otherLogoBox}>
                {imgSrc ? (
                    <img
                        src={imgSrc}
                        alt={sponsor.name || sponsor.partner}
                        className={styles.logoImg}
                        loading="lazy"
                        onError={handleImageError}
                    />
                ) : (
                    <span className={styles.logoFallback}>
                        {sponsor.name || sponsor.partner}
                    </span>
                )}
            </div>
            <div className={styles.cardText}>
                <p className={isTitle ? styles.titleName : styles.otherName}>
                    {sponsor.name}
                </p>
                {sponsor.partner && (
                    <p className={isTitle ? styles.titleRole : styles.otherRole}>
                        {sponsor.partner}
                    </p>
                )}
            </div>
        </>
    )

    if (href) {
        return (
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={isTitle ? styles.titleCard : styles.otherCard}
            >
                {content}
            </a>
        )
    }

    return (
        <div className={isTitle ? styles.titleCard : styles.otherCard}>
            {content}
        </div>
    )
}

export default function Oursponsors() {
    const [year, setYear] = useState('spons26')
    const current = SPONSORS_BY_YEAR[year] || SPONSORS_BY_YEAR.spons26

    return (
        <div className={styles.pageContainer}>
            <Head>
                <title>Our Sponsors - Anwesha 2027</title>
                <meta
                    name="description"
                    content="Our Sponsors & Partners — Anwesha 2027, IIT Patna"
                />
            </Head>

            <div className={styles.cosmicBackdrop} aria-hidden="true">
                <div className={`${styles.cosmicTile} ${styles.cosmicTileTop}`}>
                    <img src="/ourteam/cosmic-bg.png" alt="" className={styles.cosmicImg} />
                </div>
                <div className={`${styles.cosmicTile} ${styles.cosmicTileMid}`}>
                    <img src="/ourteam/cosmic-bg.png" alt="" className={styles.cosmicImg} />
                </div>
            </div>

            <main className={styles.contentWrapper}>
                <h1 className={styles.pageTitle}>OUR SPONSORS</h1>

                <div className={styles.yearTabs} role="tablist" aria-label="Sponsor year">
                    {YEAR_OPTIONS.map((opt) => (
                        <button
                            key={opt.key}
                            type="button"
                            role="tab"
                            aria-selected={year === opt.key}
                            className={`${styles.yearTab} ${year === opt.key ? styles.yearTabActive : ''}`}
                            onClick={() => setYear(opt.key)}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                {current.titleSponsors.length > 0 && (
                    <section className={styles.sectionBlock} aria-labelledby="title-sponsors-heading">
                        <h2 id="title-sponsors-heading" className={styles.sectionHeading}>
                            TITLE SPONSORS
                        </h2>
                        <div className={styles.titleGrid}>
                            {current.titleSponsors.map((sponsor, idx) => (
                                <SponsorCard
                                    key={`${year}-title-${sponsor.name}-${idx}`}
                                    sponsor={sponsor}
                                    variant="title"
                                />
                            ))}
                        </div>
                    </section>
                )}

                {current.otherSponsors.length > 0 && (
                    <section className={styles.sectionBlock} aria-labelledby="other-sponsors-heading">
                        <h2 id="other-sponsors-heading" className={styles.sectionHeading}>
                            OTHER SPONSORS
                        </h2>
                        <div className={styles.otherGrid}>
                            {current.otherSponsors.map((sponsor, idx) => (
                                <SponsorCard
                                    key={`${year}-other-${sponsor.name}-${idx}`}
                                    sponsor={sponsor}
                                    variant="other"
                                />
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </div>
    )
}
