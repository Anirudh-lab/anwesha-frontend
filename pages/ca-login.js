import Head from 'next/head'
import styles from '../styles/ca.module.css'
import CampusAmbassadorDashboard from '../components/CampusAmbassadorForm/dashboard'

// Campus Ambassadors sign in with their Anwesha account; this page is their dashboard.
export default function caLogin() {
    return (
        <>
            <Head>
                <title>Campus Ambassador Dashboard - Anwesha 2027</title>
                <meta name="description" content="Your Anwesha 2027 Campus Ambassador dashboard" />
                <link rel="icon" href="./logo_no_bg.svg" />
            </Head>
            <div className={styles.container}>
                <CampusAmbassadorDashboard />
            </div>
        </>
    )
}
