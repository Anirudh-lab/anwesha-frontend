import Head from 'next/head'

// The map is a self-contained document (public/campus-map-embed.html). It is framed so its
// global styles and scripts stay isolated from the rest of the site.
// Keep its name different from this page: on Vercel, public/map.html collides
// with the prerendered /map page and returns 404.
export default function CampusMap() {
    return (
        <>
            <Head>
                <title>Campus Map | Anwesha 2027</title>
                <meta
                    name="description"
                    content="Interactive 2D and 3D map of the IIT Patna campus. Find venues, hostels, food and gates, and get directions during Anwesha 2027."
                />
                <link rel="preconnect" href="https://cdn.jsdelivr.net" />
            </Head>
            <iframe
                className="map-frame"
                src="/campus-map-embed.html"
                title="IIT Patna campus map"
                allow="geolocation; fullscreen"
            />
            <style jsx>{`
                /* 70px is the height of the fixed navbar */
                .map-frame {
                    position: fixed;
                    top: 70px;
                    left: 0;
                    width: 100%;
                    height: calc(100vh - 70px);
                    height: calc(100dvh - 70px);
                    border: 0;
                }
            `}</style>
        </>
    )
}
