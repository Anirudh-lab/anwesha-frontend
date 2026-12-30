import React, { useContext, useEffect, useRef, useState } from 'react'
import { FiAlertCircle, FiArrowRight, FiCheck, FiFileText, FiUploadCloud } from 'react-icons/fi'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Link from 'next/link'
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AuthContext } from '../components/authContext'
import styles from '../styles/submit-id.module.css'
import { ButtonLoader } from '../components/Loader'
import useDocumentCheck from '../components/Fest/useDocumentCheck'
import {
    requestUploadUrl,
    submitIdCard,
    uploadFileToS3,
    validateIdFile,
} from '../lib/idVerification'

/**
 * Task 4 — Student Dual Document Verification (College ID + Aadhar ID).
 * Route: /submit-id?token=xxx (token comes from verification email).
 */
export default function SubmitId() {
    const router = useRouter()
    const auth = useContext(AuthContext)

    const [emailToken, setEmailToken] = useState('')

    // College ID state
    const [collegeIdNumber, setCollegeIdNumber] = useState('')
    const [collegeIdFile, setCollegeIdFile] = useState(null)
    const [dragActiveCollege, setDragActiveCollege] = useState(false)

    // Aadhar ID state
    const [aadharIdNumber, setAadharIdNumber] = useState('')
    const [aadharIdFile, setAadharIdFile] = useState(null)
    const [dragActiveAadhar, setDragActiveAadhar] = useState(false)

    // Documents are kept only once they pass the check in lib/documentValidation.js
    const collegeCheck = useDocumentCheck()
    const aadharCheck = useDocumentCheck()
    const [collegeError, setCollegeError] = useState('')
    const [aadharError, setAadharError] = useState('')
    const documentsReady = Boolean(collegeIdFile && aadharIdFile)

    const [submitting, setSubmitting] = useState(false)
    const [submittingStep, setSubmittingStep] = useState('')
    const [submitted, setSubmitted] = useState(false) // UPLOADED / pending-review
    const [verifiedStatus, setVerifiedStatus] = useState(null)
    const [formError, setFormError] = useState('')
    const [step, setStep] = useState(0) // Phones show one document at a time
    const uploadedRef = useRef({}) // Files already in storage, so a retry does not send them again

    // Ensure user is logged in before allowing access to this page
    useEffect(() => {
        if (!router.isReady) return
        const storedToken =
            typeof window !== 'undefined'
                ? localStorage.getItem('anwesha_token')
                : null
        if (!auth?.token && !storedToken) {
            router.replace(
                `/userLogin?callbackUrl=${encodeURIComponent(router.asPath)}`
            )
        }
    }, [router.isReady, auth?.token, router.asPath, router])

    // Step 1: read verification token from query params
    useEffect(() => {
        if (!router.isReady) return
        const t = router.query?.token
        if (typeof t === 'string' && t) {
            setEmailToken(t)
        }
    }, [router.isReady, router.query?.token, router])

    // Surface existing verification state from profile (UPLOADED / VERIFIED)
    useEffect(() => {
        const u = auth?.state?.user
        const s = u?.id_card_status || u?.idCardStatus || u?.id_card?.status
        if (s) setVerifiedStatus(String(s).toUpperCase())
    }, [auth?.state?.user])

    const pickDocument = async (file, docType) => {
        if (!file || submitting) return false
        const isCollege = docType === 'college_id'
        const documentCheck = isCollege ? collegeCheck : aadharCheck
        const setFile = isCollege ? setCollegeIdFile : setAadharIdFile
        const setError = isCollege ? setCollegeError : setAadharError
        setFormError('')
        setFile(null)
        documentCheck.reset()
        const ruleError = validateIdFile(file, docType) || ''
        setError(ruleError)
        if (ruleError) return false
        const passed = await documentCheck.check(file)
        if (passed) setFile(file)
        return passed
    }

    const handleFileChangeCollege = async (e) => {
        const input = e.target
        if ((await pickDocument(input.files?.[0], 'college_id')) === false) input.value = ''
    }

    const handleDragCollege = (e) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActiveCollege(true)
        } else if (e.type === 'dragleave') {
            setDragActiveCollege(false)
        }
    }

    const handleDropCollege = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActiveCollege(false)
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            pickDocument(e.dataTransfer.files[0], 'college_id')
        }
    }

    const handleFileChangeAadhar = async (e) => {
        const input = e.target
        if ((await pickDocument(input.files?.[0], 'aadhar_id')) === false) input.value = ''
    }

    const handleDragAadhar = (e) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActiveAadhar(true)
        } else if (e.type === 'dragleave') {
            setDragActiveAadhar(false)
        }
    }

    const handleDropAadhar = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActiveAadhar(false)
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            pickDocument(e.dataTransfer.files[0], 'aadhar_id')
        }
    }

    const notify = (type, msg) => {
        if (type === 'success') toast.success(msg)
        else if (type === 'warn') toast.warning(msg)
        else toast.error(msg)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (submitting || submitted || collegeCheck.checking || aadharCheck.checking) return // prevent duplicates
        setFormError('')

        if (!emailToken) {
            const msg = 'Invalid token. Please use the link from your email.'
            setFormError(msg)
            notify('error', msg)
            return
        }
        if (!auth?.token) {
            const msg = 'Please login to submit your ID.'
            setFormError(msg)
            notify('error', msg)
            router.push(`/userLogin?callbackUrl=${encodeURIComponent(router.asPath)}`)
            return
        }

        // College ID Validation
        if (!collegeIdNumber.trim()) {
            const msg = 'Please enter your College / Student ID number.'
            setFormError(msg)
            notify('error', msg)
            return
        }
        const collegeFileErr = validateIdFile(collegeIdFile, 'college_id')
        if (collegeFileErr) {
            const msg = `College ID: ${collegeFileErr}`
            setFormError(msg)
            notify('error', msg)
            return
        }

        // Aadhar ID Validation
        const cleanAadhar = aadharIdNumber.replace(/[\s-]/g, '')
        if (!cleanAadhar) {
            const msg = 'Please enter your Aadhar Card number.'
            setFormError(msg)
            notify('error', msg)
            return
        }
        if (!/^\d{12}$/.test(cleanAadhar)) {
            const msg = 'Aadhar number must be a valid 12-digit number.'
            setFormError(msg)
            notify('error', msg)
            return
        }
        const aadharFileErr = validateIdFile(aadharIdFile, 'aadhar_id')
        if (aadharFileErr) {
            const msg = `Aadhar Card: ${aadharFileErr}`
            setFormError(msg)
            notify('error', msg)
            return
        }

        if (verifiedStatus === 'VERIFIED') {
            const msg = 'ID already verified. Profile updates are blocked.'
            setFormError(msg)
            notify('warn', msg)
            return
        }

        setSubmitting(true)
        try {
            const upload = async (file, docType) => {
                const done = uploadedRef.current[docType]
                if (done?.file === file && done.emailToken === emailToken) return done.fileKey
                const { uploadUrl, fileKey } = await requestUploadUrl({
                    file,
                    jwt: auth.token,
                    emailToken,
                    doc_type: docType,
                })
                await uploadFileToS3({ uploadUrl, file })
                uploadedRef.current[docType] = { file, fileKey, emailToken }
                return fileKey
            }

            // Step 1: Upload College ID
            setSubmittingStep('Uploading College ID (1/2)...')
            const collegeFileKey = await upload(collegeIdFile, 'college_id')

            // Step 2: Upload Aadhar ID
            setSubmittingStep('Uploading Aadhar Card (2/2)...')
            const aadharFileKey = await upload(aadharIdFile, 'aadhar_id')

            // Step 3: Final submit
            setSubmittingStep('Submitting verification documents...')
            await submitIdCard({
                emailToken,
                college_id_number: collegeIdNumber.trim(),
                college_id_file_key: collegeFileKey,
                aadhar_id_number: cleanAadhar,
                aadhar_id_file_key: aadharFileKey,
                jwt: auth.token,
            })

            setSubmitted(true)
            setVerifiedStatus('UPLOADED')
            notify('success', 'Document submitted successfully. Verification is under process.')
            if (auth?.getUser) auth.getUser()
        } catch (err) {
            const msg = err?.message || 'Submission failed. Please try again.'
            setFormError(msg)
            notify('error', msg)
            if (err?.code === 401) {
                router.push(`/userLogin?callbackUrl=${encodeURIComponent(router.asPath)}`)
            }
        } finally {
            setSubmitting(false)
            setSubmittingStep('')
        }
    }

    const isTokenMissingOrInvalid = (!emailToken && router.isReady) || formError === 'Invalid token.'

    const verified = verifiedStatus === 'VERIFIED'
    const underReview = submitted || verifiedStatus === 'UPLOADED'
    const rejected = verifiedStatus === 'REJECTED'
    const view = isTokenMissingOrInvalid
        ? {
              tone: 'failed',
              title: 'Verification link required',
              text: 'Please use the secure link sent to your registered email address to access this page.',
          }
        : verified
        ? {
              status: 'Verified',
              title: 'Identity verified',
              text: 'Your documents have been verified. You now have full access.',
          }
        : underReview
        ? {
              status: 'Under verification',
              title: 'Documents submitted',
              text: 'Our team is checking your documents. We will email you the result, and your profile shows the status.',
          }
        : rejected
        ? {
              tone: 'failed',
              status: 'Not accepted',
              title: 'Upload them again',
              text: 'We could not verify your documents. The reason is in our email.',
          }
        : {
              title: 'Document verification',
              text: 'Please provide both your College ID and Aadhar ID for identity verification.',
          }
    const showForm = !isTokenMissingOrInvalid && !verified && !underReview

    const documents = [
        {
            id: 'college',
            title: 'College ID card',
            intro: 'Upload your current college student ID card or bonafide certificate.',
            numberLabel: 'College roll / student ID number',
            placeholder: 'e.g. 2201CS01 or STU-9842',
            number: collegeIdNumber,
            setNumber: setCollegeIdNumber,
            fileLabel: 'College ID document',
            rule: 'PNG, JPG or JPEG, up to 5 MB',
            accept: 'image/png, image/jpeg, image/jpg',
            file: collegeIdFile,
            check: collegeCheck,
            error: collegeError || collegeCheck.error,
            dragging: dragActiveCollege,
            onDrag: handleDragCollege,
            onDrop: handleDropCollege,
            onChange: handleFileChangeCollege,
        },
        {
            id: 'aadhar',
            title: 'Aadhar card',
            intro: 'Upload your official 12-digit Aadhar identity card.',
            numberLabel: 'Aadhar number (12 digits)',
            placeholder: 'e.g. 1234 5678 9012',
            maxLength: 14,
            inputMode: 'numeric',
            number: aadharIdNumber,
            setNumber: setAadharIdNumber,
            fileLabel: 'Aadhar document',
            rule: 'PDF only, up to 5 MB',
            accept: 'application/pdf',
            file: aadharIdFile,
            check: aadharCheck,
            error: aadharError || aadharCheck.error,
            dragging: dragActiveAadhar,
            onDrag: handleDragAadhar,
            onDrop: handleDropAadhar,
            onChange: handleFileChangeAadhar,
        },
    ]

    return (
        <>
            <Head>
                <title>Submit Verification Documents - Anwesha 2k27</title>
                <meta name="description" content="Student ID & Aadhar Verification - Anwesha 2k27" />
            </Head>
            {/* Toasts render via the global ToastContainer in _app.js */}
            <main className={styles.page}>
                <section
                    className={`${styles.card} ${view.tone ? styles[view.tone] : ''}`}
                    aria-labelledby="verification-title"
                >
                    <div className={styles.head}>
                        <img src="/home27/hero/layer-bird.webp" alt="" className={styles.bird} />
                        {view.status && <span className={styles.status}>{view.status}</span>}
                        <h1 id="verification-title">{view.title}</h1>
                        <p>{view.text}</p>
                    </div>

                    {!showForm ? (
                        <div className={styles.body}>
                            <Link href="/profile" className={styles.button}>
                                Go to my profile
                                <FiArrowRight size={18} aria-hidden="true" />
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className={styles.body} noValidate>
                            {formError && (
                                <p className={styles.alert} role="alert">
                                    <FiAlertCircle size={18} aria-hidden="true" />
                                    {formError}
                                </p>
                            )}

                            <div className={styles.steps}>
                                {documents.map((doc, index) => (
                                    <button
                                        key={doc.id}
                                        type="button"
                                        aria-pressed={step === index}
                                        onClick={() => setStep(index)}
                                    >
                                        {doc.file && <FiCheck size={18} aria-label="Added" />}
                                        {doc.title}
                                    </button>
                                ))}
                            </div>

                            <div className={styles.documents}>
                                {documents.map((doc, index) => (
                                    <div
                                        key={doc.id}
                                        className={`${styles.document} ${step === index ? '' : styles.later}`}
                                    >
                                        <div>
                                            <h2>{doc.title}</h2>
                                            <p className={styles.intro}>{doc.intro}</p>
                                        </div>

                                        <div>
                                            <label className={styles.label} htmlFor={`${doc.id}-number`}>
                                                {doc.numberLabel} *
                                            </label>
                                            <input
                                                id={`${doc.id}-number`}
                                                type="text"
                                                className={styles.input}
                                                value={doc.number}
                                                onChange={(event) => doc.setNumber(event.target.value)}
                                                placeholder={doc.placeholder}
                                                maxLength={doc.maxLength}
                                                inputMode={doc.inputMode}
                                                autoComplete="off"
                                                disabled={submitting}
                                            />
                                        </div>

                                        <div>
                                            <label className={styles.label} htmlFor={`${doc.id}-file`}>
                                                {doc.fileLabel} *
                                            </label>
                                            <div
                                                className={`${styles.drop} ${doc.dragging ? styles.dragging : ''} ${
                                                    doc.file ? styles.ready : ''
                                                }`}
                                                onDragEnter={doc.onDrag}
                                                onDragLeave={doc.onDrag}
                                                onDragOver={doc.onDrag}
                                                onDrop={doc.onDrop}
                                            >
                                                <input
                                                    id={`${doc.id}-file`}
                                                    type="file"
                                                    accept={doc.accept}
                                                    onChange={doc.onChange}
                                                    disabled={submitting}
                                                    aria-describedby={`${doc.id}-note`}
                                                />
                                                {doc.file ? (
                                                    <FiFileText size={28} aria-hidden="true" />
                                                ) : (
                                                    <FiUploadCloud size={28} aria-hidden="true" />
                                                )}
                                                <div>
                                                    <b>{doc.file ? doc.file.name : 'Choose a file'}</b>
                                                    <small>
                                                        {doc.file
                                                            ? `${Math.max(
                                                                  1,
                                                                  Math.round(doc.file.size / 1024)
                                                              )} KB, ready to upload`
                                                            : doc.rule}
                                                    </small>
                                                </div>
                                            </div>
                                            <p
                                                id={`${doc.id}-note`}
                                                role={doc.error ? 'alert' : 'status'}
                                                className={`${styles.note} ${doc.check.checking ? styles.checking : ''}`}
                                            >
                                                {doc.check.checking ? 'Checking document…' : doc.error}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className={`${styles.foot} ${step === 0 ? styles.firstStep : ''}`}>
                                <p>
                                    Both documents are securely uploaded and verified by authorized Anwesha
                                    administrators.
                                </p>
                                {step === 0 && (
                                    <button
                                        type="button"
                                        className={`${styles.button} ${styles.next}`}
                                        onClick={() => setStep(1)}
                                    >
                                        Next: Aadhar card
                                        <FiArrowRight size={18} aria-hidden="true" />
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    className={`${styles.button} ${styles.submit}`}
                                    disabled={submitting || !documentsReady || !emailToken || !auth?.token}
                                >
                                    <ButtonLoader loading={submitting} label={submittingStep || 'Submitting'}>
                                        {documentsReady ? 'Submit documents' : 'Add both documents to submit'}
                                    </ButtonLoader>
                                </button>
                            </div>
                        </form>
                    )}
                </section>
            </main>
        </>
    )
}
