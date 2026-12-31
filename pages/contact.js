import React, { useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import { toast } from 'react-toastify'
import page from '../styles/terms.module.css'
import styles from '../styles/contact.module.css'

const CONTACT_EMAIL = 'anweshatroubleshoot@gmail.com'

/** The team works from the spreadsheet, so the message goes there as well as to the inbox. */
const saveMessage = async (form) => {
    const data = new FormData(form)
    const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: data.get('user_name'),
            email: data.get('user_email'),
            phone: data.get('user_number'),
            message: data.get('message'),
        }),
    })
    if (!response.ok) throw new Error(`Saving failed with ${response.status}`)
}

const Contact = () => {
    const form = useRef(null)
    const [sending, setSending] = useState(false)

    const sendEmail = async (e) => {
        e.preventDefault()
        if (sending) return
        setSending(true)

        try {
            // Either way the team has it. Only when both fail does the sender have to try something else
            await Promise.any([
                saveMessage(form.current),
                emailjs.sendForm(
                    'service_3ngn78q',
                    'template_w3widbd',
                    form.current,
                    'NDeri4iyFqfZH9rNw'
                ),
            ])
            form.current?.reset()
            toast.success('Message sent successfully!')
        } catch (error) {
            console.error(error?.errors || error)
            toast.error(
                `Your message could not be sent. Please email ${CONTACT_EMAIL} instead.`
            )
        } finally {
            setSending(false)
        }
    }

    return (
        <div className={page.parentcontainer}>
            <h1 className={page.head}>
                <strong>Contact Us</strong>
                <hr className={page.hr} />
            </h1>

            <div className={page.sec}>
                <p className={page.para}>
                    Not sure about something? The team at Anwesha, IIT Patna is
                    here to listen and help you out.
                </p>
            </div>

            <div className={page.sec}>
                <h2 className={page.subheading}>Email us</h2>
                <p className={`${page.para} ${styles.email}`}>
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </p>
            </div>

            <div className={page.sec}>
                <h2 className={page.subheading}>
                    We&#39;d love to hear from you
                </h2>

                <form ref={form} onSubmit={sendEmail} className={styles.form}>
                    <label className={styles.field}>
                        <span>Name</span>
                        <input
                            type="text"
                            name="user_name"
                            placeholder="Enter your name"
                            autoComplete="name"
                            required
                        />
                    </label>

                    <div className={styles.row}>
                        <label className={styles.field}>
                            <span>Email ID</span>
                            <input
                                type="email"
                                name="user_email"
                                placeholder="Enter your email address"
                                autoComplete="email"
                                required
                            />
                        </label>
                        <label className={styles.field}>
                            <span>Phone Number</span>
                            <input
                                type="tel"
                                name="user_number"
                                placeholder="Enter your phone number"
                                autoComplete="tel"
                                maxLength={30}
                            />
                        </label>
                    </div>

                    <label className={styles.field}>
                        <span>Your Message</span>
                        <textarea
                            name="message"
                            placeholder="Type your message here"
                            maxLength={5000}
                            required
                        />
                    </label>

                    <button
                        type="submit"
                        className={styles.submit}
                        disabled={sending}
                    >
                        {sending ? 'Sending…' : 'Submit'}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default Contact
