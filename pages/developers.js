import Head from 'next/head'
import { useEffect, useState } from 'react'
import DevelopersStage from '../components/Developers/DevelopersStage'
import { fetchTeamSectionsFromSheet } from '../lib/teamSheet'

const webTeamOf = (sections) =>
    sections.find((section) => section.key === 'web')?.members || []

export async function getStaticProps() {
    try {
        const sections = await fetchTeamSectionsFromSheet({
            timeoutMs: 8000,
            retries: 0,
            allowApiFallback: false,
        })
        return {
            props: { initialMembers: webTeamOf(sections) },
            revalidate: 60,
        }
    } catch (error) {
        console.warn('Skipping developers prefill:', error?.message || error)
        return { props: { initialMembers: [] }, revalidate: 60 }
    }
}

export default function DevelopersPage({ initialMembers }) {
    const [members, setMembers] = useState(initialMembers)
    const [failed, setFailed] = useState(false)

    // Only when the sheet was unreachable while the page was being built
    useEffect(() => {
        if (initialMembers.length > 0) return undefined
        let active = true
        fetchTeamSectionsFromSheet({ retries: 2 })
            .then((sections) => {
                if (!active) return
                setMembers(webTeamOf(sections))
                setFailed(webTeamOf(sections).length === 0)
            })
            .catch(() => active && setFailed(true))
        return () => {
            active = false
        }
    }, [initialMembers])

    return (
        <>
            <Head>
                <title>Developers - Anwesha 2027</title>
                <meta
                    name="description"
                    content="Meet the Web & App Development team of Anwesha 2027, IIT Patna."
                />
            </Head>
            <DevelopersStage members={members} failed={failed} />
        </>
    )
}
