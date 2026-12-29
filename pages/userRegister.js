import React, { useEffect, useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import RegisterForm from '../components/home27/RegisterForm'
import details from '../components/prof_staff_details'
import { captureReferral } from '../lib/referral'
import { promptGoogleOneTap } from '../lib/googleAuth'

const host = process.env.NEXT_PUBLIC_HOST || '/api/backend'

export default function UserRegisterPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [referralCode, setReferralCode] = useState('')

    useEffect(() => {
        if (!router.isReady) return
        const code = captureReferral(router.query)
        if (code) setReferralCode((current) => current || code)
    }, [router.isReady, router.query])

    const handleRegister = async (values) => {
        const {
            name,
            userType,
            college,
            email,
            phone,
            dob,
            gender,
            password,
            confirmPassword,
            referralCode: refCode,
        } = values

        if (name.length < 5) {
            toast.warning('Username is too short', { position: 'top-right', theme: 'light' })
            return
        }
        if (userType === 'iitp_student' && email.match(/\dres\d/)) {
            toast.error('Online IITP students fall under the standard "student" type', {
                position: 'top-right',
                theme: 'light',
            })
            return
        }
        if (!gender) {
            toast.warning('Please select your gender', { position: 'top-right', theme: 'light' })
            return
        }
        if (password !== confirmPassword) {
            toast.warning('Passwords do not match', { position: 'top-right', theme: 'light' })
            return
        }
        if (
            email
                .toLowerCase()
                .match(
                    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
                ) == null
        ) {
            toast.warning('Please provide a valid email address', {
                position: 'top-right',
                theme: 'light',
            })
            return
        }
        if (phone.match(/^[0-9]{10}$/) == null) {
            toast.warning('Please provide a valid 10-digit phone number', {
                position: 'top-right',
                theme: 'light',
            })
            return
        }

        let isProf = ''
        for (let i = 0; i < details.length; i++) {
            if (details[i].webmail === email) {
                isProf = 'faculty'
                break
            }
        }

        const body = {
            phone_number: phone,
            full_name: name,
            email_id: email.toLowerCase(),
            password,
            college_name: userType === 'iitp_student' || isProf ? 'IIT Patna' : college,
            gender,
            dob,
            user_type: isProf || userType,
            referral_code: refCode || undefined,
        }

        try {
            setLoading(true)
            const response = await fetch(`${host}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            })

            const data = await response.json().catch(() => ({}))
            setLoading(false)

            if (response.status === 201 || response.status === 200) {
                toast.success('Verify your email to complete registration! Redirecting...', {
                    position: 'top-right',
                    autoClose: 2000,
                    theme: 'light',
                })
                router.push(
                    { pathname: '/send-verification', query: { email: body.email_id } },
                    '/send-verification'
                )
            } else if (response.status === 409 && data.message?.includes('not verified')) {
                toast.info('Account exists but is unverified. Redirecting...', {
                    position: 'top-right',
                    autoClose: 3000,
                    theme: 'light',
                })
                router.push(
                    { pathname: '/send-verification', query: { email: body.email_id } },
                    '/send-verification'
                )
            } else {
                toast.error(data.message || 'Registration failed. Please try again.', {
                    position: 'top-right',
                    autoClose: 5000,
                    theme: 'light',
                })
            }
        } catch (err) {
            setLoading(false)
            console.error('Registration Request Error:', err)
            toast.error('Unable to register. Check your internet connection.', {
                position: 'top-right',
                autoClose: 3000,
                theme: 'light',
            })
        }
    }

    const handleGoogle = () => {
        promptGoogleOneTap()
    }

    return (
        <>
            <Head>
                <title>User Register - Anwesha 2027</title>
                <meta name="description" content="Create your Anwesha 2027 account — IIT Patna." />
                <link rel="icon" href="/logo_no_bg.svg" />
            </Head>
            <ToastContainer
                position="top-right"
                autoClose={3000}
                newestOnTop
                closeOnClick
                theme="light"
            />
            <RegisterForm
                onSubmit={handleRegister}
                onGoogle={handleGoogle}
                loading={loading}
                initialReferralCode={referralCode}
            />
        </>
    )
}
