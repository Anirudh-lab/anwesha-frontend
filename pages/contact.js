import React, { useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import { toast } from 'react-toastify'
import styles from '../styles/contact.module.css'

const CONTACT_EMAIL = 'anweshatroubleshoot@gmail.com'

const Contact = () => {
    const form = useRef(null)
    const [sending, setSending] = useState(false)

    const sendEmail = async (e) => {
        e.preventDefault()
        if (sending) return
        setSending(true)

        try {
            await emailjs.sendForm(
                'service_3ngn78q',
                'template_w3widbd',
                form.current,
                'NDeri4iyFqfZH9rNw'
            )
            form.current?.reset()
            toast.success('Message sent successfully!')
        } catch (error) {
            console.error(error?.text || error)
            toast.error(
                `Your message could not be sent. Please email ${CONTACT_EMAIL} instead.`
            )
        } finally {
            setSending(false)
        }
    }

    return (
        <div className={styles.page}>
            <section className={styles.intro}>
                <h1 className={styles.title}>Contact Us</h1>
                <p className={styles.description}>
                    Not sure about something? The team at Anwesha, IIT Patna is
                    here to listen and help you out.
                </p>
                <a href={`mailto:${CONTACT_EMAIL}`} className={styles.email}>
                    <img src="/email_icon.svg" alt="" />
                    <span>{CONTACT_EMAIL}</span>
                </a>
            </section>

            <section className={styles.panel}>
                <h2 className={styles.formTitle}>
                    We&#39;d Love to Hear from You!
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
                            />
                        </label>
                    </div>

                    <label className={styles.field}>
                        <span>Your Message</span>
                        <textarea
                            name="message"
                            placeholder="Type your message here"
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
            </section>
        </div>
    )
}

export default Contact
