import { useState } from 'react'
import Link from 'next/link'
import styles from '../../styles/socialIcon.module.css'
import Shell, { Notice } from '../../components/SocialIcon/Shell'
import SubmitWork from '../../components/SocialIcon/SubmitWork'
import { usePointsConfig, useSocialIconAccount } from '../../components/SocialIcon/useSocialIcon'
import { loginUrl } from '../../lib/api'
import { referralShareUrl } from '../../lib/referral'
import { OFFLINE_TYPES, PLATFORMS, SPONSOR_STATUS_LABELS, formatDate, labelFor } from '../../lib/socialIcon'

const fmt = (n) => Number(n || 0).toLocaleString('en-IN')

const BREAKDOWN = [
    ['referrals', 'Referrals'],
    ['events', 'Event registrations'],
    ['paid', 'Paid registrations'],
    ['social', 'Social media'],
    ['offline', 'Offline publicity'],
    ['sponsorship', 'Sponsorship'],
    ['milestones', 'Milestones'],
]

const STATUS_CLASS = {
    APPROVED: styles.statusGood,
    CONVERTED: styles.statusGood,
    PENDING: styles.statusWait,
    SUBMITTED: styles.statusWait,
    REVIEWED: styles.statusWait,
    MEETING_SCHEDULED: styles.statusWait,
    REJECTED: styles.statusBad,
}
const statusLabel = (s) => SPONSOR_STATUS_LABELS[s] || (s ? s.charAt(0) + s.slice(1).toLowerCase() : '')

function ReferralCard({ code }) {
    const [copied, setCopied] = useState('')
    const shareUrl = referralShareUrl(code)
    const shareText = `Join me at Anwesha 2027, IIT Patna! Sign up with my Social Icon code ${code}: ${shareUrl}`
    const copy = async (text, key) => {
        try {
            await navigator.clipboard.writeText(text)
            setCopied(key)
            setTimeout(() => setCopied(''), 1800)
        } catch {
            setCopied('')
        }
    }
    return (
        <section className={styles.codeCard}>
            <div>
                <p className={styles.codeLabel}>Your referral code</p>
                <p className={styles.code}>{code}</p>
                <p className={styles.codeUrl}>{shareUrl}</p>
            </div>
            <div className={styles.cardActions} style={{ marginTop: 0 }} aria-live="polite">
                <button type="button" className={`${styles.btn} ${styles.btnSm}`} onClick={() => copy(code, 'code')}>
                    {copied === 'code' ? 'Copied!' : 'Copy code'}
                </button>
                <button type="button" className={`${styles.btnOutline} ${styles.btnSm}`} onClick={() => copy(shareUrl, 'link')}>
                    {copied === 'link' ? 'Copied!' : 'Copy link'}
                </button>
                <a
                    className={`${styles.btnOutline} ${styles.btnSm}`}
                    href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    WhatsApp
                </a>
            </div>
        </section>
    )
}

function Submissions({ submissions }) {
    const { social = [], offline = [], sponsor = [] } = submissions || {}
    const rows = [
        ...social.map((s) => ({ key: s.submission_id, type: 'Social', title: labelFor(PLATFORMS, s.platform), href: s.proof_url, ...s })),
        ...offline.map((s) => ({ key: s.submission_id, type: 'Offline', title: labelFor(OFFLINE_TYPES, s.activity_type), href: s.proof_url, ...s })),
        ...sponsor.map((s) => ({ key: s.lead_id, type: 'Sponsor', title: s.sponsor_name, ...s })),
    ].sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))

    return (
        <section className={styles.card}>
            <h2 className={styles.cardTitle}>Your submissions</h2>
            {rows.length === 0 ? (
                <p className={styles.cardText}>Nothing yet. Your submissions and their review status will show up here.</p>
            ) : (
                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Type</th>
                                <th>Details</th>
                                <th>Status</th>
                                <th>Points</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((r) => (
                                <tr key={r.key}>
                                    <td>{formatDate(r.created_at)}</td>
                                    <td>{r.type}</td>
                                    <td>
                                        {r.href ? (
                                            <a href={r.href} target="_blank" rel="noopener noreferrer">
                                                {r.title}
                                            </a>
                                        ) : (
                                            r.title
                                        )}
                                    </td>
                                    <td>
                                        <span className={STATUS_CLASS[r.status] || styles.status}>{statusLabel(r.status)}</span>
                                    </td>
                                    <td>{fmt(r.points_awarded)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    )
}

function Dashboard({ user, account, config, reload }) {
    const { profile, dashboard, rewards, submissions, partialError } = account
    const total = dashboard?.total_points ?? profile.total_points ?? 0
    const breakdown = dashboard?.points_breakdown || {}
    const max = Math.max(1, ...BREAKDOWN.map(([k]) => breakdown[k] || 0))

    return (
        <div className={styles.wide}>
            <p className={styles.cardText} style={{ textAlign: 'center' }}>
                Hi <strong>{user?.full_name?.split(' ')[0] || 'there'}</strong> · {profile.college_name}, {profile.state}
            </p>
            {partialError && <p className={styles.alert}>Some details could not be loaded: {partialError}</p>}

            <ReferralCard code={profile.referral_code} />

            <div className={styles.stats}>
                {[
                    ['Total points', fmt(total)],
                    ['Leaderboard rank', dashboard?.leaderboard_position ? `#${dashboard.leaderboard_position}` : '—'],
                    ['Sign-ups', fmt(dashboard?.referrals_count)],
                    ['Event registrations', fmt(dashboard?.event_registrations_count)],
                ].map(([label, value]) => (
                    <div key={label} className={styles.stat}>
                        <p>{label}</p>
                        <strong>{value}</strong>
                    </div>
                ))}
            </div>

            <div className={styles.twoCol}>
                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Where your points came from</h2>
                    <ul className={styles.bars}>
                        {BREAKDOWN.map(([key, label]) => {
                            const v = breakdown[key] || 0
                            return (
                                <li key={key}>
                                    <div>
                                        <span>{label}</span>
                                        <strong>{fmt(v)}</strong>
                                    </div>
                                    <div className={styles.track}>
                                        <div className={styles.fill} style={{ width: `${(v / max) * 100}%` }} />
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                </section>
                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>Rewards</h2>
                    <p className={styles.cardText}>
                        {rewards?.next_tier
                            ? `${fmt(rewards.next_tier.points_needed)} more points to unlock ${rewards.next_tier.tier.toLowerCase()}.`
                            : rewards
                            ? 'You have unlocked every tier!'
                            : 'Rewards could not be loaded.'}
                    </p>
                    <ul className={styles.tierList}>
                        {(rewards?.tiers || []).map((t) => (
                            <li key={t.tier} className={t.unlocked ? styles.tierItemDone : styles.tierItem}>
                                <strong>
                                    {t.tier.charAt(0) + t.tier.slice(1).toLowerCase()} · {fmt(t.threshold)}
                                </strong>
                                <strong>{t.unlocked ? 'Unlocked' : `${fmt(t.points_needed)} to go`}</strong>
                                <span>{(t.perks || []).join(', ')}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            <SubmitWork config={config} onSubmitted={reload} />
            <Submissions submissions={submissions} />
        </div>
    )
}

export default function SocialIconDashboard() {
    const { account, user, reload } = useSocialIconAccount({ withDetails: true })
    const config = usePointsConfig()
    const { status, profile } = account

    let content
    if (status === 'loading') {
        content = <p className={styles.loading}>Loading your dashboard…</p>
    } else if (status === 'APPROVED') {
        return (
            <Shell title="Dashboard" active="/social-icon/dashboard" description="Your Anwesha Social Icon dashboard">
                <Dashboard user={user} account={account} config={config} reload={reload} />
            </Shell>
        )
    } else if (status === 'signed-out') {
        content = (
            <Notice
                title="Log in to see your dashboard"
                actions={
                    <>
                        <Link href={loginUrl('/social-icon/dashboard')} className={`${styles.btnLight} ${styles.btnMd}`}>
                            Log in
                        </Link>
                        <Link href="/social-icon/register" className={`${styles.btnGhost} ${styles.btnMd}`}>
                            Register
                        </Link>
                    </>
                }
            >
                Social Icons sign in with their Anwesha account.
            </Notice>
        )
    } else if (status === 'error') {
        content = <Notice title="Something went wrong">{account.error || 'Please refresh the page.'}</Notice>
    } else if (status === 'PENDING') {
        content = (
            <Notice title="Application under review">
                You applied on {formatDate(profile.created_at)} from {profile.college_name}. Your dashboard and referral code unlock once you are
                approved.
            </Notice>
        )
    } else {
        content = (
            <Notice
                title={status === 'REJECTED' ? 'Application not approved' : 'You have not registered yet'}
                actions={
                    <Link href="/social-icon/register" className={`${styles.btnLight} ${styles.btnMd}`}>
                        {status === 'REJECTED' ? 'Apply again' : 'Register now'}
                    </Link>
                }
            >
                {status === 'REJECTED'
                    ? 'Your last application was not approved. You can update your details and apply again.'
                    : 'Register as a Social Icon to get your dashboard and referral code.'}
            </Notice>
        )
    }

    return (
        <Shell title="Dashboard" active="/social-icon/dashboard" description="Your Anwesha Social Icon dashboard">
            <div className={styles.narrow}>{content}</div>
        </Shell>
    )
}
