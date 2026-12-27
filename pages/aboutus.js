import Head from 'next/head'
import PalingenesisHeader from '../components/AboutUs/PalingenesisHeader'
import CoordinatorsSection from '../components/AboutUs/CoordinatorsSection'
import InitiativesSection from '../components/AboutUs/InitiativesSection'
import PalingenesisFooter from '../components/AboutUs/PalingenesisFooter'
import SponsorsStrip from '../components/Events/SponsorsStrip'
import styles from '../styles/aboutUs.module.css'

const PAGE_TITLE = 'About Us | Anwesha 2027, IIT Patna'
const PAGE_DESCRIPTION =
    "Learn about Anwesha, IIT Patna's annual techno-cultural-management extravaganza since 2010 — coordinators' message and core festival initiatives."
const PAGE_URL = 'https://anwesha.iitp.ac.in/aboutus'

const Aboutus = () => {
    return (
        <div className={styles.page}>
            <Head>
                <title>{PAGE_TITLE}</title>
                <meta name="description" content={PAGE_DESCRIPTION} />
                <link rel="canonical" href={PAGE_URL} key="canonical" />
                <meta property="og:type" content="website" key="og:type" />
                <meta property="og:url" content={PAGE_URL} key="og:url" />
                <meta property="og:title" content={PAGE_TITLE} key="og:title" />
                <meta
                    property="og:description"
                    content={PAGE_DESCRIPTION}
                    key="og:description"
                />
                <meta name="twitter:card" content="summary_large_image" key="twitter:card" />
                <meta name="twitter:title" content={PAGE_TITLE} key="twitter:title" />
                <meta
                    name="twitter:description"
                    content={PAGE_DESCRIPTION}
                    key="twitter:description"
                />
                <link rel="icon" href="/logo_no_bg.svg" />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Italiana&family=Italianno&family=Quando&family=Quicksand:wght@400;500&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <PalingenesisHeader />

            <div className={styles.contentArea}>
                <div className={styles.contentInner}>
                    <CoordinatorsSection />
                    <InitiativesSection />
                </div>
            </div>

            <SponsorsStrip />
            <PalingenesisFooter />
        </div>
    )
}

export default Aboutus
