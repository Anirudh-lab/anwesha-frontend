import React from 'react'
import SpecialEventFeature from '../../SpecialEvent/SpecialEventFeature'
import { SectionFrameMarks } from '../shared/HomePrimitives'
import { useSpecialEvents } from '../../../lib/useFestCatalog'
import styles from './SpecialEventsSection.module.css'

/**
 * Dynamic Special Events wrapper for the Anwesha '27 homepage.
 * Reuses useSpecialEvents() and SpecialEventFeature; automatically hides
 * when no active special event exists and handles loading/error gracefully.
 */
export default function SpecialEventsSection() {
    const { featured, loading, error, refresh } = useSpecialEvents()

    // Show the section only while loading or when an active special event exists.
    if (!loading && (error || !featured)) {
        return null
    }

    return (
        <div id="special-events" className={styles.wrapper}>
            <img
                src="/home27/common/obsidian-bg.webp"
                alt=""
                aria-hidden="true"
                className={styles.bgTexture}
            />
            <div className={styles.ambientGlow} aria-hidden="true" />
            <SectionFrameMarks />

            <div className={styles.content}>
                {loading ? (
                    <div className={styles.statusBox} aria-live="polite">
                        <span className={styles.statusEyebrow}>Featured Spotlight</span>
                        <p className={styles.statusText}>Loading special event…</p>
                    </div>
                ) : error ? (
                    <div className={styles.statusBox} role="alert">
                        <span className={styles.statusEyebrow}>Featured Spotlight</span>
                        <p className={styles.statusText}>{error}</p>
                        <button
                            type="button"
                            onClick={refresh}
                            className={styles.retryBtn}
                        >
                            Retry
                        </button>
                    </div>
                ) : (
                    <SpecialEventFeature event={featured} />
                )}
            </div>
        </div>
    )
}
