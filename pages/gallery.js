import Head from 'next/head'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, X } from 'lucide-react'
import styles from '../styles/gallery.module.css'
import SponsorsSection from '../components/Home/Sponsors'

// Exact Figma 1920x2140 coordinates from node 10:1114 ("GALLERY - 2"):
// Top 8 images (y: 160..1043) + Bottom 6 images right below them (y: 1158..2068)
// Offsets account for the ~25px transparent soft-glow margin baked into each Figma PNG export
const GALLERY_IMAGES = [
    // --- Top 8 photos ---
    {
        src: '/gallery/figma/image 476.png',
        left: '4.43%',
        top: '6.40%',
        width: '17.97%',
        aspectRatio: '345 / 493',
    },
    {
        src: '/gallery/figma/image 481.png',
        left: '22.83%',
        top: '9.84%',
        width: '17.19%',
        aspectRatio: '330 / 470',
    },
    {
        src: '/gallery/figma/image 487.png',
        left: '40.50%',
        top: '10.64%',
        width: '17.66%',
        aspectRatio: '339 / 483',
    },
    {
        src: '/gallery/figma/image 488.png',
        left: '62.08%',
        top: '6.31%',
        width: '34.11%',
        aspectRatio: '655 / 453',
    },
    {
        src: '/gallery/figma/image 475.png',
        left: '4.43%',
        top: '29.49%',
        width: '15.99%',
        aspectRatio: '307 / 436',
    },
    {
        src: '/gallery/figma/image 478.png',
        left: '19.59%',
        top: '32.40%',
        width: '27.92%',
        aspectRatio: '536 / 374',
    },
    {
        src: '/gallery/figma/image 477.png',
        left: '47.54%',
        top: '32.79%',
        width: '27.34%',
        aspectRatio: '525 / 366',
    },
    {
        src: '/gallery/figma/image 486.png',
        left: '75.44%',
        top: '26.57%',
        width: '18.18%',
        aspectRatio: '349 / 499',
    },
    // --- Bottom 6 photos directly below ---
    {
        src: '/gallery/figma/image 484.png',
        left: '4.38%',
        top: '52.90%',
        width: '20.78%',
        aspectRatio: '399 / 573',
    },
    {
        src: '/gallery/figma/image 479.png',
        left: '61.46%',
        top: '54.63%',
        width: '35.05%',
        aspectRatio: '673 / 466',
    },
    {
        src: '/gallery/figma/image 489.png',
        left: '25.83%',
        top: '58.22%',
        width: '34.48%',
        aspectRatio: '662 / 459',
    },
    {
        src: '/gallery/figma/image 483.png',
        left: '69.53%',
        top: '77.52%',
        width: '25.16%',
        aspectRatio: '483 / 435',
    },
    {
        src: '/gallery/figma/image 485.png',
        left: '34.90%',
        top: '78.79%',
        width: '30.52%',
        aspectRatio: '586 / 408',
    },
    {
        src: '/gallery/figma/image 480.png',
        left: '3.75%',
        top: '79.44%',
        width: '29.43%',
        aspectRatio: '565 / 394',
    },
]

export default function GalleryPage() {
    const stageRef = useRef(null)
    const [lightboxIndex, setLightboxIndex] = useState(null)

    const allPhotos = useMemo(() => GALLERY_IMAGES.map((item) => item.src), [])

    const scrollToTopHalf = () => {
        stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    const scrollToBottomHalf = () => {
        if (!stageRef.current) return
        const rect = stageRef.current.getBoundingClientRect()
        const targetY = window.scrollY + rect.top + rect.height * 0.48
        window.scrollTo({ top: targetY, behavior: 'smooth' })
    }

    const closeLightbox = useCallback(() => setLightboxIndex(null), [])

    const showPrevPhoto = useCallback(() => {
        setLightboxIndex((prev) =>
            prev === null ? null : (prev - 1 + allPhotos.length) % allPhotos.length
        )
    }, [allPhotos.length])

    const showNextPhoto = useCallback(() => {
        setLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % allPhotos.length
        )
    }, [allPhotos.length])

    useEffect(() => {
        if (lightboxIndex === null) return
        const handleKey = (e) => {
            if (e.key === 'Escape') closeLightbox()
            if (e.key === 'ArrowLeft') showPrevPhoto()
            if (e.key === 'ArrowRight') showNextPhoto()
        }
        window.addEventListener('keydown', handleKey)
        return () => window.removeEventListener('keydown', handleKey)
    }, [lightboxIndex, closeLightbox, showPrevPhoto, showNextPhoto])

    return (
        <div className={styles.pageContainer}>
            <Head>
                <title>Glimpse Anwesha&apos;26 | Gallery</title>
                <meta
                    name="description"
                    content="Glimpse Anwesha'26 — Photo gallery of IIT Patna's annual cultural festival"
                />
            </Head>

            {/* Starry Night Sky Backdrop */}
            <div className={styles.skyBackdrop} aria-hidden="true">
                <img
                    src="/gallery/figma/sky-bg.jpg"
                    alt=""
                    decoding="async"
                    className={styles.skyClouds}
                />
            </div>

            {/* Frame 1: Intro Hero (GALLERY - 1) */}
            <section className={styles.heroSection}>
                <motion.div
                    className={styles.heroTitleBlock}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                >
                    <h1 className="sr-only">Glimpse Anwesha&apos;26</h1>
                    <img
                        src="/gallery/figma/glimpse-title.png"
                        alt=""
                        aria-hidden="true"
                        className={styles.heroTitleImg}
                    />
                </motion.div>
            </section>

            {/* All 14 Figma Photos (Top 8 + Bottom 6 directly below) */}
            <section
                ref={stageRef}
                className={styles.showcaseSection}
                aria-label="Anwesha gallery collage"
            >
                <div className={styles.collageStageWrap}>
                    <div className={styles.compactTitleBlock}>
                        <img
                            src="/gallery/figma/glimpse-title.png"
                            alt=""
                            aria-hidden="true"
                            className={styles.compactTitleImg}
                        />
                    </div>

                    <button
                        type="button"
                        className={styles.upBtn}
                        onClick={scrollToTopHalf}
                        aria-label="Scroll to top gallery photos"
                    >
                        <ChevronUp size={24} />
                    </button>

                    <button
                        type="button"
                        className={styles.downBtn}
                        onClick={scrollToBottomHalf}
                        aria-label="Scroll to more gallery photos"
                    >
                        <ChevronDown size={24} />
                    </button>

                    <div className={styles.collageCanvas}>
                        {GALLERY_IMAGES.map((slot, idx) => (
                            <button
                                key={`${slot.src}-${idx}`}
                                type="button"
                                className={styles.collageCard}
                                style={{
                                    left: slot.left,
                                    top: slot.top,
                                    width: slot.width,
                                    aspectRatio: slot.aspectRatio,
                                }}
                                onClick={() => setLightboxIndex(idx)}
                                aria-label={`Open Anwesha gallery photo ${idx + 1}`}
                            >
                                <img
                                    src={slot.src}
                                    alt={`Anwesha glimpse ${idx + 1}`}
                                    loading={idx < 4 ? 'eager' : 'lazy'}
                                    decoding="async"
                                    className={styles.collageImg}
                                />
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Sponsors Marquee Strip */}
            <div className={styles.sponsorsWrap}>
                <SponsorsSection />
            </div>

            {/* Lightbox Modal */}
            {lightboxIndex !== null && (
                <div
                    className={styles.lightboxBackdrop}
                    onClick={closeLightbox}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Gallery photo preview"
                >
                    <button
                        type="button"
                        className={`${styles.lightboxBtn} ${styles.lightboxClose}`}
                        onClick={closeLightbox}
                        aria-label="Close preview"
                    >
                        <X size={22} />
                    </button>
                    <button
                        type="button"
                        className={`${styles.lightboxBtn} ${styles.lightboxPrev}`}
                        onClick={(e) => {
                            e.stopPropagation()
                            showPrevPhoto()
                        }}
                        aria-label="Previous photo"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <div
                        className={styles.lightboxContent}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={allPhotos[lightboxIndex]}
                            alt={`Anwesha glimpse ${lightboxIndex + 1}`}
                            className={styles.lightboxImg}
                        />
                        <p className={styles.lightboxCaption}>
                            {lightboxIndex + 1} / {allPhotos.length}
                        </p>
                    </div>
                    <button
                        type="button"
                        className={`${styles.lightboxBtn} ${styles.lightboxNext}`}
                        onClick={(e) => {
                            e.stopPropagation()
                            showNextPhoto()
                        }}
                        aria-label="Next photo"
                    >
                        <ChevronRight size={24} />
                    </button>
                </div>
            )}
        </div>
    )
}
