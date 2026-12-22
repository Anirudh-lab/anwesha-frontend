import React, { useContext, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { ChevronDown, LogOut, Ticket, User, UserPlus } from 'lucide-react'
import { AuthContext } from '../../authContext'
import styles from './HeroSection.module.css'

const host = process.env.NEXT_PUBLIC_HOST || '/api/backend'

// Subtle floating festival light motes for cinematic stage atmosphere
const HERO_MOTES = [
    { left: '12%', top: '72%', size: 4, tone: 'gold', dur: 5.2, delay: 0.1 },
    { left: '21%', top: '34%', size: 3, tone: 'rose', dur: 6.4, delay: 0.6 },
    { left: '29%', top: '78%', size: 5, tone: 'gold', dur: 5.8, delay: 1.1 },
    { left: '38%', top: '24%', size: 3, tone: 'gold', dur: 4.9, delay: 0.4 },
    { left: '47%', top: '66%', size: 4, tone: 'rose', dur: 6.1, delay: 1.4 },
    { left: '56%', top: '30%', size: 4, tone: 'gold', dur: 5.5, delay: 0.3 },
    { left: '64%', top: '74%', size: 3, tone: 'rose', dur: 6.8, delay: 0.9 },
    { left: '72%', top: '42%', size: 5, tone: 'gold', dur: 5.3, delay: 1.6 },
    { left: '81%', top: '68%', size: 3, tone: 'gold', dur: 6.0, delay: 0.5 },
    { left: '88%', top: '28%', size: 4, tone: 'rose', dur: 5.7, delay: 1.2 },
]

/**
 * Hero section matching Figma Frame 239569 (3782:875):
 * monochrome-to-color festival collage, camera cutout parallax,
 * top-right account dropdown pill, and stacked Jaro CTA buttons.
 */
export default function HeroSection() {
    const router = useRouter()
    const auth = useContext(AuthContext)
    const isAuth = Boolean(auth?.isAuth)
    const user = auth?.state?.user || null
    const reduceMotion = useReducedMotion()

    const sectionRef = useRef(null)
    const menuRef = useRef(null)
    const [menuOpen, setMenuOpen] = useState(false)
    const [loggingOut, setLoggingOut] = useState(false)

    // Close profile dropdown on outside click or Escape.
    useEffect(() => {
        if (!menuOpen) return
        const handleClick = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false)
            }
        }
        const handleKey = (e) => {
            if (e.key === 'Escape') setMenuOpen(false)
        }
        document.addEventListener('mousedown', handleClick)
        window.addEventListener('keydown', handleKey)
        return () => {
            document.removeEventListener('mousedown', handleClick)
            window.removeEventListener('keydown', handleKey)
        }
    }, [menuOpen])

    // Cinematic GSAP entrance timeline, subtle scroll parallax, and gentle desktop pointer depth.
    useEffect(() => {
        if (reduceMotion) return
        gsap.registerPlugin(ScrollTrigger)

        let cleanupPointer = () => {}

        const ctx = gsap.context(() => {
            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
            tl.fromTo(
                '[data-hero-base]',
                { opacity: 0.15 },
                { opacity: 0.56, duration: 0.85 }
            )
                .fromTo(
                    '[data-hero-color]',
                    { opacity: 0, scale: 1.07 },
                    { opacity: 1, scale: 1, duration: 1.15 },
                    '-=0.65'
                )
                .fromTo(
                    '[data-hero-glow]',
                    { opacity: 0 },
                    { opacity: 0.72, duration: 1.0 },
                    '-=0.9'
                )
                .fromTo(
                    '[data-hero-camera]',
                    { y: 36, rotation: -3, opacity: 0 },
                    { y: 0, rotation: 0, opacity: 1, duration: 0.85 },
                    '-=0.75'
                )
                .fromTo(
                    '[data-hero-pill]',
                    { y: -12, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.55 },
                    '-=0.65'
                )
                .fromTo(
                    '[data-hero-cta]',
                    { y: 22, scale: 0.97, opacity: 0 },
                    { y: 0, scale: 1, opacity: 1, duration: 0.6, stagger: 0.12 },
                    '-=0.5'
                )

            // Subtle ambient breathing on hero spotlight glow, camera cutout, and light motes
            gsap.to('[data-hero-glow]', {
                opacity: 0.92,
                scale: 1.04,
                duration: 4.2,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
            })

            gsap.to('[data-hero-camera]', {
                y: -6,
                duration: 3.4,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
                delay: 0.9,
            })

            gsap.utils.toArray('[data-hero-mote]').forEach((mote, i) => {
                const cfg = HERO_MOTES[i] || { dur: 5.5, delay: 0 }
                gsap.fromTo(
                    mote,
                    { y: 12, opacity: 0.15 },
                    {
                        y: -26,
                        opacity: 0.78,
                        duration: cfg.dur,
                        delay: cfg.delay,
                        repeat: -1,
                        yoyo: true,
                        ease: 'sine.inOut',
                    }
                )
            })

            // Upward scale/drift avoids pulling the top edge down beneath the fixed navbar.
            gsap.to('[data-hero-parallax="collage"]', {
                scale: 1.06,
                yPercent: -4,
                transformOrigin: 'center top',
                ease: 'none',
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true,
                },
            })

            gsap.to('[data-hero-camera]', {
                yPercent: -16,
                ease: 'none',
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true,
                },
            })

            // Gentle pointer-driven parallax on desktop (skipped on touch devices)
            if (window.matchMedia('(pointer: fine)').matches && sectionRef.current) {
                const colorX = gsap.quickTo('[data-hero-color]', 'x', { duration: 0.6, ease: 'power2.out' })
                const colorY = gsap.quickTo('[data-hero-color]', 'y', { duration: 0.6, ease: 'power2.out' })
                const camX = gsap.quickTo('[data-hero-camera]', 'x', { duration: 0.65, ease: 'power2.out' })

                const onMove = (e) => {
                    const rect = sectionRef.current?.getBoundingClientRect()
                    if (!rect) return
                    const nx = (e.clientX - rect.left) / rect.width - 0.5
                    const ny = (e.clientY - rect.top) / rect.height - 0.5
                    colorX(nx * 10)
                    colorY(ny * 8)
                    camX(nx * -16)
                }

                const onLeave = () => {
                    colorX(0)
                    colorY(0)
                    camX(0)
                }

                const el = sectionRef.current
                el.addEventListener('mousemove', onMove)
                el.addEventListener('mouseleave', onLeave)
                cleanupPointer = () => {
                    el.removeEventListener('mousemove', onMove)
                    el.removeEventListener('mouseleave', onLeave)
                }
            }
        }, sectionRef)

        return () => {
            cleanupPointer()
            ctx.revert()
        }
    }, [reduceMotion])

    const handleLogout = () => {
        if (loggingOut) return
        setMenuOpen(false)
        const authHeaders = auth?.getAuthHeaders ? auth.getAuthHeaders() : {}
        if (auth?.token) {
            setLoggingOut(true)
            fetch(`${host}/user/logout`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...authHeaders },
                redirect: 'follow',
            })
                .catch(() => {})
                .finally(() => {
                    auth.logout()
                    router.push('/userLogin')
                    setLoggingOut(false)
                })
        } else {
            auth?.logout?.()
            router.push('/userLogin')
        }
    }

    return (
        <section ref={sectionRef} className={styles.hero} aria-label="Anwesha 2027 Hero">
            {/* Hidden semantic title for accessibility and SEO */}
            <h1 className={styles.srOnly}>
                Anwesha 2027 — Palingenesis Reverie, Annual Socio-Cultural Festival of IIT Patna
            </h1>

            {/* Layered monochrome base + masked full-color festival collage */}
            <div className={styles.collageWrap} data-hero-parallax="collage" aria-hidden="true">
                <img
                    src="/home27/hero/festival-collage-base.webp"
                    alt=""
                    data-hero-base
                    className={styles.collageBase}
                    loading="eager"
                />
                <div className={styles.collageColorMask} data-hero-color>
                    <img
                        src="/home27/hero/festival-collage-color.webp"
                        alt=""
                        className={styles.collageColor}
                        loading="eager"
                    />
                </div>
            </div>

            {/* Subtle warm festival ambient glow + drifting motes + vignette */}
            <div className={styles.ambientGlow} data-hero-glow aria-hidden="true" />
            <div className={styles.motesLayer} aria-hidden="true">
                {HERO_MOTES.map((mote, idx) => (
                    <span
                        key={idx}
                        data-hero-mote
                        className={`${styles.mote} ${
                            mote.tone === 'rose' ? styles.moteRose : styles.moteGold
                        }`}
                        style={{
                            left: mote.left,
                            top: mote.top,
                            width: `${mote.size}px`,
                            height: `${mote.size}px`,
                        }}
                    />
                ))}
            </div>
            <div className={styles.vignette} aria-hidden="true" />

            {/* Decorative vintage camera cutout from Figma bottom-left */}
            <div className={styles.cameraWrap} data-hero-camera aria-hidden="true">
                <img
                    src="/home27/hero/camera-cutout.webp"
                    alt=""
                    className={styles.cameraImg}
                />
            </div>

            {/* Top-right floating profile pill matching Group 48095874 */}
            <div className={styles.profileControl} data-hero-pill ref={menuRef}>
                <button
                    type="button"
                    className={styles.profilePill}
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    aria-label={isAuth ? 'Open account menu' : 'Open login and registration menu'}
                >
                    <span className={styles.avatarCircle} aria-hidden="true">
                        {isAuth && user?.full_name ? (
                            <span className={styles.avatarInitial}>
                                {user.full_name.charAt(0).toUpperCase()}
                            </span>
                        ) : (
                            <User size={22} strokeWidth={2.2} />
                        )}
                    </span>
                    <ChevronDown
                        size={22}
                        strokeWidth={2.4}
                        className={`${styles.chevron} ${menuOpen ? styles.chevronOpen : ''}`}
                        aria-hidden="true"
                    />
                </button>

                <AnimatePresence>
                    {menuOpen && (
                        <motion.div
                            role="menu"
                            className={styles.dropdown}
                            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.96 }}
                            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        >
                            {isAuth ? (
                                <>
                                    <div className={styles.dropdownHeader}>
                                        <span className={styles.dropdownName}>
                                            {user?.full_name || 'Anwesha Participant'}
                                        </span>
                                        {user?.anwesha_id && (
                                            <span className={styles.dropdownId}>
                                                {user.anwesha_id}
                                            </span>
                                        )}
                                    </div>
                                    <Link
                                        href="/profile"
                                        role="menuitem"
                                        className={styles.dropdownItem}
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <User size={16} />
                                        Profile
                                    </Link>
                                    <Link
                                        href="/anweshapass"
                                        role="menuitem"
                                        className={styles.dropdownItem}
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <Ticket size={16} />
                                        Get Passes
                                    </Link>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        className={`${styles.dropdownItem} ${styles.dropdownDanger}`}
                                        onClick={handleLogout}
                                        disabled={loggingOut}
                                    >
                                        <LogOut size={16} />
                                        {loggingOut ? 'Logging out…' : 'Log Out'}
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href={`/userLogin?callbackUrl=${encodeURIComponent(router.asPath)}`}
                                        role="menuitem"
                                        className={styles.dropdownItem}
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <User size={16} />
                                        Login
                                    </Link>
                                    <Link
                                        href="/userRegister"
                                        role="menuitem"
                                        className={styles.dropdownItem}
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <UserPlus size={16} />
                                        Register
                                    </Link>
                                    <Link
                                        href="/anweshapass"
                                        role="menuitem"
                                        className={styles.dropdownItem}
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <Ticket size={16} />
                                        Get Passes
                                    </Link>
                                </>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Stacked centered hero CTAs using Next.js Link for instant prefetching */}
            <div className={styles.ctaStack}>
                <Link
                    href="/userRegister"
                    prefetch
                    data-hero-cta
                    className={styles.ctaButton}
                >
                    REGISTER
                </Link>
                <Link
                    href="/anweshapass"
                    prefetch
                    data-hero-cta
                    className={styles.ctaButton}
                >
                    GET PASSES
                </Link>
            </div>
        </section>
    )
}
