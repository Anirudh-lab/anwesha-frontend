import Head from 'next/head'
import GalleryWalk from '../components/GalleryWalk'

export default function GalleryPage() {
    return (
        <>
            <Head>
                <title>Glimpse Anwesha&apos;26 | Gallery</title>
                <meta
                    name="description"
                    content="Walk through Anwesha'26, the annual cultural festival of IIT Patna: pronites, comedy, culture and campus thrills in photos."
                />
            </Head>
            <GalleryWalk />
        </>
    )
}
