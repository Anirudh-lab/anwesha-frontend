import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import styles from '../../styles/socialIcon.module.css'
import Shell, { Notice } from '../../components/SocialIcon/Shell'
import { useSocialIconAccount } from '../../components/SocialIcon/useSocialIcon'
import { loginUrl } from '../../lib/api'
import { applyForSi, formatDate } from '../../lib/socialIcon'

function ApplyForm({ user, profile, onApplied }) {
    const reapply = profile?.status === 'REJECTED'
    const [college, setCollege] = useState(profile?.college_name || '')
    const [state, setState] = useState(profile?.state || '')
    const [errors, setErrors] = useState({})
    const [formError, setFormError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    // Pre-fill the college from the Anwesha profile once it has loaded.
    useEffect(() => {
        if (user) setCollege((c) => c || user.college_name || user.collage_name || '')
    }, [user])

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
        else setFormError(res.message || 'Could not submit your application')
    }

    return (
        <div className={styles.card}>
            <h2 className={styles.cardTitle}>{reapply ? 'Apply again' : 'Apply to be a Social Icon'}</h2>
            <p className={styles.cardText} style={{ marginBottom: '1.4rem' }}>
                {reapply
                    ? 'Your last application was not approved. Check your details and apply again.'
                    : 'Your name and email come from your Anwesha account. Tell us where you study.'}
            </p>
            <form className={styles.form} onSubmit={submit} noValidate>
                <div className={styles.formRow}>
                    <div className={styles.field}>
                        <label htmlFor="si-name">Full name</label>
                        <input id="si-name" value={user?.full_name || ''} readOnly />
                    </div>
                    <div className={styles.field}>
                        <label htmlFor="si-email">Email</label>
                        <input id="si-email" value={user?.email_id || ''} readOnly />
                    </div>
                </div>
                <div className={`${styles.field} ${errors.college ? styles.fieldError : ''}`}>
                    <label htmlFor="si-college">College</label>
                    <input
                        id="si-college"
                        value={college}
                        maxLength={200}
                        autoComplete="organization"
                        placeholder="e.g. IIT Patna"
                        onChange={(e) => setCollege(e.target.value)}
                        aria-invalid={Boolean(errors.college)}
                    />
                    {errors.college && <p className={styles.error}>{errors.college}</p>}
                </div>
                <div className={`${styles.field} ${errors.state ? styles.fieldError : ''}`}>
                    <label htmlFor="si-state">State</label>
                    <input
                        id="si-state"
                        value={state}
                        maxLength={100}
                        autoComplete="address-level1"
                        placeholder="e.g. Bihar"
                        onChange={(e) => setState(e.target.value)}
                        aria-invalid={Boolean(errors.state)}
                    />
                    {errors.state && <p className={styles.error}>{errors.state}</p>}
                </div>
                {formError && (
                    <p className={styles.alert} role="alert">
                        {formError}
                    </p>
                )}
                <div>
                    <button type="submit" className={`${styles.btnLight} ${styles.btnMd}`} disabled={submitting}>
                        {submitting ? 'Submitting…' : reapply ? 'Apply again' : 'Submit application'}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default function SocialIconRegister() {
    const { account, user, reload } = useSocialIconAccount()
    const { status, profile } = account

    let content
    if (status === 'loading') {
        content = <p className={styles.loading}>Loading…</p>
    } else if (status === 'signed-out') {
        content = (
            <Notice
                title="Sign in to register"
                actions={
                    <>
                        <Link href={loginUrl('/social-icon/register')} className={`${styles.btnLight} ${styles.btnMd}`}>
                            Log in
                        </Link>
                        <Link href="/userRegister" className={`${styles.btnGhost} ${styles.btnMd}`}>
                            Create account
                        </Link>
                    </>
                }
            >
                Social Icons use their Anwesha account. Log in, or create an account first, then come back here to apply.
            </Notice>
        )
    } else if (status === 'error') {
        content = <Notice title="Something went wrong">{account.error || 'Please refresh the page.'}</Notice>
    } else if (status === 'PENDING') {
        content = (
            <Notice title="Application under review">
                You applied on {formatDate(profile.created_at)} from {profile.college_name}. Our team reviews every application; once you are approved,
                your referral code will appear on your dashboard.
            </Notice>
        )
    } else if (status === 'APPROVED') {
        content = (
            <Notice
                title="You are a Social Icon"
                actions={
                    <Link href="/social-icon/dashboard" className={`${styles.btnLight} ${styles.btnMd}`}>
                        Go to dashboard
                    </Link>
                }
            >
                Your application is approved. Get your referral code and start submitting your work from the dashboard.
            </Notice>
        )
    } else {
        content = <ApplyForm user={user} profile={profile} onApplied={reload} />
    }

    return (
        <Shell title="Register" active="/social-icon/register" description="Apply to be an Anwesha Social Icon">
            <div className={styles.registerGrid}>
                <Image src="/social_icon_page/diver.png" alt="" width={703} height={873} className={styles.art} />
                <div>{content}</div>
            </div>
        </Shell>
    )
}
