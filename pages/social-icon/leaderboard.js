import { useEffect, useState } from 'react'
import styles from '../../styles/socialIcon.module.css'
import Shell from '../../components/SocialIcon/Shell'
import { useSocialIconAccount } from '../../components/SocialIcon/useSocialIcon'
import { fetchSiLeaderboard } from '../../lib/socialIcon'

const TYPES = [
    { id: 'global', label: 'Social Icons', column: 'Name' },
    { id: 'college', label: 'Colleges', column: 'College' },
    { id: 'state', label: 'States', column: 'State' },
]

export default function SocialIconLeaderboard() {
    const { account } = useSocialIconAccount()
    const myId = account.status === 'APPROVED' ? account.profile.user_id : null
    const [type, setType] = useState('global')
    const [search, setSearch] = useState('')
    const [state, setState] = useState({ type: null, rows: [], error: '' })

    useEffect(() => {
        let active = true
        fetchSiLeaderboard(type).then((res) => {
            if (!active) return
            setState(res.ok ? { type, rows: res.data?.leaderboard || [], error: '' } : { type, rows: [], error: res.message || 'Could not load the leaderboard' })
        })
        return () => {
            active = false
        }
    }, [type])

    const current = TYPES.find((t) => t.id === type)
    const q = search.trim().toLowerCase()
    const label = (r) => (type === 'global' ? r.name : type === 'college' ? r.college_name : r.state) || '—'
    const rows = state.rows.filter((r) => !q || label(r).toLowerCase().includes(q) || (r.college_name || '').toLowerCase().includes(q))

    return (
        <Shell title="Leaderboard" active="/social-icon/leaderboard" description="Anwesha Social Icon leaderboard">
            <div className={styles.wide}>
                <section className={styles.card}>
                    <div className={styles.formRow} style={{ alignItems: 'end' }}>
                        <div className={styles.tabs} role="tablist" aria-label="Leaderboard type" style={{ margin: 0 }}>
                            {TYPES.map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={type === t.id}
                                    className={type === t.id ? styles.tabActive : styles.tab}
                                    onClick={() => setType(t.id)}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                        <div className={styles.field}>
                            <label htmlFor="si-search">Search</label>
                            <input id="si-search" type="search" placeholder="Name or college" value={search} onChange={(e) => setSearch(e.target.value)} />
                        </div>
                    </div>

                    {state.type !== type ? (
                        <p className={styles.loading}>Loading leaderboard…</p>
                    ) : state.error ? (
                        <p className={styles.alert} style={{ marginTop: '1.4rem' }}>
                            {state.error}
                        </p>
                    ) : rows.length === 0 ? (
                        <p className={styles.loading}>{state.rows.length ? 'No matches.' : 'No Social Icons on the board yet.'}</p>
                    ) : (
                        <div className={styles.tableWrap}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Rank</th>
                                        <th>{current.column}</th>
                                        {type === 'global' ? <th>College</th> : <th>Social Icons</th>}
                                        <th>Points</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((r) => (
                                        <tr key={`${type}-${r.rank}`} className={myId && r.user_id === myId ? styles.me : undefined}>
                                            <td>#{r.rank}</td>
                                            <td>
                                                {label(r)}
                                                {myId && r.user_id === myId && ' (you)'}
                                            </td>
                                            <td>{type === 'global' ? [r.college_name, r.state].filter(Boolean).join(', ') : r.ambassadors_count}</td>
                                            <td>
                                                <strong>{Number(r.points || 0).toLocaleString('en-IN')}</strong>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </Shell>
    )
}
