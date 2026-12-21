import { useEffect, useState } from 'react'
import { api } from './api'

export const fetchSiProfile = () => api.get('/social-icon/profile')
export const applyForSi = (payload) => api.post('/social-icon/apply', payload)
export const fetchSiDashboard = () => api.get('/social-icon/dashboard')
export const fetchSiRewards = () => api.get('/social-icon/rewards')
export const fetchSiSubmissions = () => api.get('/social-icon/submissions')
export const fetchSiLeaderboard = (type = 'global') => api.get('/social-icon/leaderboard', { query: { type }, auth: false })
export const submitSocialProof = (payload) => api.post('/social-icon/submit/social', payload)
export const submitOfflineProof = (payload) => api.post('/social-icon/submit/offline', payload)
export const fetchSiPoints = () => api.get('/social-icon/points', { auth: false })
export const submitSponsorLead = (payload) => api.post('/social-icon/submit/sponsor', payload)

export const PLATFORMS = [
    { value: 'INSTAGRAM_REEL', label: 'Instagram Reel' },
    { value: 'INSTAGRAM_STORY', label: 'Instagram Story' },
    { value: 'LINKEDIN_POST', label: 'LinkedIn Post' },
    { value: 'YOUTUBE_PROMOTION', label: 'YouTube' },
    { value: 'FACEBOOK_PROMOTION', label: 'Facebook' },
    { value: 'WHATSAPP_PROMOTION', label: 'WhatsApp' },
]

export const OFFLINE_TYPES = [
    { value: 'POSTERS', label: 'Posters' },
    { value: 'STANDEES', label: 'Standees' },
    { value: 'NOTICE_BOARD_PROMOTIONS', label: 'Notice board' },
    { value: 'CLASSROOM_ANNOUNCEMENTS', label: 'Classroom announcement' },
    { value: 'WORKSHOP_PROMOTIONS', label: 'Workshop promotion' },
]

export const labelFor = (list, value) => list.find((item) => item.value === value)?.label || value

export const SPONSOR_STATUS_LABELS = {
    SUBMITTED: 'Submitted',
    REVIEWED: 'Reviewed',
    MEETING_SCHEDULED: 'Meeting scheduled',
    CONVERTED: 'Converted',
    REJECTED: 'Rejected',
}

export const STATUS_TONES = {
    PENDING: 'warning',
    SUBMITTED: 'warning',
    APPROVED: 'success',
    CONVERTED: 'success',
    REVIEWED: 'info',
    MEETING_SCHEDULED: 'info',
    REJECTED: 'danger',
}

export const formatDate = (iso) => {
    if (!iso) return ''
    const d = new Date(iso)
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

// ── Points shown on the Social Icon pages ──────────────────────────────────────
// Starting values (same as the backend defaults); replaced by the live config once it loads.
export const SI_DEFAULT_POINTS = {
    referral_signup: 10,
    event_registration: 20,
    paid_registration: 100,
    social: { view_points: 0.05, view_cap: 1000, like: 1, comment: 2, share: 5, save: 3, min_points: 5 },
    offline: { default_points: 50, max_points: 500 },
    sponsor: { SUBMITTED: 20, REVIEWED: 50, MEETING_SCHEDULED: 100, CONVERTED: 600, REJECTED: 0 },
    milestones: [
        { threshold: 10, name: 'SI_10', points: 100 },
        { threshold: 25, name: 'SI_25', points: 250 },
        { threshold: 50, name: 'SI_50', points: 500 },
        { threshold: 100, name: 'SI_100', points: 1000 },
    ],
    reward_tiers: [
        { tier: 'BRONZE', threshold: 100, perks: ['E-Certificate of Excellence'] },
        { tier: 'SILVER', threshold: 300, perks: ['E-Certificate of Excellence', 'Official Anwesha Goodies Bag'] },
        { tier: 'GOLD', threshold: 1000, perks: ['Exclusive Merchandise (T-Shirt)', 'VIP Fest Pass'] },
        { tier: 'PLATINUM', threshold: 3000, perks: ['Cash Prizes', 'Sponsor Gift Hampers', 'Summer Internship Opportunities'] },
    ],
}

// Live points config (editable from the admin panel), falling back to the starting values.
export function useSiPointsConfig() {
    const [config, setConfig] = useState(SI_DEFAULT_POINTS)
    useEffect(() => {
        let active = true
        fetchSiPoints().then((res) => active && res.ok && res.data?.data && setConfig(res.data.data))
        return () => {
            active = false
        }
    }, [])
    return config
}

// Rows for the "Judging Criteria" table, in the same format as the CA page.
export const siJudging = (cfg) => {
    const s = cfg.social
    const ms = [...(cfg.milestones || [])].sort((a, b) => a.threshold - b.threshold)
    return [
        { condition: 'Someone signs up with your referral code', points: `${cfg.referral_signup}xp` },
        { condition: 'Your referral registers for an event', points: `${cfg.event_registration}xp` },
        { condition: 'Your referral pays for a special event', points: `${cfg.paid_registration}xp` },
        { condition: 'Social media post (Instagram, LinkedIn, YouTube, WhatsApp…)', points: `${s.min_points}xp+ by reach` },
        { condition: 'Offline publicity (posters, standees, announcements)', points: `${cfg.offline.default_points}xp (up to ${cfg.offline.max_points}xp)` },
        {
            condition: 'Sponsor lead: submitted / meeting / converted',
            points: `${cfg.sponsor.SUBMITTED} / ${cfg.sponsor.MEETING_SCHEDULED} / ${cfg.sponsor.CONVERTED}xp`,
        },
        ...(ms.length
            ? [
                  {
                      condition: `College milestones: ${ms.map((m) => m.threshold).join(', ')} sign-ups`,
                      points: `${ms[0].points}–${ms[ms.length - 1].points}xp`,
                  },
              ]
            : []),
    ]
}

export const siRewardTiers = (cfg) =>
    [...(cfg.reward_tiers || [])]
        .sort((a, b) => a.threshold - b.threshold)
        .map((t) => ({ tier: t.tier.charAt(0) + t.tier.slice(1).toLowerCase(), threshold: t.threshold, perks: t.perks }))
