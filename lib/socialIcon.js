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
