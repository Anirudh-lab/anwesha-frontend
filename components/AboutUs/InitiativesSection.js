import InitiativeItem from './InitiativeItem'
import styles from '../../styles/aboutUs.module.css'

const INITIATIVES = [
    {
        heading: 'EXPANDING THE CULTURAL LANDSCAPE & NURTURING INDEPENDENT TALENT',
        bullets: [
            'We strive to expand the entire cultural landscape by introducing unconventional or less-explored forms of art and culture, such as graffiti & mural art, indie cinema, spoken word, calligraphy and much more.',
            'With the expanding music palette of Indian audiences after the internet arrived, Anwesha 2024 is at the converging point to introduce independent music and art at college festivals.',
        ],
    },
    {
        heading: 'CREATING A SUSTAINABLE FEST',
        bullets: [
            'As a major festival with massive footfall, we are aware of the enormous resource consumption and consequent waste generated throughout this festival. Anwesha\u201924 shall focus on bringing a sustainable lifestyle & culture to the mainstream.',
            'This is a major concern for us, and thus we will be adopting a zero-waste model for our festival.',
        ],
    },
    {
        heading: 'CONNECTING BACK TO OUR ROOTS',
        bullets: [
            'Anwesha values the role our local artisans, craftsmen and others play in our community. Our vision at Anwesha is a fest for everybody - one that embraces the lesser privileged gems of society.',
            'The folk culture in Bihar is immense - from Madhubani to Yampuri, Jat-Jatin to bamboo & pottery craft; we would be delighted to accommodate it all in Anwesha 2k24.',
        ],
    },
    {
        heading: 'ENTERING UNEXPLORED DOMAINS: TECH & INNOVATION',
        bullets: [
            'Being a premier technological institute of the nation, technology and innovation run in our blood. Thus we are on a constant quest for cutting edge technology to be integrated into our fest.',
            'We are embarking on a journey to bring you the future through exciting concepts like the Metaverse, NFTs, and a festival passport.',
        ],
    },
]

export default function InitiativesSection() {
    return (
        <section
            id="initiatives"
            className={styles.initiativesSection}
            aria-labelledby="initiatives-heading"
        >
            <div className={styles.initiativesContent}>
                <h2 id="initiatives-heading" className={styles.initiativesHeading}>
                    Initiatives
                </h2>

                <div className={styles.initiativesList}>
                    {INITIATIVES.map((item, idx) => (
                        <InitiativeItem
                            key={item.heading}
                            heading={item.heading}
                            bullets={item.bullets}
                            attachRadio={idx === INITIATIVES.length - 1}
                        />
                    ))}
                </div>
            </div>
        </section>
    )
}
