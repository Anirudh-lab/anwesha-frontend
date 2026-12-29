import styles from '../../styles/aboutUs.module.css'

const INTRO_PARAGRAPHS = [
    "Anwesha is the Annual Techno-Cultural-Management Extravaganza of Indian Institute of Technology Patna. The name Anwesha symbolizes, the quest for grandeur, opulence, creativity and perfection. Since its inception in 2010, it has turned out to be one of east India's biggest and most anticipated youth festivals, witnessing participation from all over the country. Anwesha puts forth an unparalleled multitude of events, meticulously fashioned to suit the interests of the computer geeks, gaming freaks, music and dance maniacs. The cultural delight of the fest, pro-nites, share the glamour of iconic rock bands, serenity of classical art forms and amusement of comedy shows.",
    "Anwesha 2024 is envisioned to be an innovative and cultural uplifting festival of togetherness in not just the state or region, but the whole nation. We have reimagined the lens through which we understand culture and celebration, deriving the cornerstones for this year's edition that shall drive forward our festival.",
]

export default function CoordinatorIntroduction() {
    return (
        <div className={styles.introBlock}>
            <h2 className={styles.subheading}>Anwesha&rsquo;26</h2>
            <div className={styles.paragraphs}>
                {INTRO_PARAGRAPHS.map((text, index) => (
                    <p key={index} className={styles.bodyText}>
                        {text}
                    </p>
                ))}
            </div>
        </div>
    )
}
