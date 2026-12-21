import { useState } from 'react'
import { motion } from 'framer-motion'
import {
    FiAward,
    FiCamera,
    FiChevronDown,
    FiHeart,
    FiMapPin,
    FiMessageCircle,
    FiSend,
    FiShare2,
    FiTrendingUp,
    FiUsers,
    FiZap,
} from 'react-icons/fi'
import { FaBookmark, FaInstagram, FaLinkedin, FaWhatsapp, FaYoutube } from 'react-icons/fa'
import { cx } from '../Fest/ui'
import { Glass, GradientText, Kicker, SI_GRADIENT, SectionTitle, TIER_GRADIENTS } from './theme'

const fadeUp = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
}

const fmt = (n) => Number(n || 0).toLocaleString('en-IN')

// ── Hero ──────────────────────────────────────────────────────────────────────

function PhoneMock({ config }) {
    const chips = [
        { icon: FiHeart, text: `+${config?.social?.like ?? 1} / like`, pos: '-left-6 top-16', delay: 0.2 },
        { icon: FiShare2, text: `+${config?.social?.share ?? 5} / share`, pos: '-right-8 top-40', delay: 0.4 },
        { icon: FiUsers, text: `+${config?.referral_signup ?? 10} / sign-up`, pos: '-left-10 bottom-24', delay: 0.6 },
    ]
    return (
        <div className="relative mx-auto w-[260px] sm:w-[290px]" aria-hidden="true">
            <div className={cx('absolute -inset-10 rounded-full opacity-40 blur-3xl', SI_GRADIENT)} />
            <motion.div
                initial={{ opacity: 0, y: 30, rotate: -4 }}
                animate={{ opacity: 1, y: 0, rotate: -4 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="relative rounded-[42px] border border-white/15 bg-[#120a1a] p-3 shadow-2xl"
            >
                <div className="overflow-hidden rounded-[32px] bg-gradient-to-b from-[#2a1238] via-[#3b1440] to-[#1b0c24]">
                    <div className="flex items-center gap-2 px-4 pt-4">
                        <div className={cx('h-8 w-8 rounded-full p-[2px]', SI_GRADIENT)}>
                            <div className="h-full w-full rounded-full bg-[#1b0c24]" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-white">you.at.anwesha</p>
                            <p className="text-[10px] text-[#cdbfd8]">IIT Patna · Anwesha 2027</p>
                        </div>
                    </div>
                    <div className="relative mx-4 mt-3 flex aspect-[4/5] items-end overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_30%_20%,#ff8a3d_0%,#ff3d7f_35%,#5b21b6_75%)] p-4">
                        <p className="relative font-display text-2xl leading-tight text-white drop-shadow">See you at Anwesha!</p>
                    </div>
                    <div className="flex items-center gap-4 px-4 py-3 text-white">
                        <FiHeart className="fill-[#ff3d7f] text-[#ff3d7f]" />
                        <FiMessageCircle />
                        <FiSend />
                        <FaBookmark className="ml-auto" />
                    </div>
                    <p className="px-4 pb-5 text-[11px] text-[#cdbfd8]">
                        <b className="text-white">12,480 likes</b> · use my code at sign-up 🎟️
                    </p>
                </div>
            </motion.div>
            {chips.map((c) => (
                <motion.div
                    key={c.text}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
                    transition={{ delay: c.delay, duration: 3, repeat: Infinity, repeatType: 'mirror' }}
                    className={cx('absolute flex items-center gap-1.5 rounded-full border border-white/15 bg-[#1b0c24]/90 px-3 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur', c.pos)}
                >
                    <c.icon className="text-[#ffb13d]" /> {c.text}
                </motion.div>
            ))}
        </div>
    )
}

export function Hero({ config, actions, stats }) {
    return (
        <section className="relative overflow-hidden pb-16 pt-28 sm:pt-32">
            <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-[#ff3d7f]/25 blur-[120px]" />
            <div className="pointer-events-none absolute -right-40 top-40 h-[420px] w-[420px] rounded-full bg-[#8b5cff]/25 blur-[120px]" />
            <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr]">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
                    <Kicker>Anwesha 2027 · IIT Patna</Kicker>
                    <h1 className="mt-6 font-display text-5xl leading-[1.05] text-white sm:text-6xl lg:text-7xl">
                        Become an <GradientText>Anwesha Social Icon</GradientText>
                    </h1>
                    <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#d8cbe2]">
                        Turn your feed into the fest&apos;s loudest stage. Create reels and posts, bring your friends with your own code, rally
                        sponsors, and climb the Social Icon leaderboard for real rewards.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
                    <div className="mt-10 flex flex-wrap items-center gap-5 text-[#9d8eab]">
                        {[FaInstagram, FaYoutube, FaLinkedin, FaWhatsapp].map((Icon, i) => (
                            <Icon key={i} className="h-5 w-5" aria-hidden="true" />
                        ))}
                        <span className="text-sm">Every platform counts.</span>
                    </div>
                    {stats?.length > 0 && (
                        <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
                            {stats.map(([label, value]) => (
                                <div key={label}>
                                    <dt className="text-xs uppercase tracking-wider text-[#9d8eab]">{label}</dt>
                                    <dd className="mt-1 font-display text-3xl text-white">{value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </motion.div>
                <PhoneMock config={config} />
            </div>
        </section>
    )
}

// ── What you do ───────────────────────────────────────────────────────────────

const ROLES = [
    { icon: FiCamera, title: 'Create', text: 'Reels, stories, posts and videos that make people want to be at Anwesha.' },
    { icon: FiUsers, title: 'Bring your people', text: 'Share your personal code. Every friend who signs up and registers earns you points.' },
    { icon: FiMapPin, title: 'Own your campus', text: 'Posters, standees, notice boards and class announcements at your college.' },
    { icon: FiTrendingUp, title: 'Rally sponsors', text: 'Know a brand that should be at the fest? Send the lead; a deal pays big.' },
]

export function WhatYouDo() {
    return (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <SectionTitle kicker="The role" title="What a Social Icon does" description="You are the voice of Anwesha online and on your campus." />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {ROLES.map((r, i) => (
                    <motion.div key={r.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}>
                        <Glass className="h-full transition hover:-translate-y-1 hover:border-white/25">
                            <div className={cx('mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl text-white', SI_GRADIENT)}>
                                <r.icon className="h-5 w-5" />
                            </div>
                            <h3 className="text-lg font-bold text-white">{r.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-[#cdbfd8]">{r.text}</p>
                        </Glass>
                    </motion.div>
                ))}
            </div>
        </section>
    )
}

// ── Points ────────────────────────────────────────────────────────────────────

function PointCard({ icon: Icon, title, value, children }) {
    return (
        <Glass className="flex h-full flex-col">
            <div className="flex items-start justify-between gap-3">
                <Icon className="h-6 w-6 text-[#ffb13d]" aria-hidden="true" />
                <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-white">{value}</span>
            </div>
            <h3 className="mt-5 text-lg font-bold text-white">{title}</h3>
            <div className="mt-2 text-sm leading-relaxed text-[#cdbfd8]">{children}</div>
        </Glass>
    )
}

const SPONSOR_STEPS = [
    ['SUBMITTED', 'Submitted'],
    ['REVIEWED', 'Reviewed'],
    ['MEETING_SCHEDULED', 'Meeting'],
    ['CONVERTED', 'Deal signed'],
]

export function PointsGuide({ config }) {
    if (!config) return null
    const s = config.social
    const engagement = [
        [FiHeart, 'Like', s.like],
        [FiMessageCircle, 'Comment', s.comment],
        [FiShare2, 'Share', s.share],
        [FaBookmark, 'Save', s.save],
    ]
    return (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <SectionTitle
                id="points"
                kicker="Points"
                title={
                    <>
                        How you <GradientText>earn points</GradientText>
                    </>
                }
                description="Live values: these are exactly what the system awards right now."
            />
            <div className="grid gap-4 md:grid-cols-3">
                <motion.div {...fadeUp}>
                    <PointCard icon={FiUsers} title="Referral sign-up" value={`${fmt(config.referral_signup)} pts`}>
                        Someone creates an Anwesha account with your code.
                    </PointCard>
                </motion.div>
                <motion.div {...fadeUp}>
                    <PointCard icon={FiZap} title="Event registration" value={`${fmt(config.event_registration)} pts`}>
                        A person you referred registers for an event.
                    </PointCard>
                </motion.div>
                <motion.div {...fadeUp}>
                    <PointCard icon={FiAward} title="Paid registration" value={`${fmt(config.paid_registration)} pts`}>
                        A person you referred pays for a special event.
                    </PointCard>
                </motion.div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
                <motion.div {...fadeUp}>
                    <Glass className="h-full">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="text-lg font-bold text-white">Social media posts</h3>
                            <span className="text-sm text-[#cdbfd8]">minimum {fmt(s.min_points)} pts per approved post</span>
                        </div>
                        <p className="mt-2 text-sm text-[#cdbfd8]">Submit the link. After review, your post is scored on its reach:</p>
                        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                            {engagement.map(([Icon, label, v]) => (
                                <div key={label} className="rounded-2xl border border-white/10 bg-black/20 p-3 text-center">
                                    <Icon className="mx-auto h-5 w-5 text-[#ff7aa5]" aria-hidden="true" />
                                    <p className="mt-2 text-lg font-bold text-white">{v}</p>
                                    <p className="text-[11px] uppercase tracking-wider text-[#9d8eab]">per {label.toLowerCase()}</p>
                                </div>
                            ))}
                            <div className="col-span-2 rounded-2xl border border-white/10 bg-black/20 p-3 text-center sm:col-span-1">
                                <FiTrendingUp className="mx-auto h-5 w-5 text-[#ff7aa5]" aria-hidden="true" />
                                <p className="mt-2 text-lg font-bold text-white">{s.view_points}</p>
                                <p className="text-[11px] uppercase tracking-wider text-[#9d8eab]">per view (first {fmt(s.view_cap)})</p>
                            </div>
                        </div>
                    </Glass>
                </motion.div>
                <motion.div {...fadeUp}>
                    <Glass className="h-full">
                        <h3 className="text-lg font-bold text-white">Offline publicity</h3>
                        <p className="mt-2 text-sm text-[#cdbfd8]">
                            Posters, standees, notice boards, classroom and workshop announcements. Send photo proof.
                        </p>
                        <p className="mt-6 font-display text-4xl text-white">
                            {fmt(config.offline.default_points)} <span className="text-base text-[#cdbfd8]">pts usually</span>
                        </p>
                        <p className="text-sm text-[#9d8eab]">up to {fmt(config.offline.max_points)} for standout work</p>
                    </Glass>
                </motion.div>
            </div>

            <motion.div {...fadeUp} className="mt-4">
                <Glass>
                    <h3 className="text-lg font-bold text-white">Sponsor leads</h3>
                    <p className="mt-2 text-sm text-[#cdbfd8]">Points grow as your lead moves forward. Totals per lead:</p>
                    <ol className="mt-6 grid gap-3 sm:grid-cols-4">
                        {SPONSOR_STEPS.map(([key, label], i) => (
                            <li key={key} className="relative rounded-2xl border border-white/10 bg-black/20 p-4">
                                <span className="text-xs font-bold uppercase tracking-wider text-[#9d8eab]">Step {i + 1}</span>
                                <p className="mt-1 font-semibold text-white">{label}</p>
                                <p className="mt-2 font-display text-2xl">
                                    <GradientText>{fmt(config.sponsor?.[key])}</GradientText>
                                </p>
                            </li>
                        ))}
                    </ol>
                </Glass>
            </motion.div>
        </section>
    )
}

// ── Rewards & milestones ─────────────────────────────────────────────────────

export function Rewards({ config, currentPoints }) {
    const tiers = [...(config?.reward_tiers || [])].sort((a, b) => a.threshold - b.threshold)
    const milestones = [...(config?.milestones || [])].sort((a, b) => a.threshold - b.threshold)
    if (!tiers.length && !milestones.length) return null
    return (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <SectionTitle
                id="rewards"
                kicker="Rewards"
                title={
                    <>
                        Unlock <GradientText>real rewards</GradientText>
                    </>
                }
                description="Hit a points threshold and the tier is yours."
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {tiers.map((t, i) => {
                    const unlocked = currentPoints !== undefined && currentPoints >= t.threshold
                    return (
                        <motion.div key={t.tier} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}>
                            <div className={cx('h-full rounded-3xl bg-gradient-to-br p-[1.5px]', TIER_GRADIENTS[t.tier] || TIER_GRADIENTS.GOLD)}>
                                <div className="flex h-full flex-col rounded-[22px] bg-[#140b1c] p-6">
                                    <div className="flex items-center justify-between">
                                        <p className={cx('bg-gradient-to-r bg-clip-text text-sm font-black uppercase tracking-[0.25em] text-transparent', TIER_GRADIENTS[t.tier])}>
                                            {t.tier}
                                        </p>
                                        {unlocked && <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[11px] font-bold text-emerald-300">Unlocked</span>}
                                    </div>
                                    <p className="mt-4 font-display text-4xl text-white">{fmt(t.threshold)}</p>
                                    <p className="text-xs uppercase tracking-wider text-[#9d8eab]">points</p>
                                    <ul className="mt-5 space-y-2 text-sm text-[#e6dbee]">
                                        {t.perks.map((p) => (
                                            <li key={p} className="flex gap-2">
                                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ffb13d]" aria-hidden="true" />
                                                {p}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </motion.div>
                    )
                })}
            </div>

            {milestones.length > 0 && (
                <motion.div {...fadeUp} className="mt-6">
                    <Glass>
                        <h3 className="text-lg font-bold text-white">College milestones</h3>
                        <p className="mt-1 text-sm text-[#cdbfd8]">Bonus points when people from one college sign up with your code.</p>
                        <div className="relative mt-8">
                            <div className={cx('absolute left-0 right-0 top-4 hidden h-0.5 opacity-60 sm:block', SI_GRADIENT)} aria-hidden="true" />
                            <ol className="relative grid gap-4 sm:grid-cols-4">
                                {milestones.map((m) => (
                                    <li key={m.name} className="text-center">
                                        <span className={cx('mx-auto flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white', SI_GRADIENT)}>
                                            {m.threshold}
                                        </span>
                                        <p className="mt-3 font-semibold text-white">{m.threshold} sign-ups</p>
                                        <p className="text-sm text-[#ffc7da]">+{fmt(m.points)} pts</p>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </Glass>
                </motion.div>
            )}
        </section>
    )
}

// ── FAQ ───────────────────────────────────────────────────────────────────────

const FAQS = [
    ['Who can apply?', 'Any student with an Anwesha account. Sign in, tell us your college and state, and our team reviews your application.'],
    [
        'Is this the same as Campus Ambassador?',
        'No. Social Icon is a separate program with its own leaderboard, points and referral codes (they start with "SI"). Campus Ambassador has its own page.',
    ],
    ['Where do I find my referral code?', 'Once approved, it appears in your Social Icon studio on this page, with a share link and WhatsApp button.'],
    ['How are posts scored?', 'Submit the link and the current numbers. A reviewer checks them, then points are calculated from likes, comments, shares, saves and views.'],
    ['Can points change?', 'The point values may be updated during the campaign. Points you already earned never go down.'],
]

export function FAQ() {
    const [open, setOpen] = useState(0)
    return (
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
            <SectionTitle kicker="FAQ" title="Questions, answered" align="center" />
            <div className="space-y-3">
                {FAQS.map(([q, a], i) => {
                    const isOpen = open === i
                    return (
                        <Glass key={q} className="p-0">
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                onClick={() => setOpen(isOpen ? -1 : i)}
                                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold text-white"
                            >
                                {q}
                                <FiChevronDown className={cx('shrink-0 transition', isOpen && 'rotate-180')} aria-hidden="true" />
                            </button>
                            {isOpen && <p className="px-6 pb-5 text-sm leading-relaxed text-[#cdbfd8]">{a}</p>}
                        </Glass>
                    )
                })}
            </div>
        </section>
    )
}
