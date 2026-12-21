import { api } from './api'

export const fetchCaProfile = () => api.get('/campus-ambassador/profile')
export const applyForCa = (payload) => api.post('/campus-ambassador/apply', payload)
export const fetchCaDashboard = () => api.get('/campus-ambassador/dashboard')
export const fetchCaRewards = () => api.get('/campus-ambassador/rewards')
export const fetchCaSubmissions = () => api.get('/campus-ambassador/submissions')
export const fetchCaLeaderboard = (type = 'global') => api.get('/campus-ambassador/leaderboard', { query: { type }, auth: false })
export const submitSocialProof = (payload) => api.post('/campus-ambassador/submit/social', payload)
export const submitOfflineProof = (payload) => api.post('/campus-ambassador/submit/offline', payload)
export const submitSponsorLead = (payload) => api.post('/campus-ambassador/submit/sponsor', payload)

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

// What the Judging Criteria table on the CA pages shows. Matches the campus-ambassador-service values.
export const CA_JUDGING = [
    { condition: 'Someone signs up with your referral code', points: '10xp' },
    { condition: 'Your referral registers for an event', points: '20xp' },
    { condition: 'Your referral pays for a special event', points: '100xp' },
    { condition: 'Social media post (Instagram, LinkedIn, YouTube, WhatsApp…)', points: '5xp+ by reach' },
    { condition: 'Offline publicity (posters, standees, announcements)', points: '50xp (up to 500xp)' },
    { condition: 'Sponsor lead: submitted / meeting / converted', points: '20 / 100 / 600xp' },
    { condition: 'College milestones: 10, 25, 50, 100 sign-ups', points: '100–1000xp' },
]

export const CA_REWARD_TIERS = [
    { tier: 'Bronze', threshold: 100, perks: ['E-Certificate of Excellence'] },
    { tier: 'Silver', threshold: 300, perks: ['E-Certificate of Excellence', 'Official Anwesha Goodies Bag'] },
    { tier: 'Gold', threshold: 1000, perks: ['Exclusive Merchandise (T-Shirt)', 'VIP Fest Pass'] },
    { tier: 'Platinum', threshold: 3000, perks: ['Cash Prizes', 'Sponsor Gift Hampers', 'Summer Internship Opportunities'] },
]

export const formatDate = (iso) => {
    if (!iso) return ''
    const d = new Date(iso)
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}
