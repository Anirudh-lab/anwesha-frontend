import { useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import styles from '../../styles/siLeaderboard.module.css'
import Table from 'react-bootstrap/Table'
import Form from 'react-bootstrap/Form'
import InputGroup from 'react-bootstrap/InputGroup'
import LeaderboardItem from '../../components/Leaderboard/LeaderboardItem'
import Items from '../../components/Leaderboard/Items'
import React, { useState } from 'react'
import 'bootstrap/dist/css/bootstrap.min.css'
import Loader from '../../components/Loader'
import { fetchSiLeaderboard } from '../../lib/socialIcon'

function Leaderboard() {
    const [searchInput, setSearchInput] = useState('')
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    useEffect(() => {
        let active = true
        fetchSiLeaderboard('global')
            .then((res) => {
                if (!active) return
                if (res.ok) setData(res.data?.leaderboard || [])
                else setError(res.message || 'Could not load the leaderboard')
            })
            .finally(() => active && setLoading(false))
        return () => {
            active = false
        }
    }, [])

    return (
        <div className={styles.anwesha_bg_img}>
            <div className="container">
                <div style={{ display: 'flex', paddingTop: 50 }}>
                    <img
                        src="/social_icon_page/leaf.svg"
                        className={styles.rightleaf}
                        alt="leaf"
                    ></img>
                    <div
                        className={styles.heading}
                        style={{ textAlign: 'center' }}
                    >
                        LEADERBOARD
                    </div>
                    <img
                        src="/social_icon_page/leaf.svg"
                        className={styles.leftleaf}
                        alt="leaf"
                    ></img>
                </div>
                <div className="container">
                    <Head>
                        <title>Social Icon Leaderboard - Anwesha 2027</title>
                        <meta name="description" content="Anwesha 2027 Social Icon leaderboard" />
                        <link rel="icon" href="./AnwehsaIcon.png" />
                    </Head>
                </div>
                <div className="container">
                    <div>
                        <InputGroup className="my-3">
                            <Form.Control
                                type="search"
                                onChange={(event) =>
                                    setSearchInput(event.target.value)
                                }
                                value={searchInput}
                                placeholder="Search by name or college"
                            />
                        </InputGroup>
                    </div>

                    {loading ? (
                        <Loader label="Loading leaderboard…" />
                    ) : error ? (
                        <p style={{ color: '#fff', textAlign: 'center', margin: '40px 0' }}>{error}</p>
                    ) : data.length === 0 ? (
                        <p style={{ color: '#fff', textAlign: 'center', margin: '40px 0' }}>
                            No Social Icons on the board yet. <Link href="/social-icon/register">Become the first!</Link>
                        </p>
                    ) : (
                        <Table striped responsive style={{ marginBottom: '100px' }}>
                            <thead>
                                <tr className={styles.heading_color}>
                                    <th>Position</th>
                                    <th>Name</th>
                                    <th>College</th>
                                    <th>Points</th>
                                </tr>
                            </thead>

                            <tbody>
                                {data
                                    .filter((row) => {
                                        const q = searchInput.trim().toLowerCase()
                                        return (
                                            !q ||
                                            (row.name || '').toLowerCase().includes(q) ||
                                            (row.college_name || '').toLowerCase().includes(q)
                                        )
                                    })
                                    .map((row) => (
                                        <LeaderboardItem
                                            key={row.user_id || row.rank}
                                            position={row.rank}
                                            name={row.name}
                                            college={row.college_name}
                                            points={row.points}
                                        />
                                    ))}
                            </tbody>
                        </Table>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Leaderboard
