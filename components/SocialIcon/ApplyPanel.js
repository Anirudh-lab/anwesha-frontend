import { useState } from 'react'
import { applyForSi } from '../../lib/socialIcon'
import { Alert, Button, Field, Input, Panel, SectionHeading } from '../Fest/ui'

export default function ApplyPanel({ defaultCollege = '', reapply = false, onApplied }) {
    const [college, setCollege] = useState(defaultCollege)
    const [state, setState] = useState('')
    const [errors, setErrors] = useState({})
    const [formError, setFormError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    const submit = async (event) => {
        event.preventDefault()
        const next = {}
        if (!college.trim()) next.college = 'Enter your college name'
        if (!state.trim()) next.state = 'Enter your state'
        setErrors(next)
        if (Object.keys(next).length) return

        setSubmitting(true)
        setFormError('')
        const result = await applyForSi({ college_name: college.trim(), state: state.trim() })
        setSubmitting(false)
        if (result.ok) onApplied?.()
        else setFormError(result.message)
    }

    return (
        <Panel>
            <SectionHeading
                title={reapply ? 'Apply again' : 'Apply to be an Anwesha Social Icon'}
                description="Tell us where you study. Our team reviews every application, usually within a few days."
            />
            <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
                <Field id="si-college" label="College" required error={errors.college}>
                    <Input
                        id="si-college"
                        value={college}
                        maxLength={200}
                        autoComplete="organization"
                        placeholder="e.g. National Institute of Technology Patna"
                        onChange={(e) => setCollege(e.target.value)}
                        error={errors.college}
                    />
                </Field>
                <Field id="si-state" label="State" required error={errors.state}>
                    <Input
                        id="si-state"
                        value={state}
                        maxLength={100}
                        autoComplete="address-level1"
                        placeholder="e.g. Bihar"
                        onChange={(e) => setState(e.target.value)}
                        error={errors.state}
                    />
                </Field>
                {formError && (
                    <Alert tone="danger" className="sm:col-span-2">
                        {formError}
                    </Alert>
                )}
                <div className="sm:col-span-2">
                    <Button type="submit" size="lg" loading={submitting} loadingLabel="Submitting…">
                        Submit application
                    </Button>
                </div>
            </form>
        </Panel>
    )
}
