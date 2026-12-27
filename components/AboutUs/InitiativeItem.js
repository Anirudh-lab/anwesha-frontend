import styles from '../../styles/aboutUs.module.css'

export default function InitiativeItem({ heading, bullets, attachRadio = false }) {
    return (
        <article className={styles.initiativeItem}>
            <h3 className={styles.initiativeHeading}>{heading}</h3>
            <ul className={styles.bulletList}>
                {bullets.map((text, index) => {
                    const isLastWithRadio = attachRadio && index === bullets.length - 1
                    return (
                        <li
                            key={index}
                            className={`${styles.bulletItem} ${isLastWithRadio ? styles.lastBulletWithRadio : ''}`}
                        >
                            {isLastWithRadio && (
                                <span className={styles.radioAnchor} aria-hidden="true">
                                    <img
                                        src="/assets/about/music-notes-tight.png"
                                        alt=""
                                        loading="lazy"
                                        className={styles.musicNotesDecor}
                                    />
                                    <img
                                        src="/assets/about/vintage-radio-tight.png"
                                        alt=""
                                        loading="lazy"
                                        className={styles.vintageRadio}
                                    />
                                </span>
                            )}
                            <span className={styles.bulletText}>{text}</span>
                        </li>
                    )
                })}
            </ul>
        </article>
    )
}
