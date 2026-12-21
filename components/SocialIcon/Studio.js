import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { FiCheck, FiCopy, FiExternalLink, FiImage, FiLink, FiMapPin, FiTrendingUp } from 'react-icons/fi'
import { FaFacebook, FaInstagram, FaLinkedin, FaWhatsapp, FaYoutube } from 'react-icons/fa'
import { referralShareUrl } from '../../lib/referral'
import {
    OFFLINE_TYPES,
    PLATFORMS,
    SPONSOR_STATUS_LABELS,
    applyForSi,
    formatDate,
    labelFor,
    submitOfflineProof,
    submitSocialProof,
    submitSponsorLead,
} from '../../lib/socialIcon'
import { cx } from '../Fest/ui'
import { Glass, GradientText, Kicker, Notice, Pill, PillLink, SI_GRADIENT, SIField, STATUS_STYLES, TIER_GRADIENTS, siInput } from './theme'

const fmt = (n) => Number(n || 0).toLocaleString('en-IN')

const isUrl = (value) => {
    try {
        const url = new URL(String(value).trim())
        return url.protocol === 'https:' || url.protocol === 'http:'
    } catch {
        return false
    }
}

const PLATFORM_ICONS = {
    INSTAGRAM_REEL: FaInstagram,
    INSTAGRAM_STORY: FaInstagram,
    LINKEDIN_POST: FaLinkedin,
    YOUTUBE_PROMOTION: FaYoutube,
    FACEBOOK_PROMOTION: FaFacebook,
    WHATSAPP_PROMOTION: FaWhatsapp,
}

// Same formula the backend uses (calculateSocialIconEngagement), for a live estimate only.
const estimatePoints = (cfg, c) => {
    if (!cfg) return null
    const s = cfg.social
    const score = Math.min(c.views, s.view_cap) * s.view_points + c.likes * s.like + c.comments * s.comment + c.shares * s.share + c.saves * s.save
    return Math.max(Math.round(score), s.min_points)
}

// ── Joining ──────────────────────────────────────────────────────────────────

function ApplyForm({ defaultCollege = '', defaultState = '', reapply, onApplied }) {
    const [college, setCollege] = useState(defaultCollege)
    const [state, setState] = useState(defaultState)
    const [errors, setErrors] = useState({})
    const [formError, setFormError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    const submit = async (e) => {
        e.preventDefault()
        const next = {}
        if (!college.trim()) next.college = 'Enter your college name'
        if (!state.trim()) next.state = 'Enter your state'
        setErrors(next)
        if (Object.keys(next).length) return
        setSubmitting(true)
        setFormError('')
        const res = await applyForSi({ college_name: college.trim(), state: state.trim() })
        setSubmitting(false)
        if (res.ok) onApplied()
        else setFormError(res.message)
    }

    return (
        <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
            <SIField id="si-college" label="College" required error={errors.college}>
                <input
                    id="si-college"
                    className={siInput(errors.college)}
                    value={college}
                    maxLength={200}
                    autoComplete="organization"
                    placeholder="e.g. NIT Patna"
                    onChange={(e) => setCollege(e.target.value)}
                />
            </SIField>
            <SIField id="si-state" label="State" required error={errors.state}>
                <input
                    id="si-state"
                    className={siInput(errors.state)}
                    value={state}
                    maxLength={100}
                    autoComplete="address-level1"
                    placeholder="e.g. Bihar"
                    onChange={(e) => setState(e.target.value)}
                />
            </SIField>
            {formError && (
                <Notice tone="danger" className="sm:col-span-2">
                    {formError}
                </Notice>
            )}
            <div className="sm:col-span-2">
                <Pill type="submit" size="lg" loading={submitting}>
                    {submitting ? 'Sending…' : reapply ? 'Apply again' : 'Apply now'}
                </Pill>
            </div>
        </form>
    )
}

export function JoinPanel({ signedIn, status, profile, user, loginHref, onApplied }) {
    let body
    if (!signedIn) {
        body = (
            <>
                <h2 className="font-display text-3xl text-white sm:text-4xl">Ready to go live?</h2>
                <p className="mt-3 text-[#cdbfd8]">Social Icons use their Anwesha account. Log in or sign up, then apply in seconds.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                    <PillLink href={loginHref} size="lg">
                        Log in to apply
                    </PillLink>
                    <PillLink href="/userRegister" variant="ghost" size="lg">
                        Create an account
                    </PillLink>
                </div>
            </>
        )
    } else if (status === 'loading') {
        body = <div className="h-40 animate-pulse rounded-2xl bg-white/5" aria-busy="true" />
    } else if (status === 'error') {
        body = <Notice tone="danger" title="We could not load your Social Icon profile">Please refresh the page.</Notice>
    } else if (profile?.status === 'PENDING') {
        body = (
            <>
                <h2 className="font-display text-3xl text-white">You&apos;re on the list ✨</h2>
                <p className="mt-3 text-[#cdbfd8]">
                    You applied on {formatDate(profile.created_at)} from {profile.college_name}. Our team reviews every application; your studio and
                    referral code unlock here once you&apos;re approved.
                </p>
                <div className="mt-6 flex items-center gap-3">
                    <span className="relative flex h-3 w-3">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ffb13d] opacity-75" />
                        <span className="relative inline-flex h-3 w-3 rounded-full bg-[#ffb13d]" />
                    </span>
                    <span className="text-sm font-semibold text-[#ffd08a]">Under review</span>
                </div>
            </>
        )
    } else {
        const reapply = profile?.status === 'REJECTED'
        body = (
            <>
                <h2 className="font-display text-3xl text-white sm:text-4xl">{reapply ? 'Give it another shot' : 'Apply to be a Social Icon'}</h2>
                <p className="mb-6 mt-3 text-[#cdbfd8]">
                    {reapply
                        ? 'Your last application was not approved. Check your details and apply again.'
                        : `Hi ${user?.full_name?.split(' ')[0] || 'there'}! Tell us where you study and you're in the queue.`}
                </p>
                <ApplyForm
                    reapply={reapply}
                    defaultCollege={profile?.college_name || user?.college_name || user?.collage_name || ''}
                    defaultState={profile?.state || ''}
                    onApplied={onApplied}
                />
            </>
        )
    }

    return (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className={cx('rounded-[32px] p-[1.5px]', SI_GRADIENT)}>
                <div id="join" className="scroll-mt-28 rounded-[30px] bg-[#120a19] p-8 sm:p-12">
                    <Kicker>Join the program</Kicker>
                    <div className="mt-5 max-w-2xl">{body}</div>
                </div>
            </div>
        </section>
    )
}

// ── Studio (approved) ────────────────────────────────────────────────────────

function useCopy() {
    const [copied, setCopied] = useState('')
    const copy = async (text, key) => {
        try {
            await navigator.clipboard.writeText(text)
            setCopied(key)
            setTimeout(() => setCopied(''), 1800)
        } catch {
            setCopied('')
        }
    }
    return [copied, copy]
}

function ReferralCard({ code }) {
    const [copied, copy] = useCopy()
    const shareUrl = referralShareUrl(code)
    const shareText = `I'm an Anwesha Social Icon! Join me at Anwesha 2027, IIT Patna. Sign up with my code ${code}: ${shareUrl}`
    return (
        <div className={cx('relative overflow-hidden rounded-3xl p-[1.5px]', SI_GRADIENT)}>
            <div className="relative rounded-[22px] bg-[#140b1c] p-6 sm:p-8">
                <div className={cx('pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full opacity-30 blur-3xl', SI_GRADIENT)} />
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#ffc7da]">Your referral code</p>
                <p className="mt-3 font-mono text-4xl font-black tracking-[0.2em] text-white sm:text-5xl">{code}</p>
                <p className="mt-2 break-all text-xs text-[#9d8eab]">{shareUrl}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                    <Pill size="sm" onClick={() => copy(code, 'code')} aria-live="polite">
                        {copied === 'code' ? <FiCheck /> : <FiCopy />} {copied === 'code' ? 'Copied' : 'Copy code'}
                    </Pill>
                    <Pill size="sm" variant="ghost" onClick={() => copy(shareUrl, 'link')}>
                        {copied === 'link' ? <FiCheck /> : <FiLink />} {copied === 'link' ? 'Copied' : 'Copy link'}
                    </Pill>
                    <PillLink size="sm" variant="ghost" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}>
                        <FaWhatsapp /> WhatsApp
                    </PillLink>
                    <Pill size="sm" variant="ghost" onClick={() => copy(shareText, 'caption')}>
                        {copied === 'caption' ? <FiCheck /> : <FaInstagram />} {copied === 'caption' ? 'Copied' : 'Copy caption'}
                    </Pill>
                </div>
            </div>
        </div>
    )
}

const BREAKDOWN = [
    ['referrals', 'Referrals'],
    ['events', 'Event registrations'],
    ['paid', 'Paid registrations'],
    ['social', 'Social media'],
    ['offline', 'Offline publicity'],
    ['sponsorship', 'Sponsorship'],
    ['milestones', 'Milestones'],
]

function Progress({ profile, dashboard, rewards }) {
    const total = dashboard?.total_points ?? profile.total_points ?? 0
    const breakdown = dashboard?.points_breakdown || {}
    const max = Math.max(1, ...BREAKDOWN.map(([k]) => breakdown[k] || 0))
    const next = rewards?.next_tier
    const nextTier = rewards?.tiers?.find((t) => t.tier === next?.tier)
    const prevThreshold = Math.max(0, ...(rewards?.tiers || []).filter((t) => t.unlocked).map((t) => t.threshold))
    const pct = nextTier ? Math.min(100, ((total - prevThreshold) / Math.max(1, nextTier.threshold - prevThreshold)) * 100) : 100

    const stats = [
        ['Total points', fmt(total)],
        ['Rank', dashboard?.leaderboard_position ? `#${dashboard.leaderboard_position}` : '—'],
        ['Sign-ups', fmt(dashboard?.referrals_count)],
        ['Event regs', fmt(dashboard?.event_registrations_count)],
    ]

    return (
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
            <Glass>
                <div className="grid grid-cols-2 gap-3">
                    {stats.map(([label, value]) => (
                        <div key={label} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#9d8eab]">{label}</p>
                            <p className="mt-1 font-display text-3xl text-white">{value}</p>
                        </div>
                    ))}
                </div>
                <div className="mt-6">
                    <div className="flex items-baseline justify-between text-sm">
                        <span className="font-semibold text-white">{next ? `Next: ${next.tier.toLowerCase()}` : 'All tiers unlocked'}</span>
                        <span className="text-[#cdbfd8]">{next ? `${fmt(next.points_needed)} pts to go` : '🏆'}</span>
                    </div>
                    <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10">
                        <motion.div
                            className={cx('h-full rounded-full bg-gradient-to-r', next ? TIER_GRADIENTS[next.tier] || SI_GRADIENT : SI_GRADIENT)}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                        />
                    </div>
                    {rewards?.tiers?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                            {rewards.tiers.map((t) => (
                                <span
                                    key={t.tier}
                                    className={cx(
                                        'rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider',
                                        t.unlocked ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/5 text-[#9d8eab]'
                                    )}
                                >
                                    {t.unlocked ? '✓ ' : ''}
                                    {t.tier}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </Glass>
            <Glass>
                <h3 className="font-bold text-white">Where your points came from</h3>
                <ul className="mt-4 space-y-3">
                    {BREAKDOWN.map(([key, label]) => {
                        const v = breakdown[key] || 0
                        return (
                            <li key={key}>
                                <div className="flex justify-between text-sm">
                                    <span className="text-[#cdbfd8]">{label}</span>
                                    <span className="font-semibold tabular-nums text-white">{fmt(v)}</span>
                                </div>
                                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/5">
                                    <div className={cx('h-full rounded-full', SI_GRADIENT)} style={{ width: `${(v / max) * 100}%` }} />
                                </div>
                            </li>
                        )
                    })}
                </ul>
            </Glass>
        </div>
    )
}

const KINDS = [
    { id: 'social', label: 'Post a link', icon: FiTrendingUp, blurb: 'Reels, stories, posts, videos' },
    { id: 'offline', label: 'Offline proof', icon: FiImage, blurb: 'Posters, standees, announcements' },
    { id: 'sponsor', label: 'Sponsor lead', icon: FiMapPin, blurb: 'A brand that should be at Anwesha' },
]
const COUNT_FIELDS = ['views', 'likes', 'comments', 'shares', 'saves']
const emptySocial = { platform: PLATFORMS[0].value, proof_url: '', views: '', likes: '', comments: '', shares: '', saves: '' }
const emptyOffline = { activity_type: OFFLINE_TYPES[0].value, proof_url: '' }
const emptySponsor = { sponsor_name: '', contact_person: '', contact_email: '', contact_phone: '' }

function SubmitStudio({ config, onSubmitted }) {
    const [kind, setKind] = useState('social')
    const [social, setSocial] = useState(emptySocial)
    const [offline, setOffline] = useState(emptyOffline)
    const [sponsor, setSponsor] = useState(emptySponsor)
    const [errors, setErrors] = useState({})
    const [result, setResult] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    const counts = useMemo(() => Object.fromEntries(COUNT_FIELDS.map((f) => [f, Math.max(0, Number(social[f]) || 0)])), [social])
    const estimate = estimatePoints(config, counts)

    const switchKind = (k) => {
        setKind(k)
        setErrors({})
        setResult(null)
    }

    const validate = () => {
        const next = {}
        if (kind === 'social') {
            if (!isUrl(social.proof_url)) next.proof_url = 'Paste the full link to your post (https://…)'
            COUNT_FIELDS.forEach((f) => {
                if (social[f] !== '' && !(Number.isInteger(Number(social[f])) && Number(social[f]) >= 0)) next[f] = 'Whole number'
            })
        } else if (kind === 'offline') {
            if (!isUrl(offline.proof_url)) next.proof_url = 'Paste a link to the photos (Google Drive, Google Photos…)'
        } else {
            if (!sponsor.sponsor_name.trim()) next.sponsor_name = 'Enter the company or brand'
            if (!sponsor.contact_person.trim()) next.contact_person = 'Who should we talk to?'
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sponsor.contact_email.trim())) next.contact_email = 'Enter a valid email'
            if (!/^\+?[0-9][0-9\s-]{6,18}$/.test(sponsor.contact_phone.trim())) next.contact_phone = 'Enter a valid phone number'
        }
        setErrors(next)
        return Object.keys(next).length === 0
    }

    const submit = async (e) => {
        e.preventDefault()
        setResult(null)
        if (!validate()) return
        setSubmitting(true)
        let res
        if (kind === 'social') {
            const payload = { platform: social.platform, proof_url: social.proof_url.trim() }
            COUNT_FIELDS.forEach((f) => {
                if (social[f] !== '') payload[f] = Number(social[f])
            })
            res = await submitSocialProof(payload)
            if (res.ok) setSocial(emptySocial)
        } else if (kind === 'offline') {
            res = await submitOfflineProof({ activity_type: offline.activity_type, proof_url: offline.proof_url.trim() })
            if (res.ok) setOffline(emptyOffline)
        } else {
            res = await submitSponsorLead({
                sponsor_name: sponsor.sponsor_name.trim(),
                contact_person: sponsor.contact_person.trim(),
                contact_email: sponsor.contact_email.trim(),
                contact_phone: sponsor.contact_phone.trim(),
            })
            if (res.ok) setSponsor(emptySponsor)
        }
        setSubmitting(false)
        setResult(res.ok ? { tone: 'success', text: res.data?.message || 'Submitted! We will review it soon.' } : { tone: 'danger', text: res.message })
        if (res.ok) onSubmitted()
    }

    return (
        <Glass className="p-6 sm:p-8">
            <h3 id="submit" className="scroll-mt-28 font-display text-2xl text-white sm:text-3xl">
                Submit your <GradientText>work</GradientText>
            </h3>
            <p className="mt-2 text-sm text-[#cdbfd8]">Share the link or proof; our team reviews it and adds your points.</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3" role="tablist" aria-label="What are you submitting?">
                {KINDS.map((k) => {
                    const active = kind === k.id
                    return (
                        <button
                            key={k.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => switchKind(k.id)}
                            className={cx(
                                'flex items-center gap-3 rounded-2xl border p-4 text-left transition',
                                active ? 'border-transparent bg-white/10 ring-2 ring-[#ff8a3d]' : 'border-white/10 bg-black/20 hover:border-white/25'
                            )}
                        >
                            <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white', active ? SI_GRADIENT : 'bg-white/10')}>
                                <k.icon />
                            </span>
                            <span>
                                <span className="block font-semibold text-white">{k.label}</span>
                                <span className="block text-xs text-[#9d8eab]">{k.blurb}</span>
                            </span>
                        </button>
                    )
                })}
            </div>

            <form onSubmit={submit} noValidate className="mt-8 space-y-5">
                {kind === 'social' && (
                    <>
                        <fieldset>
                            <legend className="mb-2 text-sm font-semibold text-[#f3e9f7]">Platform</legend>
                            <div className="flex flex-wrap gap-2">
                                {PLATFORMS.map((p) => {
                                    const Icon = PLATFORM_ICONS[p.value] || FiLink
                                    const active = social.platform === p.value
                                    return (
                                        <button
                                            key={p.value}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setSocial({ ...social, platform: p.value })}
                                            className={cx(
                                                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition',
                                                active ? cx(SI_GRADIENT, 'border-transparent text-white') : 'border-white/15 text-[#cdbfd8] hover:text-white'
                                            )}
                                        >
                                            <Icon /> {p.label}
                                        </button>
                                    )
                                })}
                            </div>
                        </fieldset>
                        <SIField id="si-post-url" label="Link to your post" required error={errors.proof_url}>
                            <input
                                id="si-post-url"
                                type="url"
                                inputMode="url"
                                className={siInput(errors.proof_url)}
                                placeholder="https://www.instagram.com/reel/…"
                                value={social.proof_url}
                                onChange={(e) => setSocial({ ...social, proof_url: e.target.value })}
                            />
                        </SIField>
                        <div>
                            <p className="mb-2 text-sm font-semibold text-[#f3e9f7]">
                                Current numbers <span className="font-normal text-[#9d8eab]">(optional; the reviewer verifies them)</span>
                            </p>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                                {COUNT_FIELDS.map((f) => (
                                    <SIField key={f} id={`si-${f}`} label={f.charAt(0).toUpperCase() + f.slice(1)} error={errors[f]}>
                                        <input
                                            id={`si-${f}`}
                                            type="number"
                                            min={0}
                                            step={1}
                                            inputMode="numeric"
                                            className={siInput(errors[f])}
                                            placeholder="0"
                                            value={social[f]}
                                            onChange={(e) => setSocial({ ...social, [f]: e.target.value })}
                                        />
                                    </SIField>
                                ))}
                            </div>
                            {estimate !== null && (
                                <p className="mt-3 text-sm text-[#cdbfd8]">
                                    Estimated: <b className="text-white">{fmt(estimate)} pts</b> if approved with these numbers.
                                </p>
                            )}
                        </div>
                    </>
                )}

                {kind === 'offline' && (
                    <>
                        <fieldset>
                            <legend className="mb-2 text-sm font-semibold text-[#f3e9f7]">What did you do?</legend>
                            <div className="flex flex-wrap gap-2">
                                {OFFLINE_TYPES.map((t) => {
                                    const active = offline.activity_type === t.value
                                    return (
                                        <button
                                            key={t.value}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setOffline({ ...offline, activity_type: t.value })}
                                            className={cx(
                                                'rounded-full border px-4 py-2 text-sm font-semibold transition',
                                                active ? cx(SI_GRADIENT, 'border-transparent text-white') : 'border-white/15 text-[#cdbfd8] hover:text-white'
                                            )}
                                        >
                                            {t.label}
                                        </button>
                                    )
                                })}
                            </div>
                        </fieldset>
                        <SIField
                            id="si-offline-url"
                            label="Link to photos"
                            required
                            error={errors.proof_url}
                            hint="Upload photos to Google Drive or Google Photos and paste a link anyone can view."
                        >
                            <input
                                id="si-offline-url"
                                type="url"
                                inputMode="url"
                                className={siInput(errors.proof_url)}
                                placeholder="https://drive.google.com/…"
                                value={offline.proof_url}
                                onChange={(e) => setOffline({ ...offline, proof_url: e.target.value })}
                            />
                        </SIField>
                        {config && (
                            <p className="text-sm text-[#cdbfd8]">
                                Usually <b className="text-white">{fmt(config.offline.default_points)} pts</b>, up to {fmt(config.offline.max_points)} for standout work.
                            </p>
                        )}
                    </>
                )}

                {kind === 'sponsor' && (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {[
                            ['sponsor_name', 'Company / brand', 'text', 'organization', 'e.g. Red Bull'],
                            ['contact_person', 'Contact person', 'text', 'name', 'Who should we talk to?'],
                            ['contact_email', 'Contact email', 'email', 'email', 'name@company.com'],
                            ['contact_phone', 'Contact phone', 'tel', 'tel', '+91 98765 43210'],
                        ].map(([key, label, type, auto, placeholder]) => (
                            <SIField key={key} id={`si-${key}`} label={label} required error={errors[key]}>
                                <input
                                    id={`si-${key}`}
                                    type={type}
                                    autoComplete={auto}
                                    className={siInput(errors[key])}
                                    placeholder={placeholder}
                                    value={sponsor[key]}
                                    onChange={(e) => setSponsor({ ...sponsor, [key]: e.target.value })}
                                />
                            </SIField>
                        ))}
                        {config && (
                            <p className="text-sm text-[#cdbfd8] sm:col-span-2">
                                You get <b className="text-white">{fmt(config.sponsor?.SUBMITTED)} pts</b> right away, and up to{' '}
                                {fmt(config.sponsor?.CONVERTED)} if the deal is signed.
                            </p>
                        )}
                    </div>
                )}

                {result && <Notice tone={result.tone}>{result.text}</Notice>}
                <Pill type="submit" size="lg" loading={submitting}>
                    {submitting ? 'Submitting…' : 'Submit'}
                </Pill>
            </form>
        </Glass>
    )
}

const statusLabel = (s) => SPONSOR_STATUS_LABELS[s] || (s ? s.charAt(0) + s.slice(1).toLowerCase() : '')

function Submissions({ submissions }) {
    const [filter, setFilter] = useState('all')
    const { social = [], offline = [], sponsor = [] } = submissions || {}
    const rows = [
        ...social.map((s) => ({ key: s.submission_id, kind: 'social', icon: PLATFORM_ICONS[s.platform] || FiLink, title: labelFor(PLATFORMS, s.platform), href: s.proof_url, ...s })),
        ...offline.map((s) => ({ key: s.submission_id, kind: 'offline', icon: FiImage, title: labelFor(OFFLINE_TYPES, s.activity_type), href: s.proof_url, ...s })),
        ...sponsor.map((s) => ({ key: s.lead_id, kind: 'sponsor', icon: FiMapPin, title: s.sponsor_name, sub: s.contact_person, ...s })),
    ]
        .filter((r) => filter === 'all' || r.kind === filter)
        .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))

    return (
        <Glass className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-2xl text-white">Your submissions</h3>
                <div className="flex flex-wrap gap-1 rounded-full border border-white/10 bg-black/30 p-1">
                    {[
                        ['all', 'All'],
                        ['social', 'Posts'],
                        ['offline', 'Offline'],
                        ['sponsor', 'Sponsors'],
                    ].map(([id, label]) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={filter === id}
                            onClick={() => setFilter(id)}
                            className={cx('rounded-full px-3 py-1 text-xs font-semibold', filter === id ? 'bg-white/15 text-white' : 'text-[#9d8eab] hover:text-white')}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>
            {rows.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#9d8eab]">Nothing here yet. Your first submission will show up here.</p>
            ) : (
                <ul className="mt-6 divide-y divide-white/5">
                    {rows.map((r) => (
                        <li key={r.key} className="flex items-center gap-4 py-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-[#ffb13d]">
                                <r.icon />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold text-white">{r.title}</p>
                                <p className="truncate text-xs text-[#9d8eab]">
                                    {formatDate(r.created_at)}
                                    {r.sub && ` · ${r.sub}`}
                                    {r.href && (
                                        <>
                                            {' · '}
                                            <a href={r.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#ffb13d] hover:underline">
                                                View <FiExternalLink className="h-3 w-3" />
                                            </a>
                                        </>
                                    )}
                                </p>
                            </div>
                            <span className={cx('rounded-full px-2.5 py-1 text-[11px] font-bold', STATUS_STYLES[r.status] || 'bg-white/10 text-white')}>
                                {statusLabel(r.status)}
                            </span>
                            <span className="w-16 text-right font-bold tabular-nums text-white">{fmt(r.points_awarded)}</span>
                        </li>
                    ))}
                </ul>
            )}
        </Glass>
    )
}

export function Studio({ user, profile, dashboard, rewards, submissions, config, partialError, onChanged }) {
    return (
        <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
            <div id="studio" className="mb-8 flex scroll-mt-28 flex-wrap items-end justify-between gap-4">
                <div>
                    <Kicker>Your studio</Kicker>
                    <h2 className="mt-4 font-display text-4xl text-white">
                        Hey <GradientText>{user?.full_name?.split(' ')[0] || 'Icon'}</GradientText> 👋
                    </h2>
                    <p className="mt-1 text-sm text-[#cdbfd8]">
                        {profile.college_name}, {profile.state}
                    </p>
                </div>
                <PillLink href="#submit" variant="ghost" size="sm">
                    Submit work
                </PillLink>
            </div>
            {partialError && (
                <Notice tone="warning" className="mb-6">
                    Some details could not be loaded: {partialError}
                </Notice>
            )}
            <div className="space-y-6">
                <ReferralCard code={profile.referral_code} />
                <Progress profile={profile} dashboard={dashboard} rewards={rewards} />
                <SubmitStudio config={config} onSubmitted={onChanged} />
                <Submissions submissions={submissions} />
            </div>
        </section>
    )
}
