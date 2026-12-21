import React, { useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import Modal from '../Modal'
import styles from './style.module.css'
import { motion } from 'framer-motion'
import GreetingLottie from '../displaylottie'
import { ButtonLoader } from '../Loader'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AuthContext } from '../authContext'
import { hasValidStoredToken, loginUrl } from '../../lib/api'
import { applyForCa, fetchCaProfile } from '../../lib/campusAmbassador'

// A Campus Ambassador uses their normal Anwesha account: sign in (or sign up) first, then apply here.
const CampusAmbassadorForm = () => {
    const auth = useContext(AuthContext)
    const [mounted, setMounted] = useState(false)
    // 'loading' | 'none' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'error'
    const [status, setStatus] = useState('loading')
    const [college, setCollege] = useState('')
    const [state, setState] = useState('')
    const [success, setSuccess] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => setMounted(true), [])
    const signedIn = mounted && (Boolean(auth?.token) || hasValidStoredToken())
    const user = auth?.state?.user || null

    useEffect(() => {
        if (!signedIn) return undefined
        let active = true
        fetchCaProfile().then((res) => {
            if (!active) return
            if (res.status === 404) return setStatus('none')
            if (!res.ok) return setStatus('error')
            const profile = res.data.data
            setStatus(profile.status)
            if (profile.status === 'REJECTED') {
                setCollege(profile.college_name || '')
                setState(profile.state || '')
            }
        })
        return () => {
            active = false
        }
    }, [signedIn])

    // Pre-fill the college from the Anwesha profile once it loads.
    useEffect(() => {
        if (user) setCollege((c) => c || user.college_name || user.collage_name || '')
    }, [user])

    const handleSubmit = async (event) => {
        event.preventDefault()
        if (submitting) return
        if (!college.trim() || !state.trim()) {
            toast.error('Please fill your college and state')
            return
        }
        setSubmitting(true)
        const res = await applyForCa({ college_name: college.trim(), state: state.trim() })
        setSubmitting(false)
        if (res.ok) {
            setSuccess(true)
            setStatus('PENDING')
        } else {
            toast.error(res.message || 'Could not submit your application')
        }
    }

    const message = (title, body, actions) => (
        <motion.div
            className={styles.mainForm}
            initial={{ opacity: 0, x: '100%' }}
            whileInView={{ opacity: 1, x: '0%' }}
            transition={{ duration: 1 }}
        >
            <div className={styles.notice}>
                <h2>{title}</h2>
                <p>{body}</p>
                {actions && <div className={styles.noticeActions}>{actions}</div>}
            </div>
        </motion.div>
    )

    const renderRight = () => {
        if (!mounted || (signedIn && status === 'loading')) {
            return message('Loading…', 'Checking your Campus Ambassador status.', null)
        }

        if (!signedIn) {
            return message(
                'Sign in first',
                'Campus Ambassadors use their Anwesha account. Log in or create an account, then come back here to apply.',
                <>
                    <Link href={loginUrl('/ca-register')} className={styles.linkButton}>
                        Log in
                    </Link>
                    <Link href="/userRegister" className={styles.linkButtonAlt}>
                        Create account
                    </Link>
                </>
            )
        }

        if (status === 'error') {
            return message('Something went wrong', 'We could not check your application. Please refresh the page.', null)
        }

        if (status === 'PENDING' || status === 'APPROVED') {
            return message(
                status === 'PENDING' ? 'Application under review' : 'You are a Campus Ambassador',
                status === 'PENDING'
                    ? 'Thanks for applying! Our team reviews every application. Once approved, your referral code appears on the dashboard.'
                    : 'Your application is approved. Grab your referral code and start earning points.',
                <Link href="/ca-login" className={styles.linkButton}>
                    Go to dashboard
                </Link>
            )
        }

        return (
            <motion.form
                className={styles.mainForm}
                onSubmit={handleSubmit}
                noValidate
                initial={{ opacity: 0, x: '100%' }}
                whileInView={{ opacity: 1, x: '0%' }}
                transition={{ duration: 1 }}
            >
                {status === 'REJECTED' && (
                    <p className={styles.formNote}>
                        Your last application was not approved. Update your details and apply again.
                    </p>
                )}
                <div className={styles.form_row}>
                    <div className={styles.field}>
                        <label htmlFor="ca_name">Full Name</label>
                        <br />
                        <input id="ca_name" type="text" value={user?.full_name || ''} readOnly />
                        <br />
                    </div>
                    <div className={styles.field}>
                        <label htmlFor="ca_email">Email ID</label>
                        <br />
                        <input id="ca_email" type="email" value={user?.email_id || ''} readOnly />
                        <br />
                    </div>
                </div>
                <div className={styles.field}>
                    <label htmlFor="ca_college">College Name</label>
                    <br />
                    <input
                        id="ca_college"
                        type="text"
                        placeholder="Eg: IIT Patna"
                        maxLength={200}
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        required
                    />
                    <br />
                </div>
                <div className={styles.field}>
                    <label htmlFor="ca_state">State</label>
                    <br />
                    <input
                        id="ca_state"
                        type="text"
                        placeholder="Eg: Bihar"
                        maxLength={100}
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        required
                    />
                    <br />
                </div>
                <motion.div className={styles.buttonWrapper} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.8 }}>
                    <button type="submit" disabled={submitting}>
                        <ButtonLoader loading={submitting} label="Submitting">
                            {status === 'REJECTED' ? 'Apply again' : 'Submit'}
                        </ButtonLoader>
                    </button>
                </motion.div>
            </motion.form>
        )
    }

    return (
        <div>
            <ToastContainer position="top-right" autoClose={3000} newestOnTop pauseOnFocusLoss theme="light" />
            <motion.h1
                className={styles.mainHeading}
                initial={{ opacity: 0, y: '-100%' }}
                whileInView={{ opacity: 1, y: '0%' }}
                transition={{ duration: 1 }}
            >
                Register for Campus ambassador
            </motion.h1>
            <div className={styles.form}>
                <motion.div
                    className={styles.lottie_container}
                    initial={{ opacity: 0, x: '-100%' }}
                    whileInView={{ opacity: 1, x: '0%' }}
                    transition={{ duration: 1 }}
                >
                    <GreetingLottie animationPath="https://assets2.lottiefiles.com/packages/lf20_jcikwtux.json" />
                </motion.div>
                {renderRight()}
                {success && (
                    <Modal
                        title="Application submitted"
                        body="You have applied for Campus Ambassador. We will review it soon; your referral code will appear on the dashboard once approved."
                        closeHandler={setSuccess}
                    />
                )}
            </div>
        </div>
    )
}

export default CampusAmbassadorForm
