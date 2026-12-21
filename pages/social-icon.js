import { useCallback, useContext, useEffect, useState } from 'react'
import Head from 'next/head'
import { AuthContext } from '../components/authContext'
import { hasValidStoredToken, loginUrl } from '../lib/api'
import { fetchSiDashboard, fetchSiPoints, fetchSiProfile, fetchSiRewards, fetchSiSubmissions } from '../lib/socialIcon'
import { FAQ, Hero, PointsGuide, Rewards, WhatYouDo } from '../components/SocialIcon/Landing'
import Leaderboard from '../components/SocialIcon/Leaderboard'
import { JoinPanel, Studio } from '../components/SocialIcon/Studio'
import { PillLink } from '../components/SocialIcon/theme'

const PAGE_URL = 'https://anwesha.iitp.ac.in/social-icon'
const PAGE_TITLE = 'Anwesha Social Icon | Anwesha 2027, IIT Patna'
const PAGE_DESCRIPTION =
    'Become an Anwesha Social Icon. Create reels and posts for Anwesha 2027, refer friends with your own code, bring in sponsors and climb the leaderboard for rewards.'

const fmt = (n) => Number(n || 0).toLocaleString('en-IN')

export default function SocialIconPage() {
    const auth = useContext(AuthContext)
    const [mounted, setMounted] = useState(false)
    const [config, setConfig] = useState(null)
    // { status: 'loading' | 'none' | 'error' | 'ready', profile, dashboard, rewards, submissions, partialError }
    const [si, setSi] = useState({ status: 'loading' })
    const [tick, setTick] = useState(0)

    useEffect(() => setMounted(true), [])
    const signedIn = mounted && (Boolean(auth?.token) || hasValidStoredToken())
    const user = auth?.state?.user || null

    // Public point values (from the admin-editable Social Icon config).
    useEffect(() => {
        let active = true
        fetchSiPoints().then((res) => active && res.ok && setConfig(res.data.data))
        return () => {
            active = false
        }
    }, [])

    useEffect(() => {
        if (!signedIn) return undefined
        let active = true
        ;(async () => {
            const profileRes = await fetchSiProfile()
            if (!active) return
            if (profileRes.status === 404) return setSi({ status: 'none' })
            if (!profileRes.ok) return setSi({ status: 'error', error: profileRes.message })
            const profile = profileRes.data.data
            if (profile.status !== 'APPROVED') return setSi({ status: 'ready', profile })
            const [d, r, s] = await Promise.all([fetchSiDashboard(), fetchSiRewards(), fetchSiSubmissions()])
            if (!active) return
            setSi({
                status: 'ready',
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
    }, [signedIn, tick])

    const reload = useCallback(() => setTick((t) => t + 1), [])

    const profile = si.profile
    const approved = signedIn && profile?.status === 'APPROVED'
    const pending = signedIn && profile?.status === 'PENDING'

    const actions = approved ? (
        <>
            <PillLink href="#studio" size="lg">
                Open my studio
            </PillLink>
            <PillLink href="#submit" variant="ghost" size="lg">
                Submit work
            </PillLink>
        </>
    ) : (
        <>
            <PillLink href="#join" size="lg">
                {pending ? 'Check my application' : 'Apply now'}
            </PillLink>
            <PillLink href="#points" variant="ghost" size="lg">
                How points work
            </PillLink>
        </>
    )

    const heroStats = config
        ? [
              ['Per sign-up', `${fmt(config.referral_signup)} pts`],
              ['Per paid reg', `${fmt(config.paid_registration)} pts`],
              ['Sponsor deal', `${fmt(config.sponsor?.CONVERTED)} pts`],
          ]
        : []

    return (
        <>
            <Head>
                <title>{PAGE_TITLE}</title>
                <meta name="description" content={PAGE_DESCRIPTION} />
                <link rel="canonical" href={PAGE_URL} key="canonical" />
                <meta property="og:type" content="website" key="og:type" />
                <meta property="og:url" content={PAGE_URL} key="og:url" />
                <meta property="og:title" content={PAGE_TITLE} key="og:title" />
                <meta property="og:description" content={PAGE_DESCRIPTION} key="og:description" />
            </Head>
            <main className="min-h-screen overflow-x-hidden bg-[#0d0714] font-sans text-[#f3ecf7]">
                <Hero config={config} actions={actions} stats={heroStats} />

                {approved && (
                    <Studio
                        user={user}
                        profile={profile}
                        dashboard={si.dashboard}
                        rewards={si.rewards}
                        submissions={si.submissions}
                        config={config}
                        partialError={si.partialError}
                        onChanged={reload}
                    />
                )}

                <WhatYouDo />
                <PointsGuide config={config} />
                <Rewards config={config} currentPoints={approved ? si.dashboard?.total_points ?? profile.total_points : undefined} />
                <Leaderboard highlightUserId={approved ? profile.user_id : undefined} />

                {!approved && (
                    <JoinPanel
                        signedIn={signedIn}
                        status={signedIn ? si.status : 'signed-out'}
                        profile={profile}
                        user={user}
                        loginHref={loginUrl('/social-icon#join')}
                        onApplied={reload}
                    />
                )}

                <FAQ />
            </main>
        </>
    )
}
