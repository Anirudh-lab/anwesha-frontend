import { useState } from 'react'
import styles from '../../styles/socialIcon.module.css'
import { OFFLINE_TYPES, PLATFORMS, submitOfflineProof, submitSocialProof, submitSponsorLead } from '../../lib/socialIcon'

const KINDS = [
    { id: 'social', label: 'Social media post' },
    { id: 'offline', label: 'Offline publicity' },
    { id: 'sponsor', label: 'Sponsor lead' },
]

const COUNT_FIELDS = ['views', 'likes', 'comments', 'shares', 'saves']
const emptySocial = { platform: PLATFORMS[0].value, proof_url: '', views: '', likes: '', comments: '', shares: '', saves: '' }
const emptyOffline = { activity_type: OFFLINE_TYPES[0].value, proof_url: '' }
const emptySponsor = { sponsor_name: '', contact_person: '', contact_email: '', contact_phone: '' }

const isUrl = (value) => {
    try {
        const url = new URL(String(value).trim())
        return url.protocol === 'https:' || url.protocol === 'http:'
    } catch {
        return false
    }
}

// Same formula the backend uses, for an estimate only (the reviewer verifies the numbers).
const estimate = (cfg, form) => {
    if (!cfg) return null
    const s = cfg.social
    const n = (f) => Math.max(0, Number(form[f]) || 0)
    const score = Math.min(n('views'), s.view_cap) * s.view_points + n('likes') * s.like + n('comments') * s.comment + n('shares') * s.share + n('saves') * s.save
    return Math.max(Math.round(score), s.min_points)
}

function Field({ id, label, error, hint, children }) {
    return (
        <div className={`${styles.field} ${error ? styles.fieldError : ''}`}>
            <label htmlFor={id}>{label}</label>
            {children}
            {error ? <p className={styles.error}>{error}</p> : hint && <p className={styles.hint}>{hint}</p>}
        </div>
    )
}

export default function SubmitWork({ config, onSubmitted }) {
    const [kind, setKind] = useState('social')
    const [social, setSocial] = useState(emptySocial)
    const [offline, setOffline] = useState(emptyOffline)
    const [sponsor, setSponsor] = useState(emptySponsor)
    const [errors, setErrors] = useState({})
    const [result, setResult] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    const switchKind = (k) => {
        setKind(k)
        setErrors({})
        setResult(null)
    }

    const validate = () => {
        const next = {}
        if (kind === 'social') {
            if (!isUrl(social.proof_url)) next.proof_url = 'Paste the full link to your post (https://…)'
            COUNT_FIELDS.forEach((f) => {
                if (social[f] !== '' && !(Number.isInteger(Number(social[f])) && Number(social[f]) >= 0)) next[f] = 'Whole number'
            })
        } else if (kind === 'offline') {
            if (!isUrl(offline.proof_url)) next.proof_url = 'Paste a link to the photos (Google Drive, Google Photos…)'
        } else {
            if (!sponsor.sponsor_name.trim()) next.sponsor_name = 'Enter the company or brand'
            if (!sponsor.contact_person.trim()) next.contact_person = 'Who should we talk to?'
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sponsor.contact_email.trim())) next.contact_email = 'Enter a valid email'
            if (!/^\+?[0-9][0-9\s-]{6,18}$/.test(sponsor.contact_phone.trim())) next.contact_phone = 'Enter a valid phone number'
        }
        setErrors(next)
        return Object.keys(next).length === 0
    }

    const submit = async (e) => {
        e.preventDefault()
        setResult(null)
        if (!validate()) return
        setSubmitting(true)
        let res
        if (kind === 'social') {
            const payload = { platform: social.platform, proof_url: social.proof_url.trim() }
            COUNT_FIELDS.forEach((f) => {
                if (social[f] !== '') payload[f] = Number(social[f])
            })
            res = await submitSocialProof(payload)
            if (res.ok) setSocial(emptySocial)
        } else if (kind === 'offline') {
            res = await submitOfflineProof({ activity_type: offline.activity_type, proof_url: offline.proof_url.trim() })
            if (res.ok) setOffline(emptyOffline)
        } else {
            res = await submitSponsorLead({
                sponsor_name: sponsor.sponsor_name.trim(),
                contact_person: sponsor.contact_person.trim(),
                contact_email: sponsor.contact_email.trim(),
                contact_phone: sponsor.contact_phone.trim(),
            })
            if (res.ok) setSponsor(emptySponsor)
        }
        setSubmitting(false)
        setResult(res.ok ? { ok: true, text: res.data?.message || 'Submitted. We will review it soon.' } : { ok: false, text: res.message })
        if (res.ok) onSubmitted()
    }

    const est = kind === 'social' ? estimate(config, social) : null

    return (
        <section className={styles.card} id="submit">
            <h2 className={styles.cardTitle}>Submit your work</h2>
            <p className={styles.cardText}>Send the link or proof of what you did. Our team reviews it and adds your points.</p>

            <div className={styles.tabs} role="tablist" aria-label="What are you submitting?">
                {KINDS.map((k) => (
                    <button
                        key={k.id}
                        type="button"
                        role="tab"
                        aria-selected={kind === k.id}
                        className={kind === k.id ? styles.tabActive : styles.tab}
                        onClick={() => switchKind(k.id)}
                    >
                        {k.label}
                    </button>
                ))}
            </div>

            <form className={styles.form} onSubmit={submit} noValidate>
                {kind === 'social' && (
                    <>
                        <div className={styles.formRow}>
                            <Field id="si-platform" label="Platform">
                                <select id="si-platform" value={social.platform} onChange={(e) => setSocial({ ...social, platform: e.target.value })}>
                                    {PLATFORMS.map((p) => (
                                        <option key={p.value} value={p.value}>
                                            {p.label}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field id="si-post-url" label="Link to your post" error={errors.proof_url}>
                                <input
                                    id="si-post-url"
                                    type="url"
                                    inputMode="url"
                                    placeholder="https://www.instagram.com/reel/…"
                                    value={social.proof_url}
                                    onChange={(e) => setSocial({ ...social, proof_url: e.target.value })}
                                />
                            </Field>
                        </div>
                        <div>
                            <p className={styles.hint} style={{ margin: '0 0 0.6rem' }}>
                                Current numbers on the post (optional; the reviewer checks them before awarding points)
                            </p>
                            <div className={styles.counts}>
                                {COUNT_FIELDS.map((f) => (
                                    <Field key={f} id={`si-${f}`} label={f.charAt(0).toUpperCase() + f.slice(1)} error={errors[f]}>
                                        <input
                                            id={`si-${f}`}
                                            type="number"
                                            min={0}
                                            step={1}
                                            inputMode="numeric"
                                            placeholder="0"
                                            value={social[f]}
                                            onChange={(e) => setSocial({ ...social, [f]: e.target.value })}
                                        />
                                    </Field>
                                ))}
                            </div>
                            {est !== null && (
                                <p className={styles.hint}>
                                    Estimate with these numbers: <strong style={{ color: '#fff' }}>{est} points</strong>
                                </p>
                            )}
                        </div>
                    </>
                )}

                {kind === 'offline' && (
                    <div className={styles.formRow}>
                        <Field id="si-activity" label="What did you do?">
                            <select id="si-activity" value={offline.activity_type} onChange={(e) => setOffline({ ...offline, activity_type: e.target.value })}>
                                {OFFLINE_TYPES.map((t) => (
                                    <option key={t.value} value={t.value}>
                                        {t.label}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field
                            id="si-offline-url"
                            label="Link to photos"
                            error={errors.proof_url}
                            hint="Upload to Google Drive or Google Photos and share a link anyone can view."
                        >
                            <input
                                id="si-offline-url"
                                type="url"
                                inputMode="url"
                                placeholder="https://drive.google.com/…"
                                value={offline.proof_url}
                                onChange={(e) => setOffline({ ...offline, proof_url: e.target.value })}
                            />
                        </Field>
                    </div>
                )}

                {kind === 'sponsor' && (
                    <>
                        <div className={styles.formRow}>
                            <Field id="si-sponsor_name" label="Company / brand" error={errors.sponsor_name}>
                                <input
                                    id="si-sponsor_name"
                                    autoComplete="organization"
                                    value={sponsor.sponsor_name}
                                    onChange={(e) => setSponsor({ ...sponsor, sponsor_name: e.target.value })}
                                />
                            </Field>
                            <Field id="si-contact_person" label="Contact person" error={errors.contact_person}>
                                <input
                                    id="si-contact_person"
                                    value={sponsor.contact_person}
                                    onChange={(e) => setSponsor({ ...sponsor, contact_person: e.target.value })}
                                />
                            </Field>
                        </div>
                        <div className={styles.formRow}>
                            <Field id="si-contact_email" label="Contact email" error={errors.contact_email}>
                                <input
                                    id="si-contact_email"
                                    type="email"
                                    value={sponsor.contact_email}
                                    onChange={(e) => setSponsor({ ...sponsor, contact_email: e.target.value })}
                                />
                            </Field>
                            <Field id="si-contact_phone" label="Contact phone" error={errors.contact_phone}>
                                <input
                                    id="si-contact_phone"
                                    type="tel"
                                    inputMode="tel"
                                    value={sponsor.contact_phone}
                                    onChange={(e) => setSponsor({ ...sponsor, contact_phone: e.target.value })}
                                />
                            </Field>
                        </div>
                    </>
                )}

                {result && (
                    <p className={result.ok ? styles.alertOk : styles.alert} role={result.ok ? 'status' : 'alert'}>
                        {result.text}
                    </p>
                )}
                <div>
                    <button type="submit" className={`${styles.btnLight} ${styles.btnMd}`} disabled={submitting}>
                        {submitting ? 'Submitting…' : 'Submit'}
                    </button>
                </div>
            </form>
        </section>
    )
}
