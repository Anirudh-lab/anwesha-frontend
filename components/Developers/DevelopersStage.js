import { useRef, useState } from 'react'
import DeveloperColumn from './DeveloperColumn'
import styles from './Developers.module.css'

const COLOURS = ['#ff7bd0', '#b9ff12', '#ffd44f', '#9b8cff']
const colourOf = (index) => COLOURS[index % COLOURS.length]
const TITLE = 'Developers'

/** One giant word. Its letters roll up into place when it is shown and out when it isn't. */
function Word({ text, shown }) {
    return (
        <span
            className={styles.word}
            data-shown={shown || undefined}
            style={{ '--fit': Math.min(1, TITLE.length / text.length) }}
        >
            {[...text].map((letter, i) => (
                <span key={i} style={{ '--i': i }}>
                    {letter}
                </span>
            ))}
        </span>
    )
}

/**
 * The web team as colour columns. Picking someone floods the whole stage with their colour
 * and rolls the title over to their name.
 */
export default function DevelopersStage({ members, failed }) {
    const stageRef = useRef(null)
    const [active, setActive] = useState(null)

    // Portraits lean after the mouse; CSS does the rest.
    const follow = (event) => {
        if (event.pointerType !== 'mouse') return
        const x = event.clientX / window.innerWidth - 0.5
        stageRef.current.style.setProperty('--mx', x.toFixed(3))
    }

    return (
        <div
            ref={stageRef}
            className={styles.stage}
            data-flooded={active !== null || undefined}
            onPointerMove={follow}
        >
            <div className={styles.floods} aria-hidden="true">
                {members.map((member, i) => (
                    <span
                        key={member.name}
                        data-on={active === i || undefined}
                        style={{
                            '--colour': colourOf(i),
                            '--from': `${((i + 0.5) / members.length) * 100}%`,
                        }}
                    />
                ))}
            </div>

            <header className={styles.title}>
                <h1 aria-label={TITLE}>
                    <span aria-hidden="true" className={styles.words}>
                        <Word text={TITLE} shown={active === null} />
                        {members.map((member, i) => (
                            <Word
                                key={member.name}
                                text={member.name.split(/\s+/)[0]}
                                shown={active === i}
                            />
                        ))}
                    </span>
                </h1>
                <p>The Web &amp; App team behind Anwesha 2027</p>
            </header>

            {members.length > 0 ? (
                <ul
                    className={styles.columns}
                    onPointerLeave={(e) =>
                        e.pointerType === 'mouse' && setActive(null)
                    }
                    onBlur={(e) =>
                        !e.currentTarget.contains(e.relatedTarget) &&
                        setActive(null)
                    }
                >
                    {members.map((member, i) => (
                        <DeveloperColumn
                            key={member.name}
                            member={member}
                            index={i}
                            colour={colourOf(i)}
                            active={active === i}
                            onPick={() => setActive(i)}
                        />
                    ))}
                </ul>
            ) : (
                <p className={styles.status} role="status">
                    {failed
                        ? 'The developers didn’t load. Refresh the page to try again.'
                        : 'Loading the developers…'}
                </p>
            )}
        </div>
    )
}
