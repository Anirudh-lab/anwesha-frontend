import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import TeamCard from './TeamCard'
import styles from './Team.module.css'

const TONES = [
    'pink',
    'mist',
    'cream',
    'marigold',
    'coral',
    'sky',
    'teal',
    'violet',
]

/** A committee: its heading, then its people in one staggered line of pills. */
export default function TeamSection({ section, index }) {
    const ref = useRef(null)
    const { members } = section

    useEffect(() => {
        const cards = [...ref.current.querySelectorAll('[data-card]')]

        // Pills open one after another as the row scrolls in.
        const enter = new IntersectionObserver(
            (entries) => {
                entries
                    .filter((e) => e.isIntersecting)
                    .forEach(({ target }, i) => {
                        target.style.setProperty('--delay', `${i * 90}ms`)
                        target.dataset.in = ''
                        enter.unobserve(target)
                    })
            },
            { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
        )
        cards.forEach((card) => enter.observe(card))

        // No hover on touch screens: whoever is in the middle of the screen gets the colour.
        let centre = null
        if (window.matchMedia('(hover: none)').matches) {
            centre = new IntersectionObserver(
                (entries) =>
                    entries.forEach(({ target, isIntersecting }) =>
                        target.toggleAttribute('data-lit', isIntersecting)
                    ),
                { rootMargin: '-46% 0px -46% 0px' }
            )
            cards.forEach((card) => centre.observe(card))
        }

        // Neighbouring pills drift against each other with the scroll.
        gsap.registerPlugin(ScrollTrigger)
        const media = gsap.matchMedia()
        media.add('(prefers-reduced-motion: no-preference)', () => {
            cards.forEach((card, i) => {
                const by = i % 2 ? -26 : 26
                gsap.fromTo(
                    card.firstElementChild,
                    { y: by },
                    {
                        y: -by,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: card,
                            start: 'top bottom',
                            end: 'bottom top',
                            scrub: 0.6,
                        },
                    }
                )
            })
        })

        return () => {
            enter.disconnect()
            centre?.disconnect()
            media.revert()
        }
    }, [members])

    return (
        <section
            ref={ref}
            className={styles.section}
            aria-labelledby={`team-${section.key}`}
        >
            <h2 id={`team-${section.key}`} className={styles.heading}>
                {section.titleLine1} {section.titleLine2}
            </h2>
            <ul className={styles.row} data-count={Math.min(members.length, 6)}>
                {members.map((member, i) => (
                    <TeamCard
                        key={`${member.name}-${member.image}`}
                        member={member}
                        tone={TONES[(index * 3 + i) % TONES.length]}
                        eager={index === 0}
                    />
                ))}
            </ul>
        </section>
    )
}
