import React, { useEffect, useRef } from 'react'
import Link from 'next/link'
import { useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { MapPin, ShieldCheck, Ticket, Users } from 'lucide-react'
import { formatINR } from '../../../lib/fest'
import { bedsLeft, useFestCatalog } from '../../../lib/useFestCatalog'
import CampusSkyline from './CampusSkyline'
import { MarbleButton } from '../shared/HomePrimitives'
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

// Each building is its own cutout. Light positions are percentages of that cutout.
const BUILDINGS = [
    {
        variant: 'BASIC',
        name: 'Basic stay',
        text: 'A bed in a big shared hall. Separate halls for men and women.',
        src: '/home27/stay/layer-hall.webp',
        size: [1162, 780],
        alt: 'Miniature shared hall with five beds under string lights',
        className: styles.hall,
        bulbs: [[24.4, 8.1], [31.1, 11.7], [37.5, 12.4], [44.1, 14.4], [50.5, 18.1], [56.8, 18.8], [63.5, 20.8], [69.9, 24.5], [76.2, 25.2], [82.8, 27.3], [89.2, 30.9], [95.6, 31.7]],
        lamp: [91.4, 68.6],
    },
    {
        variant: 'PRO',
        name: 'Pro stay',
        text: 'A two-bed room, separate for men and women.',
        src: '/home27/stay/layer-room.webp',
        size: [746, 704],
        alt: 'Miniature two-bed room with a bedside lamp and round rug',
        className: styles.room,
        bulbs: [[38.2, 8.8], [48.8, 13.2], [59.6, 14.2], [70.2, 16.6], [81.2, 20.8], [91.8, 21.5]],
        lamp: [89.1, 67.8],
    },
]

const soldOut = (entry) => bedsLeft(entry, 'MALE') + bedsLeft(entry, 'FEMALE') <= 0

function Building({ item, offer }) {
    return (
        <article className={`${styles.building} ${item.className}`}>
            {/* Three nested layers: scroll depth, entrance, then hover, so none fights another. */}
            <div className={styles.model} data-stay-depth={item.variant === 'PRO' ? '-7' : '-3'}>
                <div className={styles.modelLift} data-stay-building>
                    <span className={styles.ground} aria-hidden="true" />
                    <img
                        src={item.src}
                        width={item.size[0]}
                        height={item.size[1]}
                        alt={item.alt}
                        className={styles.modelImg}
                        loading="lazy"
                    />
                    <span className={styles.lights} aria-hidden="true">
                        {item.bulbs.map(([x, y], i) => (
                            <i
                                key={x}
                                className={styles.bulb}
                                style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * -0.7) % 3}s` }}
                            />
                        ))}
                        <i className={styles.lamp} style={{ left: `${item.lamp[0]}%`, top: `${item.lamp[1]}%` }} />
                    </span>
                </div>
            </div>
            <div className={styles.callout} data-stay-copy>
                <h3 className={styles.tierTitle}>{item.name}</h3>
                <p className={styles.tierDesc}>{item.text}</p>
                {offer && (
                    <p className={styles.tierPrice}>
                        {soldOut(offer) ? 'Sold out' : `${formatINR(offer.price)} for all 3 days`}
                    </p>
                )}
            </div>
        </article>
    )
}

/**
 * Stay on Campus as a miniature night-time campus. Sky, skyline (two depths), grounds,
 * each building and every light are separate layers that move at their own rate.
 */
export default function StayOnCampus() {
    const sectionRef = useRef(null)
    const reduceMotion = useReducedMotion()
    const { loading, stayOpen, stayVariants } = useFestCatalog()
    // Only rooms that can still be booked may set the "from" price.
    const openPrices = stayVariants
        .filter((entry) => !soldOut(entry))
        .map((entry) => Number(entry.price))
        .filter(Number.isFinite)
    const allSoldOut = stayOpen && stayVariants.every(soldOut)

    useEffect(() => {
        if (reduceMotion) return undefined
        gsap.registerPlugin(ScrollTrigger)
        const section = sectionRef.current
        let observer

        const ctx = gsap.context(() => {
            const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
            tl.from('[data-stay-header]', { y: 24, autoAlpha: 0, duration: 0.7 }, 0)
                // The buildings are set down on the campus one after the other, then lit.
                .from('[data-stay-building]', { y: -70, autoAlpha: 0, duration: 0.95, stagger: 0.22, ease: 'back.out(1.2)' }, 0.15)
                .from(`.${styles.lights}`, { autoAlpha: 0, duration: 0.5, stagger: 0.22 }, 0.95)
                .from('[data-stay-copy]', { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.12 }, 0.8)
                .from('[data-stay-feature]', { y: 16, autoAlpha: 0, duration: 0.5, stagger: 0.08 }, 1.1)

            // Nearer layers travel further as the page scrolls.
            gsap.utils.toArray('[data-stay-depth]').forEach((layer) => {
                const depth = Number(layer.dataset.stayDepth)
                gsap.fromTo(
                    layer,
                    { yPercent: -depth / 2 },
                    {
                        yPercent: depth / 2,
                        ease: 'none',
                        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
                    }
                )
            })

            observer = new IntersectionObserver(
                ([entry]) => {
                    if (!entry.isIntersecting) return
                    tl.play()
                    observer.disconnect()
                },
                { threshold: 0.12 }
            )
            observer.observe(section)
        }, sectionRef)

        return () => {
            observer?.disconnect()
            ctx.revert()
        }
    }, [reduceMotion])

    return (
        <section ref={sectionRef} id="stay-on-campus" className={styles.section} aria-labelledby="stay-heading">
            <div className={styles.sky} aria-hidden="true" />
            <div className={styles.horizon}>
                <CampusSkyline />
            </div>
            <div className={styles.grounds} aria-hidden="true" />
            <div className={styles.vignette} aria-hidden="true" />

            <div className={styles.inner}>
                <header className={styles.header} data-stay-header>
                    <h2 id="stay-heading" className={styles.heading}>
                        STAY ON CAMPUS
                    </h2>
                    <p className={styles.subtitle}>SLEEP WHERE THE FEST HAPPENS, ALL 3 DAYS</p>
                </header>

                <div className={styles.diorama}>
                    {BUILDINGS.map((item) => (
                        <Building
                            key={item.variant}
                            item={item}
                            offer={stayVariants.find((entry) => entry.variant === item.variant)}
                        />
                    ))}
                </div>

                <div className={styles.ctaWrap} data-stay-copy>
                    {loading ? (
                        <span className={styles.statusBtn} aria-live="polite">
                            CHECKING AVAILABILITY
                        </span>
                    ) : allSoldOut ? (
                        <span className={styles.statusBtn}>ALL STAYS SOLD OUT</span>
                    ) : stayOpen ? (
                        <Link href="/anweshapass#stay" className={styles.liveBtn}>
                            BOOK WITH YOUR PASS
                            {openPrices.length ? ` · FROM ${formatINR(Math.min(...openPrices))}` : ''}
                        </Link>
                    ) : (
                        <MarbleButton size="lg" href="/accommodation">
                            BOOKING OPENS SOON
                        </MarbleButton>
                    )}
                </div>

                <ul className={styles.features}>
                    {FEATURES.map(({ icon: Icon, title, text }) => (
                        <li key={title} className={styles.feature} data-stay-feature>
                            <Icon size={20} strokeWidth={1.7} className={styles.featureIcon} aria-hidden="true" />
                            <div>
                                <h4 className={styles.featureTitle}>{title}</h4>
                                <p className={styles.featureText}>{text}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
