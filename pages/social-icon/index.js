import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import styles from '../../styles/socialIcon.module.css'
import { usePointsConfig } from '../../components/SocialIcon/useSocialIcon'

const PAGE_URL = 'https://anwesha.iitp.ac.in/social-icon'
const PAGE_TITLE = 'Anwesha Social Icon | Anwesha 2027, IIT Patna'
const PAGE_DESCRIPTION =
    'Become an Anwesha Social Icon. Represent Anwesha 2027, IIT Patna on social media, bring your friends with your own referral code and climb the leaderboard for rewards.'

const fmt = (n) => Number(n || 0).toLocaleString('en-IN')

const reveal = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-80px' },
    transition: { duration: 0.5 },
}

const RESPONSIBILITIES = [
    'Create reels, posts and stories about Anwesha on your social media',
    'Share your referral code so friends sign up and register for events',
    'Put up posters and spread the word on your campus',
    'Connect us with brands that could sponsor the fest',
]

const PERKS = [
    'Official Anwesha Social Icon certificate',
    'Your content featured on Anwesha’s official handles',
    'Rewards that grow with your points (see below)',
    'A place on the Social Icon leaderboard',
    'Work closely with the Anwesha team and talented creators',
]

function pointsRows(cfg) {
    if (!cfg) return []
    const s = cfg.social
    const milestones = [...(cfg.milestones || [])].sort((a, b) => a.threshold - b.threshold)
    return [
        { label: 'Someone signs up with your referral code', points: `${fmt(cfg.referral_signup)} pts` },
        { label: 'Your referral registers for an event', points: `${fmt(cfg.event_registration)} pts` },
        { label: 'Your referral pays for a special event', points: `${fmt(cfg.paid_registration)} pts` },
        {
            label: 'Social media post (Reel, story, post, video)',
            sub: `${s.like} per like · ${s.comment} per comment · ${s.share} per share · ${s.save} per save · ${fmt(s.view_points * 1000)} per 1,000 views`,
            points: `${fmt(s.min_points)}+ pts`,
        },
        {
            label: 'Offline publicity (posters, standees, announcements)',
            sub: `Up to ${fmt(cfg.offline.max_points)} pts for standout work`,
            points: `${fmt(cfg.offline.default_points)} pts`,
        },
        {
            label: 'Sponsor lead',
            sub: `${fmt(cfg.sponsor?.SUBMITTED)} on submission · ${fmt(cfg.sponsor?.MEETING_SCHEDULED)} once a meeting is set · ${fmt(cfg.sponsor?.CONVERTED)} when the deal is signed`,
            points: `up to ${fmt(cfg.sponsor?.CONVERTED)} pts`,
        },
        ...(milestones.length
            ? [
                  {
                      label: 'College milestones',
                      sub: milestones.map((m) => `${m.threshold} sign-ups: ${fmt(m.points)}`).join(' · '),
                      points: `${fmt(milestones[0].points)}–${fmt(milestones[milestones.length - 1].points)} pts`,
                  },
              ]
            : []),
    ]
}

export default function SocialIconHome() {
    const config = usePointsConfig()
    const rows = pointsRows(config)
    const tiers = [...(config?.reward_tiers || [])].sort((a, b) => a.threshold - b.threshold)

    return (
        <div className={styles.page}>
            <Head>
                <title>{PAGE_TITLE}</title>
                <meta name="description" content={PAGE_DESCRIPTION} />
                <link rel="icon" href="/logo_no_bg.svg" />
                <link rel="canonical" href={PAGE_URL} key="canonical" />
                <meta property="og:type" content="website" key="og:type" />
                <meta property="og:url" content={PAGE_URL} key="og:url" />
                <meta property="og:title" content={PAGE_TITLE} key="og:title" />
                <meta property="og:description" content={PAGE_DESCRIPTION} key="og:description" />
                <meta property="og:image" content="https://anwesha.iitp.ac.in/social_icon_page/SIHeroImage.jpg" key="og:image" />
            </Head>

            <div className={styles.topbar} />

            <section className={styles.hero}>
                <Image
                    src="/social_icon_page/SIHeroImage.jpg"
                    alt="IIT Patna's Anwesha Social Icon"
                    width={1497}
                    height={751}
                    priority
                    sizes="100vw"
                    className={`${styles.heroImg} ${styles.heroPc}`}
                />
                <Image
                    src="/social_icon_page/SIHeroImage_mobile.jpg"
                    alt="IIT Patna's Anwesha Social Icon"
                    width={1499}
                    height={1060}
                    priority
                    sizes="100vw"
                    className={`${styles.heroImg} ${styles.heroMobile}`}
                />
                <div className={styles.heroActions}>
                    <Link href="/social-icon/register" className={styles.btn}>
                        Register
                    </Link>
                    <Link href="/social-icon/dashboard" className={styles.btnOutline}>
                        Dashboard
                    </Link>
                </div>
            </section>

            <section className={styles.section}>
                <motion.div className={styles.row} {...reveal}>
                    <Image src="/social_icon_page/tortoise.svg" alt="" width={472} height={536} className={styles.art} />
                    <div className={styles.board}>
                        <h2 className={styles.boardTitle}>Who is a Social Icon?</h2>
                        <p className={styles.lead}>
                            A Social Icon is the voice of Anwesha online. You tell your followers what&apos;s happening at IIT Patna&apos;s
                            fest, bring your friends along with your own referral code, and earn points for every bit of buzz you create.
                        </p>
                        <p className={styles.lead}>
                            It&apos;s separate from the Campus Ambassador program, with its own leaderboard and rewards.
                        </p>
                    </div>
                </motion.div>
            </section>

            <section className={styles.section}>
                <motion.div className={`${styles.row} ${styles.rowReverse}`} {...reveal}>
                    <Image src="/social_icon_page/diver.png" alt="" width={703} height={873} className={styles.art} />
                    <div className={styles.board}>
                        <h2 className={styles.boardTitle}>Responsibilities</h2>
                        <ul className={styles.list}>
                            {RESPONSIBILITIES.map((r) => (
                                <li key={r}>{r}</li>
                            ))}
                        </ul>
                    </div>
                </motion.div>
            </section>

            <section className={styles.section}>
                <motion.div className={styles.leaves} {...reveal}>
                    <Image src="/social_icon_page/leaf.svg" alt="" width={160} height={160} className={styles.leafLeft} />
                    <Image src="/social_icon_page/leaf.svg" alt="" width={160} height={160} className={styles.leafRight} />
                    <div className={styles.board} style={{ maxWidth: 760, margin: '0 auto' }}>
                        <h2 className={styles.boardTitle}>Perks</h2>
                        <ul className={styles.list}>
                            {PERKS.map((p) => (
                                <li key={p}>{p}</li>
                            ))}
                        </ul>
                    </div>
                </motion.div>
            </section>

            <section className={styles.section} id="points">
                <motion.div {...reveal}>
                    <h2 className={styles.tableHeading}>Earning Points</h2>
                    <p className={styles.tableNote}>Points are added automatically for referrals; your posts and proofs are reviewed by our team.</p>
                    <div className={styles.pointsTable} role="table" aria-label="How Social Icons earn points">
                        <div className={`${styles.pointsRow} ${styles.pointsHead}`} role="row">
                            <p role="columnheader">Activity</p>
                            <p role="columnheader">Points</p>
                        </div>
                        {rows.length === 0 ? (
                            <div className={styles.pointsRow} role="row">
                                <p role="cell">Loading the latest point values…</p>
                                <p role="cell">—</p>
                            </div>
                        ) : (
                            rows.map((r) => (
                                <div key={r.label} className={styles.pointsRow} role="row">
                                    <p role="cell">
                                        {r.label}
                                        {r.sub && <span className={styles.pointsSub}>{r.sub}</span>}
                                    </p>
                                    <p role="cell">{r.points}</p>
                                </div>
                            ))
                        )}
                    </div>
                </motion.div>
            </section>

            {tiers.length > 0 && (
                <section className={styles.section}>
                    <motion.div className={styles.row} {...reveal}>
                        <div className={styles.board}>
                            <h2 className={styles.boardTitle}>Rewards</h2>
                            <div className={styles.tiers}>
                                {tiers.map((t) => (
                                    <div key={t.tier} className={styles.tier}>
                                        <h3>
                                            {t.tier}
                                            <span>{fmt(t.threshold)} points</span>
                                        </h3>
                                        <p>{t.perks.join(' + ')}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <Image src="/social_icon_page/treasure.png" alt="" width={481} height={489} className={styles.art} />
                    </motion.div>
                </section>
            )}

            <section className={`${styles.section} ${styles.cta}`}>
                <h2>Ready to be the face of Anwesha?</h2>
                <p>
                    Register with your Anwesha account. Once approved, your dashboard gives you your referral code and a place to submit your
                    work. <Link href="/social-icon/leaderboard" style={{ color: '#ffc08f' }}>See the leaderboard</Link>.
                </p>
                <div className={styles.ctaActions}>
                    <Link href="/social-icon/register" className={`${styles.btnLight} ${styles.btnMd}`}>
                        Register
                    </Link>
                    <Link href="/social-icon/dashboard" className={`${styles.btnGhost} ${styles.btnMd}`}>
                        Dashboard
                    </Link>
                </div>
            </section>
        </div>
    )
}
