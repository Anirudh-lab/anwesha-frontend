import { useCallback, useContext, useEffect, useState } from 'react'
import { AuthContext } from '../authContext'
import { hasValidStoredToken } from '../../lib/api'
import { fetchSiDashboard, fetchSiPoints, fetchSiProfile, fetchSiRewards, fetchSiSubmissions } from '../../lib/socialIcon'

// Public point values from the admin-editable Social Icon config.
export function usePointsConfig() {
    const [config, setConfig] = useState(null)
    useEffect(() => {
        let active = true
        fetchSiPoints().then((res) => active && res.ok && setConfig(res.data.data))
        return () => {
            active = false
        }
    }, [])
    return config
}

// The signed-in user's Social Icon state. `withDetails` also loads dashboard, rewards and submissions.
// account.status: 'loading' | 'signed-out' | 'none' | 'error' | 'PENDING' | 'REJECTED' | 'APPROVED'
export function useSocialIconAccount({ withDetails = false } = {}) {
    const auth = useContext(AuthContext)
    const [mounted, setMounted] = useState(false)
    const [account, setAccount] = useState({ status: 'loading' })
    const [tick, setTick] = useState(0)

    useEffect(() => setMounted(true), [])
    const signedIn = mounted && (Boolean(auth?.token) || hasValidStoredToken())

    useEffect(() => {
        if (!mounted) return undefined
        if (!signedIn) {
            setAccount({ status: 'signed-out' })
            return undefined
        }
        let active = true
        ;(async () => {
            const profileRes = await fetchSiProfile()
            if (!active) return
            if (profileRes.status === 404) return setAccount({ status: 'none' })
            if (!profileRes.ok) return setAccount({ status: 'error', error: profileRes.message })
            const profile = profileRes.data.data
            if (profile.status !== 'APPROVED' || !withDetails) return setAccount({ status: profile.status, profile })
            const [d, r, s] = await Promise.all([fetchSiDashboard(), fetchSiRewards(), fetchSiSubmissions()])
            if (!active) return
            setAccount({
                status: 'APPROVED',
                profile,
                dashboard: d.ok ? d.data.data : null,
                rewards: r.ok ? r.data : null,
                submissions: s.ok ? s.data.data : null,
                partialError: [d, r, s].find((x) => !x.ok)?.message || '',
            })
        })()
        return () => {
            active = false
        }
    }, [mounted, signedIn, withDetails, tick])

    const reload = useCallback(() => setTick((t) => t + 1), [])
    return { account, user: auth?.state?.user || null, reload }
}
