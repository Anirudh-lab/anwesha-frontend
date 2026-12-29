import Link from 'next/link'
import { useState } from 'react'
import { DEFAULT_POSTER, resolveLocalPoster } from './eventsData'
import styles from '../../styles/events.module.css'

export default function EventCard({ event, variant = 'grid', eager = false }) {
    const [imgSrc, setImgSrc] = useState(event.poster || DEFAULT_POSTER)
    const [imgFailed, setImgFailed] = useState(false)

    const isPlaceholder = imgFailed || !imgSrc || imgSrc === DEFAULT_POSTER
    // Local archived poster PNGs in public/events/ already have their title & subtitle baked into the artwork
    const hasBakedText = !isPlaceholder && event.isArchived && imgSrc.startsWith('/events/')

    const handleImageError = () => {
        const localFallback = resolveLocalPoster(event.title)
        if (localFallback && imgSrc !== localFallback) {
            setImgSrc(localFallback)
        } else {
            setImgFailed(true)
        }
    }

    const subtitle = event.subtitle || event.club || ''

    const cardClass = [
        styles.posterCard,
        variant === 'spotlight-center' && styles.spotlightCenter,
        variant === 'spotlight-side' && styles.spotlightSide,
        variant === 'grid-center-top' && styles.gridCenterTop,
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <article className={cardClass}>
            <Link
                href={event.href}
                className={styles.posterLink}
                aria-label={`${event.title}${subtitle ? ` — ${subtitle}` : ''}`}
            >
                {isPlaceholder ? (
                    <div className={styles.posterFallback}>
                        <span className={styles.posterFallbackTitle}>{event.title}</span>
                        <span className={styles.posterFallbackSub}>
                            {subtitle || 'Poster coming soon'}
                        </span>
                    </div>
                ) : (
                    <>
                        <img
                            src={imgSrc}
                            alt={`${event.title}${subtitle ? ` — ${subtitle}` : ''}`}
                            loading={eager ? 'eager' : 'lazy'}
                            onError={handleImageError}
                            className={styles.posterImage}
                        />
                        {!hasBakedText && (
                            <>
                                <div className={styles.posterScrim} aria-hidden="true" />
                                <div className={styles.posterCaption}>
                                    <h3 className={styles.posterTitle}>{event.title}</h3>
                                    {subtitle && (
                                        <p className={styles.posterSubtitle}>{subtitle}</p>
                                    )}
                                </div>
                            </>
                        )}
                        {hasBakedText && (
                            <h3 className={styles.srOnly}>{event.title}</h3>
                        )}
                    </>
                )}
            </Link>
        </article>
    )
}
