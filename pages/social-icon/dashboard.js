import Head from 'next/head'
import styles from '../../styles/si.module.css'
import SocialIconDashboard from '../../components/SocialIconForm/dashboard'

// Social Icons sign in with their Anwesha account; this page is their dashboard.
export default function siLogin() {
    return (
        <>
            <Head>
                <title>Social Icon Dashboard - Anwesha 2027</title>
                <meta name="description" content="Your Anwesha 2027 Social Icon dashboard" />
                <link rel="icon" href="./logo_no_bg.svg" />
            </Head>
            <div className={styles.container}>
                <SocialIconDashboard />
            </div>
        </>
    )
}
