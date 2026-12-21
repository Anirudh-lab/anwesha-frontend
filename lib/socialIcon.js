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

// Point values come from the Social Icon points config (editable by admins), so the page never goes stale.
const pts = (n) => `${Number(n).toLocaleString('en-IN')} pts`

export const howToEarn = (cfg) => {
    if (!cfg) return []
    const sponsorMax = Math.max(...Object.values(cfg.sponsor || {}).map(Number).filter(Number.isFinite), 0)
    const milestonePoints = (cfg.milestones || []).map((m) => m.points)
    const milestoneThresholds = (cfg.milestones || []).map((m) => m.threshold)
    return [
        { title: 'Referral sign-up', points: pts(cfg.referral_signup), detail: 'Someone registers on Anwesha with your referral code.' },
        { title: 'Event registration', points: pts(cfg.event_registration), detail: 'A person you referred registers for an event.' },
        { title: 'Paid registration', points: pts(cfg.paid_registration), detail: 'A person you referred pays for a special event.' },
        { title: 'Social media post', points: `${pts(cfg.social.min_points)}+`, detail: 'Scored on reach: likes, comments, shares, saves and views.' },
        {
            title: 'Offline publicity',
            points: `up to ${pts(cfg.offline.max_points)}`,
            detail: `Posters, standees, notice boards, classroom announcements. Usually ${pts(cfg.offline.default_points)}.`,
        },
        {
            title: 'Sponsor lead',
            points: `up to ${pts(sponsorMax)}`,
            detail: `${pts(cfg.sponsor.SUBMITTED)} on submission, more as the lead moves to a meeting and a deal.`,
        },
        ...(milestonePoints.length
            ? [
                  {
                      title: 'College milestones',
                      points: `${Math.min(...milestonePoints)}–${Math.max(...milestonePoints)} pts`,
                      detail: `Bonus at ${milestoneThresholds.join(', ')} referrals from one college.`,
                  },
              ]
            : []),
    ]
}

export const formatDate = (iso) => {
    if (!iso) return ''
    const d = new Date(iso)
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}
