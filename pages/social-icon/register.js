import Head from 'next/head'
import styles from '../../styles/si.module.css'
import dynamic from 'next/dynamic'
const Navbar = dynamic(() => import('../../components/Navbar/Navbar'), {
    ssr: false,
})
import SocialIconForm from '../../components/SocialIconForm'
import GreetingLottie from '../../components/displaylottie'

export default function siRegister() {
    return (
        <>
            <Head>
                <title>Social Icon - Anwesha 2027</title>
                <meta name="description" content="Apply to be an Anwesha 2027 Social Icon" />
                <link rel="icon" href="./logo_no_bg.svg" />
            </Head>
            {/* <Navbar /> */}
            <div style={{ height: 40 }}></div>
            <div className={styles.container}>
                <SocialIconForm />
            </div>
        </>
    )
}
