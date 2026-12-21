import React from 'react'
import styles from './HomePrimitives.module.css'

/**
 * Reusable marble-textured pill button used across Explore Events,
 * Gallery Filmstrip, Official Merchandise, and Aftermovie sections
 * to match Figma Frame 239568.
 */
export function MarbleButton({
    children,
    onClick,
    href,
    size = 'lg',
    className = '',
    ariaLabel,
    type = 'button',
}) {
    const textureSrc =
        size === 'sm'
            ? '/home27/merchandise/btn-marble.png'
            : '/home27/gallery/btn-marble-lg.png'

    const classes = [
        styles.marbleBtn,
        size === 'sm' ? styles.marbleBtnSm : styles.marbleBtnLg,
        className,
    ]
        .filter(Boolean)
        .join(' ')

    const inner = (
        <>
            <img
                src={textureSrc}
                alt=""
                aria-hidden="true"
                className={styles.marbleBg}
            />
            <span className={styles.marbleLabel}>{children}</span>
        </>
    )

    if (href) {
        return (
            <a href={href} className={classes} aria-label={ariaLabel} onClick={onClick}>
                {inner}
            </a>
        )
    }

    return (
        <button
            type={type}
            className={classes}
            onClick={onClick}
            aria-label={ariaLabel}
        >
            {inner}
        </button>
    )
}

/**
 * Subtle viewfinder corner ticks layered on obsidian-textured sections
 * (Official Merchandise, Gallery, Aftermovie, Theme) matching Figma Frame 239568.
 */
export function SectionFrameMarks() {
    return (
        <div className={styles.frameMarks} aria-hidden="true">
            <span className={`${styles.mark} ${styles.topLeft}`} />
            <span className={`${styles.mark} ${styles.topRight}`} />
            <span className={`${styles.mark} ${styles.bottomLeft}`} />
            <span className={`${styles.mark} ${styles.bottomRight}`} />
        </div>
    )
}
