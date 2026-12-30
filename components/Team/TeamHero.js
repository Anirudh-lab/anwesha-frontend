import { useEffect, useRef } from 'react'
import styles from './Team.module.css'

/** The home page's painted world in grey; colour sweeps in, then follows the pointer. */
export default function TeamHero() {
    const colourRef = useRef(null)

    const follow = (e) => {
        if (e.pointerType !== 'mouse') return
        const box = e.currentTarget.getBoundingClientRect()
        colourRef.current.style.setProperty('--x', `${e.clientX - box.left}px`)
        colourRef.current.style.setProperty('--y', `${e.clientY - box.top}px`)
    }

    useEffect(() => {
        // start the sweep only once the picture is there to be seen
        const img = colourRef.current.querySelector('img')
        const go = () => colourRef.current?.setAttribute('data-ready', '')
        if (img.complete) go()
        else img.addEventListener('load', go, { once: true })
        return () => img.removeEventListener('load', go)
    }, [])

    return (
        <section className={styles.hero} onPointerMove={follow}>
            <img
                src="/home27/hero/bg-clean-base-md.webp"
                alt=""
                className={styles.heroGrey}
                fetchpriority="high"
            />
            <div
                ref={colourRef}
                className={styles.heroColour}
                aria-hidden="true"
            >
                <img src="/home27/hero/bg-clean-color-md.webp" alt="" />
            </div>
            <div className={styles.heroShade} aria-hidden="true" />
            <div className={styles.heroText}>
                <h1>Team Anwesha</h1>
                <p>From the ordinary to the extraordinary</p>
            </div>
        </section>
    )
}
