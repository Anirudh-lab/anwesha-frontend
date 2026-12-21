import styles from '../styles/CampusAmbas_24.module.css'
import Link from 'next/link'
import Head from 'next/head'
import Image from 'next/image'
import React from 'react'
import { CA_JUDGING } from '../lib/campusAmbassador'
// import { useState, useEffect } from 'react';

export default function CampusAmbassador24() {
    // const [screenWidth, setScreenWidth] = useState(0);

    // useEffect(() => {
    //     // Check if window is defined (i.e., we are on the client-side)
    //     if (typeof window !== 'undefined') {
    //         setScreenWidth(window.innerWidth);

    //         // Update the screenWidth state whenever the window is resized
    //         const handleResize = () => {
    //             setScreenWidth(window.innerWidth);
    //         };

    //         // Attach the event listener
    //         window.addEventListener('resize', handleResize);

    //         // Clean up the event listener when the component unmounts
    //         return () => {
    //             window.removeEventListener('resize', handleResize);
    //         };
    //     }
    // }, []);

    return (
        <div style={{ background: '#1C1D47' }}>
            <Head>
                <title>Anwesha 2027 - Campus Ambassador</title>
                <meta
                    name="description"
                    content="Campus Ambassador - Anwesha 2027"
                />
                <link rel="icon" href="./logo_no_bg.svg" />
            </Head>
            <div className={styles.topmargin} />
            <div id="hero">
                <img
                    src="/ca_page/CAHeroImage.jpg"
                    className={styles.pc}
                    loading="lazy"
                    // width={screenWidth}
                    // height={0.760214 * screenWidth}
                    alt="herosection"
                />
                <img
                    src="/ca_page/CAHeroImage_mobile.jpg"
                    className={styles.mobile}
                    loading="lazy"
                    // width={screenWidth}
                    // height={0.760214 * screenWidth}
                    alt="herosection"
                />
            </div>
            <div className={styles.registerposition}>
                <Link href="/ca-register" style={{ textDecoration: 'none' }}>
                    <div className={styles.register}>
                        <p>REGISTER</p>
                    </div>
                </Link>

                <Link
                    style={{ textDecoration: 'none', marginLeft: '' }}
                    href="/leaderboard"
                >
                    <div className={styles.leaderboard}>LEADERBOARD</div>
                </Link>
            </div>

            <div className={styles.turtlediv}>
                <img
                    src="/ca_page/tortiose.svg"
                    className={styles.turtle}
                    alt="turtle"
                ></img>

                <div className={styles.perks}>
                    <div className={styles.perktitle}>PERKS</div>
                    <ul className={styles.perkcontent}>
                        <li>• Selfie with Celebrities</li>
                        <li>• Campus Ambassador Certificate</li>
                        <li>• CA Merchandise</li>
                        <li>• Free Anwesha Tickets and Goodies</li>
                        <li>• Building Skills With Talented People</li>
                        <li>
                            • Feature of Top 3 CAs on Anwesha Social
                            &nbsp;&nbsp;Media
                        </li>
                    </ul>
                </div>
            </div>

            <div className={styles.mandiv}>
                <div className={styles.perks} style={{ marginTop: '11vw' }}>
                    <div className={styles.perktitle}>RESPONSIBILITES</div>
                    <ul className={styles.perkcontent}>
                        <li>• Increase footfall from the college</li>
                        <li>
                            • Increase the registration from the
                            &nbsp;&nbsp;college
                        </li>
                        <li>• Social Media and Publicity</li>
                        <li>
                            • Hospitality: Facilitate campus visits and
                            &nbsp;&nbsp;auditions for Anwesha Team
                        </li>
                    </ul>
                </div>

                <img
                    src="/ca_page/man.png"
                    className={styles.man}
                    alt="MAN"
                ></img>
            </div>

            <div className={styles.judgebox}>
                <div className={styles.judge} styles={{ margin: 'auto' }}>
                    JUDGING CRITERIA
                </div>

                <div>
                    <div className={styles.judgecontent}>
                        <p className={styles.condition}>CONDITION</p>
                        <p
                            className={styles.condition}
                            style={{
                                width: '12vw',
                                padding: 'auto',
                                marginLeft: '1.4vw',
                            }}
                        >
                            POINTS
                        </p>
                    </div>

                    {CA_JUDGING.map((row, i) => {
                        const shade = i % 2 ? { background: '#51295E' } : undefined
                        return (
                            <div key={row.condition} className={styles.judgecontent}>
                                <p className={styles.leftbox} style={shade}>
                                    {row.condition}
                                </p>
                                <p className={styles.rightbox} style={shade}>
                                    {row.points}
                                </p>
                            </div>
                        )
                    })}
                </div>
            </div>

            <img
                src="/ca_page/leaf.svg"
                className={styles.leftleaf}
                alt="leaf"
            ></img>
            <img
                src="/ca_page/leaf.svg"
                className={styles.rightleaf}
                alt="leaf"
            ></img>

            <div className={styles.treasurebox}>
                <div className={styles.perks} style={{ marginRight: '0px' }}>
                    <div className={styles.perktitle}>REWARDS</div>
                    <ul className={styles.perkcontent}>
                        <li>
                            <h3>
                                <b>BEST CA</b>
                            </h3>
                        </li>
                        <li>Best CA Sash + Hoodie + Surprise Gifts</li>
                        <li>
                            <h3>
                                <b>TOP 5 CA</b>
                            </h3>
                        </li>
                        <li>
                            Appreciation on Social Media Handles + Surprise
                            Gifts
                        </li>
                        <li>
                            <h3>
                                <b>TOP 10 CA</b>
                            </h3>
                        </li>
                        <li>Suitable Prizes</li>
                    </ul>
                </div>
                <img
                    src="/ca_page/treasure.png"
                    className={styles.treasure}
                    alt="treasure"
                ></img>
            </div>
        </div>
    )
}
