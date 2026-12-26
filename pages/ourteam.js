import Head from 'next/head'
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import styles from '../styles/ourteam.module.css'
import {
    COMMITTEE_DEFINITIONS,
    fetchTeamSectionsFromSheet,
    getMemberImageStyle,
} from '../lib/teamSheet'

const LANTERNS = [
    { id: 1, src: '/ourteam/lantern-1.svg', className: styles.lantern1, delay: 0.05, floatY: -10, duration: 4.6 },
    { id: 2, src: '/ourteam/lantern-2.svg', className: styles.lantern2, delay: 0.18, floatY: -8, duration: 5.2 },
    { id: 3, src: '/ourteam/lantern-3.svg', className: styles.lantern3, delay: 0.1, floatY: -12, duration: 4.9 },
    { id: 4, src: '/ourteam/lantern-4.svg', className: styles.lantern4, delay: 0.28, floatY: -7, duration: 4.2 },
    { id: 5, src: '/ourteam/lantern-5.svg', className: styles.lantern5, delay: 0.22, floatY: -6, duration: 4.8 },
    { id: 6, src: '/ourteam/lantern-6.svg', className: styles.lantern6, delay: 0.32, floatY: -7, duration: 5.0 },
    { id: 7, src: '/ourteam/lantern-7.svg', className: styles.lantern7, delay: 0.14, floatY: -8, duration: 4.4 },
]

const isValidHttpUrl = (url) =>
    typeof url === 'string' && /^https?:\/\//i.test(url.trim())

const isValidEmail = (email) =>
    typeof email === 'string' &&
    email.trim().length > 0 &&
    email.trim().toLowerCase() !== 'user@example.com'

function TeamMemberCard({ item, defaultRole }) {
    const [flipped, setFlipped] = useState(false)
    const [imgSrc, setImgSrc] = useState(item.image || '/ourteam/member-placeholder.png')

    const mailHref = isValidEmail(item.email) ? `mailto:${item.email.trim()}` : null
    const linkedinHref = isValidHttpUrl(item.linkedin) ? item.linkedin.trim() : null
    const instagramHref = isValidHttpUrl(item.instagram) ? item.instagram.trim() : null

    const socialItems = [
        mailHref && {
            key: 'mail',
            href: mailHref,
            icon: '/ourteam/icon-mail.svg',
            label: `Email ${item.name}`,
            external: false,
        },
        linkedinHref && {
            key: 'linkedin',
            href: linkedinHref,
            icon: '/ourteam/icon-linkedin.svg',
            label: `${item.name} on LinkedIn`,
            external: true,
        },
        instagramHref && {
            key: 'instagram',
            href: instagramHref,
            icon: '/ourteam/icon-instagram.svg',
            label: `${item.name} on Instagram`,
            external: true,
        },
    ].filter(Boolean)

    return (
        <div className={styles.memberCard}>
            <div
                className={`${styles.cardMediaWrap} ${flipped ? styles.cardMediaWrapFlipped : ''}`}
                onClick={() => setFlipped((prev) => !prev)}
                role="button"
                tabIndex={0}
                aria-label={`${item.name} contact links`}
                onKeyDown={(e) => {
                    if (
                        e.target === e.currentTarget &&
                        (e.key === 'Enter' || e.key === ' ')
                    ) {
                        e.preventDefault()
                        setFlipped((prev) => !prev)
                    }
                }}
            >
                <div className={styles.flipInner}>
                    <div className={styles.flipFront}>
                        <img
                            src={imgSrc}
                            alt=""
                            aria-hidden="true"
                            className={styles.memberPhotoBackdrop}
                        />
                        <img
                            src={imgSrc}
                            alt={item.name}
                            className={styles.memberPhoto}
                            style={
                                item.imageFit || item.imagePosition || item.imageTransform
                                    ? {
                                          objectFit: item.imageFit,
                                          objectPosition: item.imagePosition,
                                          transform: item.imageTransform,
                                          transformOrigin: item.imageOrigin,
                                      }
                                    : undefined
                            }
                            onError={() => {
                                if (imgSrc !== '/ourteam/member-placeholder.png') {
                                    setImgSrc('/ourteam/member-placeholder.png')
                                }
                            }}
                        />
                    </div>
                    <div className={styles.flipBack}>
                        <img
                            src="/ourteam/card-mandala.png"
                            alt=""
                            aria-hidden="true"
                            className={styles.mandalaBg}
                        />
                        {socialItems.length > 0 && (
                            <div
                                className={styles.socialRow}
                                onClick={(e) => e.stopPropagation()}
                            >
                                {socialItems.map((social, idx) => (
                                    <React.Fragment key={social.key}>
                                        {idx > 0 && <span className={styles.socialDivider} aria-hidden="true" />}
                                        <a
                                            href={social.href}
                                            aria-label={social.label}
                                            className={styles.socialLink}
                                            onClick={(e) => e.stopPropagation()}
                                            {...(social.external
                                                ? { target: '_blank', rel: 'noopener noreferrer' }
                                                : {})}
                                        >
                                            <img
                                                src={social.icon}
                                                alt=""
                                                aria-hidden="true"
                                                className={styles.socialIconImg}
                                            />
                                        </a>
                                    </React.Fragment>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className={styles.memberMeta}>
                <p className={styles.memberName}>{item.name?.trim()}</p>
                <p className={styles.memberRole}>{item.role || defaultRole}</p>
            </div>
        </div>
    )
}

function CommitteeSection({ data, titleLine1, titleLine2, defaultRole }) {
    if (!data || data.length === 0) return null

    return (
        <section className={styles.committeeBlock}>
            <div className={styles.headingRow}>
                <div className={styles.headingFlourish} aria-hidden="true">
                    <img
                        src="/ourteam/heading-flourish.png"
                        alt=""
                        className={styles.headingFlourishImg}
                    />
                </div>

                <h2 className={styles.headingText}>
                    {titleLine1}
                    {titleLine2 ? (
                        <>
                            <br />
                            {titleLine2}
                        </>
                    ) : null}
                </h2>

                <div
                    className={`${styles.headingFlourish} ${styles.headingFlourishRight}`}
                    aria-hidden="true"
                >
                    <img
                        src="/ourteam/heading-flourish.png"
                        alt=""
                        className={styles.headingFlourishImg}
                    />
                </div>
            </div>

            <div className={styles.cardsGrid}>
                {data.map((item, index) => (
                    <TeamMemberCard
                        key={`${item.name}-${item.image}-${index}`}
                        item={item}
                        defaultRole={defaultRole}
                    />
                ))}
            </div>
        </section>
    )
}

const TEAM_DATA = {
    festcoord: [
        {
            name: 'Saksham Thakur',
            role: 'Fest Coordinator',
            image: 'https://drive.google.com/thumbnail?id=10hNpulQasKN9CmBD0Xe52c0Z8LAJPj09&sz=w1000',
            instagram: 'https://www.instagram.com/im_fanatic9',
            linkedin: 'https://www.linkedin.com/in/saksham-thakur-192826321',
            phone: '8825253741',
        },
    ],
    mpr: [
        {
            name: 'Disha Mulchandani',
            role: 'Media & Public Relations',
            image: '/team/disha-mulchandani.jpg',
            instagram:
                'https://www.instagram.com/dishamulchandani01?gwpx=MTA0bGpxdWNweHlhNQ==',
            linkedin:
                'https://www.linkedin.com/in/disha-mulchandani-b79323321?utm_source=share_via&utm_content=profile&utm_medium=member_android',
            phone: '9322367747',
        },
        {
            name: 'Mayank',
            role: 'Media & Public Relations',
            image: '/team/mayank.png',
            instagram:
                'https://www.instagram.com/_mayank_0710?dmpr=MTY1dzA5ZzZvY3NyOA==',
            linkedin:
                'https://www.linkedin.com/in/mayank-9a64053b1?utm_source=share_via&utm_content=profile&utm_medium=member_android',
            phone: '7858951200',
        },
        {
            name: 'Sanjeev Degra',
            role: 'Media & Public Relations',
            image: 'https://drive.google.com/thumbnail?id=1dawvDCwESw-424mFp3EgTkvPSuOQX6KH&sz=w1000',
            instagram: 'https://www.instagram.com/Sanjeevdegra',
            linkedin:
                'https://www.linkedin.com/in/sanjeev-degra-63618b24a?trk=contact-info',
            phone: '8306515896',
        },
    ],
    spons: [
        {
            name: 'Mahi Shrivastava',
            role: 'Marketing and Sponsorship',
            image: '/team/mahi-shrivastava.jpeg',
            instagram: 'https://www.instagram.com/mahii_shrivastava11',
            linkedin:
                'https://www.linkedin.com/in/mahi821?utm_source=share_via&utm_content=profile&utm_medium=member_ios',
            phone: '8210402613',
        },
        {
            name: 'Sanath Halburgi',
            role: 'Marketing and Sponsorship',
            image: '/team/sanath-halburgi.jpg',
            instagram:
                'https://www.instagram.com/sanath_halburgi24?fqnt=eDIxNWlsMjBvZHYw',
            linkedin:
                'https://www.linkedin.com/in/sanath-halburgi-750743347?utm_source=share_via&utm_content=profile&utm_medium=member_android',
            phone: '6360025966',
        },
        {
            name: 'Aryan Jain',
            role: 'Marketing and Sponsorship',
            image: 'https://drive.google.com/thumbnail?id=1jOW7lLThozHfvogA-MrZaxci5TarnULN&sz=w1000',
            instagram: 'https://www.instagram.com/aimzsmthidk',
            linkedin: 'https://www.linkedin.com/in/aryan-jain-357129219/',
            phone: '8078641007',
        },
    ],
    events: [
        {
            name: 'Vishmith Shetty',
            role: 'Events & Planning',
            image: '/team/vishmith-shetty.jpg',
            instagram:
                'https://www.instagram.com/vishmith_shetty_13?bqrl=d2gxZjh5OXB5NHE=',
            linkedin:
                'https://www.linkedin.com/in/vishmith-shetty-a16873313?utm_source=share_via&utm_content=profile&utm_medium=member_android',
            phone: '9632733406',
        },
        {
            name: 'Piyush kumar',
            role: 'Events & Planning',
            image: 'https://drive.google.com/thumbnail?id=1gbiAP7su39jZNZ6cK-KpDMmXNHz8w1fH&sz=w1000',
            instagram:
                'https://www.instagram.com/piyush_k436?cnvx=MWZucnJ2cGduN2FiNQ%3D%3D&utm_source=qr',
            linkedin: 'https://www.linkedin.com/in/piyush-kumar-440a23331/',
            phone: '8000101831',
        },
        {
            name: 'Aryan Gomashe',
            role: 'Events & Planning',
            image: 'https://drive.google.com/thumbnail?id=1H8Se2bpewEflDNKyrf37nIq_PF_zoyEg&sz=w1000',
            instagram:
                'https://www.instagram.com/aryangomashe?bqrl=YmVvNnp2cWRmM281',
            linkedin:
                'https://www.linkedin.com/in/aryan-gomashe-09572736a?utm_source=share_via&utm_content=profile&utm_medium=member_android',
            phone: '7387823842',
        },
    ],
    rsp: [
        {
            name: 'Shankhadeep Das',
            role: 'Registrations, Planning & Security',
            image: 'https://drive.google.com/thumbnail?id=1y2oWqBcn-HFHARWi9CQtQybYXlWW55d3&sz=w1000',
            instagram:
                'https://www.instagram.com/shankha.005__?jplx=MWFiNG9rZWprcGFidA==',
            linkedin:
                'https://www.linkedin.com/in/shankhadeep-das-47a69231a?utm_source=share_via&utm_content=profile&utm_medium=member_android',
            phone: '8159826878',
        },
        {
            name: 'Saketh Mittapalli',
            role: 'Registrations, Planning & Security',
            image: 'https://drive.google.com/thumbnail?id=1711mIk_TzZgP5-FWKAwXqmyD0YInlslc&sz=w1000',
            instagram: 'https://www.instagram.com/m_saketh_2006',
            linkedin: 'https://www.linkedin.com/in/saketh-mittapalli-6a7668313',
            phone: '7993616078',
        },
    ],
    hospi: [
        {
            name: 'K Sanjay',
            role: 'Hospitality & Logistics',
            image: '/team/k-sanjay.jpg',
            instagram: 'https://www.instagram.com/k_sanjay_06/#',
            linkedin: 'https://www.linkedin.com/in/ksanjay23',
            phone: '8867919294',
        },
        {
            name: 'Ashmit Malik',
            role: 'Hospitality & Logistics',
            image: '/team/ashmit-malik.jpg',
            instagram:
                'https://www.instagram.com/ashmit17._._?jplx=MWJhZzJxMXR6MTVwMg==',
            linkedin: 'https://www.linkedin.com/in/ashmit-malik-3b891924a/',
            phone: '9927229205',
        },
        {
            name: 'Riddhesh Dalal',
            role: 'Hospitality & Logistics',
            image: '/team/riddhesh-dalal.jpg',
            instagram: 'https://www.instagram.com/artignite3',
            linkedin: 'https://www.linkedin.com/in/riddhesh-dalal',
            phone: '8982094147',
        },
    ],
}

const FALLBACK_SECTIONS = COMMITTEE_DEFINITIONS.filter(
    (committee) => TEAM_DATA[committee.key]?.length > 0
).map((committee) => ({
    key: committee.key,
    titleLine1: committee.titleLine1,
    titleLine2: committee.titleLine2,
    defaultRole: committee.defaultRole,
    members: TEAM_DATA[committee.key].map((member) => ({
        ...member,
        ...getMemberImageStyle(member.name),
    })),
}))

export async function getStaticProps() {
    try {
        const sections = await fetchTeamSectionsFromSheet()
        if (sections.length > 0) {
            return {
                props: { sections },
                revalidate: 60,
            }
        }
    } catch (error) {
        console.error('Failed to fetch team data from Google Sheet:', error)
    }

    return {
        props: { sections: FALLBACK_SECTIONS },
        revalidate: 60,
    }
}

export default function Ourteam({ sections = FALLBACK_SECTIONS }) {
    return (
        <div className={styles.parentContainer}>
            <Head>
                <title>Team - Anwesha 2027</title>
                <meta name="description" content="Team - Anwesha 2027, IIT Patna" />
            </Head>

            <section className={styles.heroSection}>
                <img
                    src="/ourteam/hero-bg.png"
                    alt=""
                    aria-hidden="true"
                    className={styles.heroBg}
                />

                <div className={styles.heroContent}>
                    <h1 className="sr-only">Team Anwesha&apos;26</h1>
                    <p className={styles.heroSubTitle} aria-hidden="true">
                        Team
                    </p>
                    <p className={styles.heroMainTitle} aria-hidden="true">
                        Anwesha’26
                    </p>
                </div>

                <div className={styles.lanternLayer} aria-hidden="true">
                    {LANTERNS.map((lantern) => (
                        <motion.div
                            key={lantern.id}
                            className={`${styles.lantern} ${lantern.className}`}
                            initial={{ opacity: 0, y: 120 }}
                            animate={{
                                opacity: 1,
                                y: [0, lantern.floatY, 0],
                            }}
                            transition={{
                                opacity: {
                                    duration: 1.02,
                                    delay: lantern.delay,
                                    ease: [0.22, 1, 0.36, 1],
                                },
                                y: {
                                    duration: lantern.duration,
                                    delay: lantern.delay,
                                    repeat: Infinity,
                                    repeatType: 'mirror',
                                    ease: 'easeInOut',
                                },
                            }}
                        >
                            <img
                                src={lantern.src}
                                alt=""
                                className={styles.lanternImg}
                            />
                        </motion.div>
                    ))}
                </div>

                <div className={styles.heroFadeBottom} aria-hidden="true" />
            </section>

            <div className={styles.teamsSection}>
                <div className={styles.cosmicBackdrop} aria-hidden="true">
                    <div className={`${styles.cosmicTile} ${styles.cosmicTileTop}`}>
                        <img src="/ourteam/cosmic-bg.png" alt="" className={styles.cosmicImg} />
                    </div>
                    <div className={`${styles.cosmicTile} ${styles.cosmicTileMid}`}>
                        <img src="/ourteam/cosmic-bg.png" alt="" className={styles.cosmicImg} />
                    </div>
                    <div className={`${styles.cosmicTile} ${styles.cosmicTileLow}`}>
                        <img src="/ourteam/cosmic-bg.png" alt="" className={styles.cosmicImg} />
                    </div>
                    <div className={`${styles.cosmicTile} ${styles.cosmicTileDeep}`}>
                        <img src="/ourteam/cosmic-bg.png" alt="" className={styles.cosmicImg} />
                    </div>
                </div>

                <div className={styles.committeesStack}>
                    {sections.map((committee) => (
                        <CommitteeSection
                            key={committee.key}
                            data={committee.members}
                            titleLine1={committee.titleLine1}
                            titleLine2={committee.titleLine2}
                            defaultRole={committee.defaultRole}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}
