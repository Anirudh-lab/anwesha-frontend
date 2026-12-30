import { useState } from 'react'
import { Instagram, Linkedin, Mail } from 'lucide-react'
import { getDriveImageCandidates } from '../../lib/teamSheet'
import portraits from './portraits.json'
import styles from './Team.module.css'

const PLACEHOLDER = '/ourteam/member-placeholder.png'

const driveId = (url) =>
    url
        ?.match(/\/d\/([\w-]+)|[?&]id=([\w-]+)/)
        ?.slice(1)
        .find(Boolean)

const isHttpUrl = (url) =>
    typeof url === 'string' && /^https?:\/\//i.test(url.trim())
const isEmail = (email) =>
    typeof email === 'string' &&
    email.includes('@') &&
    email.trim().toLowerCase() !== 'user@example.com'

/**
 * One person in a tall colour pill. Portraits are black and white until the card is
 * hovered, focused, or (on touch) scrolled to the middle of the screen.
 */
export default function TeamCard({ member, tone, eager }) {
    const id = driveId(member.image)
    const hasCutout = portraits.includes(id)
    // A cut-out portrait if one was prepared for this photo, then the photo itself.
    const sources = [
        ...(hasCutout ? [`/ourteam/portraits/${id}.webp`] : []),
        ...getDriveImageCandidates(member.image),
    ]
    const [attempt, setAttempt] = useState(0)
    const src = sources[Math.min(attempt, sources.length - 1)]
    const isCutout = hasCutout && attempt === 0
    const name = member.name.trim()

    const links = [
        isEmail(member.email) && {
            href: `mailto:${member.email.trim()}`,
            label: `Email ${name}`,
            Icon: Mail,
        },
        isHttpUrl(member.linkedin) && {
            href: member.linkedin.trim(),
            label: `${name} on LinkedIn`,
            Icon: Linkedin,
        },
        isHttpUrl(member.instagram) && {
            href: member.instagram.trim(),
            label: `${name} on Instagram`,
            Icon: Instagram,
        },
    ].filter(Boolean)

    return (
        <li className={styles.slot} data-card="">
            <div className={styles.lift}>
                <article className={styles.pill} data-tone={tone}>
                    <header className={styles.who}>
                        <h3>{name}</h3>
                        <p>{member.role}</p>
                    </header>
                    <img
                        src={src}
                        alt={src === PLACEHOLDER ? '' : `Portrait of ${name}`}
                        className={isCutout ? styles.cutout : styles.photo}
                        loading={eager ? 'eager' : 'lazy'}
                        decoding="async"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        onError={() =>
                            setAttempt((n) =>
                                Math.min(n + 1, sources.length - 1)
                            )
                        }
                    />
                    {links.length > 0 && (
                        <div className={styles.links}>
                            {links.map(({ href, label, Icon }) => (
                                <a
                                    key={label}
                                    href={href}
                                    aria-label={label}
                                    {...(href.startsWith('http')
                                        ? {
                                              target: '_blank',
                                              rel: 'noopener noreferrer',
                                          }
                                        : {})}
                                >
                                    <Icon size={18} aria-hidden="true" />
                                </a>
                            ))}
                        </div>
                    )}
                </article>
            </div>
        </li>
    )
}
