import Head from 'next/head'
import Link from 'next/link'
import styles from '../../styles/socialIcon.module.css'

const NAV = [
    { href: '/social-icon', label: 'Home' },
    { href: '/social-icon/register', label: 'Register' },
    { href: '/social-icon/dashboard', label: 'Dashboard' },
    { href: '/social-icon/leaderboard', label: 'Leaderboard' },
]

// Layout for the inner Social Icon pages: sunset banner with the page title and section links.
export default function Shell({ title, active, description, children }) {
    return (
        <div className={styles.page}>
            <Head>
                <title>{`${title} - Anwesha Social Icon | Anwesha 2027`}</title>
                <meta name="description" content={description || 'Anwesha Social Icon program, Anwesha 2027, IIT Patna'} />
                <link rel="icon" href="/logo_no_bg.svg" />
            </Head>
            <div className={styles.topbar} />
            <header className={styles.banner}>
                <p className={styles.bannerKicker}>Anwesha Social Icon</p>
                <h1 className={styles.bannerTitle}>{title}</h1>
                <nav className={styles.bannerNav} aria-label="Social Icon pages">
                    {NAV.map((n) => (
                        <Link
                            key={n.href}
                            href={n.href}
                            className={n.href === active ? styles.bannerLinkActive : styles.bannerLink}
                            aria-current={n.href === active ? 'page' : undefined}
                        >
                            {n.label}
                        </Link>
                    ))}
                </nav>
            </header>
            {children}
        </div>
    )
}

export function Notice({ title, children, actions }) {
    return (
        <div className={styles.card}>
            <h2 className={styles.cardTitle}>{title}</h2>
            <p className={styles.cardText}>{children}</p>
            {actions && <div className={styles.cardActions}>{actions}</div>}
        </div>
    )
}
