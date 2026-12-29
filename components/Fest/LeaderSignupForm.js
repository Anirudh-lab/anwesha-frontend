import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../authContext'
import { api, documentTypeOf, uploadToSignedUrl } from '../../lib/api'
import { festErrorMessage, isBedGender, normalizeGender } from '../../lib/fest'
import { EMPTY_PERSON, cleanAadhar, personPayload, validatePerson } from '../../lib/person'
import FileDropzone from './FileDropzone'
import PersonFields from './PersonFields'
import { Alert, Button } from './ui'

export default function LeaderSignupForm({ form, onRegistered, onLeaderExists }) {
    const auth = useContext(AuthContext)
    const [values, setValues] = useState({ ...EMPTY_PERSON, college_name: form.target_college || '' })
    const [errors, setErrors] = useState({})
    const [formError, setFormError] = useState('')
    const [step, setStep] = useState('')
    const [aadharFile, setAadharFile] = useState(null)
    const [collegeIdFile, setCollegeIdFile] = useState(null)
    const submitting = Boolean(step)

    useEffect(() => {
        const user = auth?.state?.user
        if (!user) return
        setValues((cur) => ({
            ...cur,
            full_name: cur.full_name || user.full_name || '',
            email_id: cur.email_id || user.email_id || '',
            phone_number: cur.phone_number || user.phone_number || '',
            gender: cur.gender || normalizeGender(user.gender) || '',
            dob: cur.dob || (user.dob && user.dob !== '2000-01-01' ? String(user.dob).slice(0, 10) : ''),
            college_name: cur.college_name || user.college_name || user.collage_name || form.target_college || '',
            college_id_number: cur.college_id_number || user.college_id_number || '',
            aadhar_number: cur.aadhar_number || user.aadhar_id_number || '',
        }))
    }, [auth?.state?.user, form.target_college])

    const handleChange = (field, value) => {
        setValues((current) => ({ ...current, [field]: value }))
        if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
    }

    const chooseFile = (field, setFile) => (file) => {
        setFile(file)
        if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
    }

    const uploadDoc = async (file, docType, label) => {
        const contentType = documentTypeOf(file)
        const res = await api.get(`/fest/forms/${encodeURIComponent(form.form_id)}/member-upload-url`, {
            auth: false,
            query: { doc_type: docType, contentType },
        })
        if (!res.ok || !res.data?.upload_url) throw new Error(festErrorMessage(res, `Could not upload your ${label}. Please try again.`))
        if (!(await uploadToSignedUrl(res.data.upload_url, file, contentType))) {
            throw new Error(`Could not upload your ${label}. Please try again.`)
        }
        return res.data.file_key
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        if (submitting) return
        setFormError('')
        const nextErrors = validatePerson(values)
        if (!nextErrors.gender && !isBedGender(values.gender)) nextErrors.gender = 'Choose Male or Female, because your stay needs it.'
        if (!cleanAadhar(values.aadhar_number)) nextErrors.aadhar_number = 'Enter your 12-digit Aadhaar number.'
        if (!aadharFile) nextErrors.aadhar_file = 'Upload your Aadhaar card.'
        if (!collegeIdFile) nextErrors.college_id_file = 'Upload your college ID.'
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length > 0) {
            setFormError('Please fix the highlighted fields.')
            return
        }

        let result
        try {
            setStep('Uploading Aadhaar card…')
            const aadharKey = await uploadDoc(aadharFile, 'aadhar', 'Aadhaar card')
            setStep('Uploading college ID…')
            const collegeIdKey = await uploadDoc(collegeIdFile, 'college_id', 'college ID')
            setStep('Creating your account…')
            result = await api.post(
                `/fest/forms/${encodeURIComponent(form.form_id)}/leader`,
                { ...personPayload(values), aadhar_file_key: aadharKey, college_id_file_key: collegeIdKey },
                { auth: false }
            )
        } catch (err) {
            setFormError(err.message)
            return
        } finally {
            setStep('')
        }

        if (result.ok) {
            onRegistered(result.data)
            return
        }
        if (result.code === 'LEADER_EXISTS') {
            onLeaderExists(result.message)
            return
        }
        if (result.code === 'LEADER_EMAIL_MISMATCH') {
            setErrors((current) => ({ ...current, email_id: 'Use the email address the organisers assigned to this link.' }))
        }
        setFormError(festErrorMessage(result))
    }

    const emailHint = form.leader_email_hint
        ? `This link is reserved for ${form.leader_email_hint}. Use that email.`
        : 'Your login details will be sent here.'

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {formError && <Alert tone="danger">{formError}</Alert>}
            <PersonFields
                idPrefix="leader"
                values={values}
                errors={errors}
                onChange={handleChange}
                disabled={submitting || !form.is_accepting}
                emailHint={emailHint}
                collegeHint={form.target_college ? 'Pre-filled from this registration link.' : undefined}
                aadharHint="12 digits."
                aadharRequired
            />
            <div className="grid gap-4 sm:grid-cols-2">
                <FileDropzone
                    label="Aadhaar card"
                    hint="PDF only · Max 5 MB"
                    required
                    accept="application/pdf,.pdf"
                    allowedMimeTypes={['application/pdf']}
                    allowedExtensions={['pdf']}
                    file={aadharFile}
                    onFileSelect={chooseFile('aadhar_file', setAadharFile)}
                    error={errors.aadhar_file}
                    disabled={submitting || !form.is_accepting}
                />
                <FileDropzone
                    label="College ID"
                    hint="PDF, PNG or JPG · Max 5 MB"
                    required
                    accept="application/pdf,image/png,image/jpeg,.pdf,.png,.jpg,.jpeg"
                    allowedMimeTypes={['application/pdf', 'image/png', 'image/jpeg']}
                    allowedExtensions={['pdf', 'png', 'jpg', 'jpeg']}
                    file={collegeIdFile}
                    onFileSelect={chooseFile('college_id_file', setCollegeIdFile)}
                    error={errors.college_id_file}
                    disabled={submitting || !form.is_accepting}
                    kind="image"
                />
            </div>
            <Button type="submit" size="lg" className="w-full" loading={submitting} loadingLabel={step} disabled={!form.is_accepting}>
                Register as leader
            </Button>
            <p className="text-center text-xs text-[#9c8aa8]">
                You become the first member of your contingent, with the 3-day pass and accommodation. We email your login details. After signup, share this form link to add your team members.
            </p>
        </form>
    )
}
