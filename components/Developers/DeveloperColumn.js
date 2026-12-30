import { useState } from 'react'
import { Instagram, Linkedin } from 'lucide-react'
import { getDriveImageCandidates } from '../../lib/teamSheet'
import { cutoutsOf } from '../Team/portraits'
import styles from './Developers.module.css'

const handleOf = (url) => url?.match(/instagram\.com\/([\w.]+)/i)?.[1]

export default function DeveloperColumn({
    member,
    index,
    colour,
    active,
    onPick,
}) {
    const cutouts = cutoutsOf(member)
    // A cut-out if one was prepared for this photo, then the photo itself
    const sources = [
        ...(cutouts ? [cutouts.full] : []),
        ...getDriveImageCandidates(member.image),
    ]
    const [attempt, setAttempt] = useState(0)
    const isCutout = Boolean(cutouts) && attempt === 0
    const handle = handleOf(member.instagram)

    return (
        <li
            className={styles.column}
            data-active={active || undefined}
            style={{ '--colour': colour, '--n': index }}
            onPointerEnter={(e) => e.pointerType === 'mouse' && onPick()}
            onClick={onPick}
            onFocus={onPick}
        >
            <div className={styles.portrait}>
                <div className={styles.figure}>
                    <img
                        src={sources[Math.min(attempt, sources.length - 1)]}
                        alt={`Portrait of ${member.name}`}
                        className={isCutout ? styles.cutout : styles.photo}
                        style={
                            isCutout
                                ? { '--light': cutouts.face[3] }
                                : undefined
                        }
                        draggable={false}
                        referrerPolicy="no-referrer"
                        onError={() =>
                            setAttempt((n) =>
                                Math.min(n + 1, sources.length - 1)
                            )
                        }
                    />
                </div>
            </div>
            <div className={styles.plate}>
                <h2>{member.name}</h2>
                {handle && (
                    <a
                        className={styles.handle}
                        href={member.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${member.name} on Instagram, @${handle}`}
                    >
                        <Instagram size={16} aria-hidden="true" />
                        <span>@{handle}</span>
                    </a>
                )}
                {member.linkedin && (
                    <a
                        className={styles.badge}
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${member.name} on LinkedIn`}
                    >
                        <Linkedin size={18} aria-hidden="true" />
                    </a>
                )}
            </div>
        </li>
    )
}
