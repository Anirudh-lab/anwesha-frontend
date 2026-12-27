import CoordinatorIntroduction from './CoordinatorIntroduction'
import styles from '../../styles/aboutUs.module.css'

export default function CoordinatorsSection() {
    return (
        <section
            id="coordinators"
            className={styles.coordinatorsSection}
            aria-labelledby="coordinators-heading"
        >
            <div className={styles.headingWrap}>
                <h1 id="coordinators-heading" className={styles.srOnly}>
                    Coordinators
                </h1>
                <img
                    src="/assets/about/coordinators-heading.png"
                    alt=""
                    width={1657}
                    height={202}
                    aria-hidden="true"
                    className={styles.coordinatorsWordmark}
                />
            </div>

            <CoordinatorIntroduction />
        </section>
    )
}
