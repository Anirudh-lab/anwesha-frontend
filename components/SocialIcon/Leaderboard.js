import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { fetchSiLeaderboard } from '../../lib/socialIcon'
import { cx } from '../Fest/ui'
import { GradientText, Glass, Pill, SI_GRADIENT, SectionTitle } from './theme'

const TYPES = [
    { id: 'global', label: 'Icons' },
    { id: 'college', label: 'Colleges' },
    { id: 'state', label: 'States' },
]

const initials = (name = '') =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join('') || '?'

const labelOf = (row, type) => (type === 'global' ? row.name : type === 'college' ? row.college_name : row.state)
const subOf = (row, type) =>
    type === 'global'
        ? [row.college_name, row.state].filter(Boolean).join(', ')
        : `${row.ambassadors_count} Social Icon${row.ambassadors_count === 1 ? '' : 's'}`

const PODIUM = [
    { place: 2, height: 'h-24', ring: 'from-[#8e9aa6] to-[#e4ebf2]' },
    { place: 1, height: 'h-32', ring: 'from-[#c08a24] to-[#ffd970]' },
    { place: 3, height: 'h-20', ring: 'from-[#a8652e] to-[#d79a5c]' },
]

export default function Leaderboard({ highlightUserId, limit = 10, compact = false }) {
    const [type, setType] = useState('global')
    const [state, setState] = useState({ type: null, rows: [], error: '' })
    const [showAll, setShowAll] = useState(false)
    const [tick, setTick] = useState(0)

    useEffect(() => {
        let active = true
        fetchSiLeaderboard(type).then((res) => {
            if (!active) return
            setState(res.ok ? { type, rows: res.data.leaderboard || [], error: '' } : { type, rows: [], error: res.message })
        })
        return () => {
            active = false
        }
    }, [type, tick])

    const loading = state.type !== type
    const rows = state.rows
    const top3 = rows.slice(0, 3)
    const rest = showAll ? rows.slice(3) : rows.slice(3, limit)

    return (
        <section className={cx(!compact && 'mx-auto max-w-6xl px-4 py-16 sm:px-6')}>
            {!compact && (
                <SectionTitle
                    id="leaderboard"
                    kicker="Leaderboard"
                    title={
                        <>
                            Who&apos;s <GradientText>trending</GradientText>
                        </>
                    }
                    description="Live standings of approved Social Icons."
                />
            )}
            <Glass className="p-4 sm:p-8">
                <div className="mb-8 flex justify-center">
                    <div className="inline-flex rounded-full border border-white/10 bg-black/30 p-1" role="tablist" aria-label="Leaderboard type">
                        {TYPES.map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                role="tab"
                                aria-selected={type === t.id}
                                onClick={() => {
                                    setType(t.id)
                                    setShowAll(false)
                                }}
                                className={cx(
                                    'rounded-full px-5 py-2 text-sm font-semibold transition',
                                    type === t.id ? cx(SI_GRADIENT, 'text-white') : 'text-[#cdbfd8] hover:text-white'
                                )}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-3" aria-busy="true">
                        {[0, 1, 2, 3].map((i) => (
                            <div key={i} className="h-14 animate-pulse rounded-2xl bg-white/5" />
                        ))}
                    </div>
                ) : state.error ? (
                    <div className="py-10 text-center">
                        <p className="text-[#ff9aac]">{state.error}</p>
                        <Pill variant="ghost" size="sm" className="mt-4" onClick={() => setTick((t) => t + 1)}>
                            Try again
                        </Pill>
                    </div>
                ) : rows.length === 0 ? (
                    <div className="py-12 text-center">
                        <p className="font-display text-2xl text-white">The stage is empty</p>
                        <p className="mt-2 text-sm text-[#cdbfd8]">Be the first Social Icon on the board.</p>
                    </div>
                ) : (
                    <>
                        <div className="mb-8 grid grid-cols-3 items-end gap-3 sm:gap-6">
                            {PODIUM.map(({ place, height, ring }) => {
                                const row = top3[place - 1]
                                if (!row) return <div key={place} />
                                const me = highlightUserId && row.user_id === highlightUserId
                                return (
                                    <motion.div
                                        key={place}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: place * 0.1 }}
                                        className="min-w-0 text-center"
                                    >
                                        <div className={cx('mx-auto rounded-full bg-gradient-to-br p-[3px]', ring, place === 1 ? 'h-20 w-20' : 'h-16 w-16')}>
                                            <div className="flex h-full w-full items-center justify-center rounded-full bg-[#1b0c24] text-lg font-bold text-white">
                                                {type === 'global' ? initials(row.name) : `#${place}`}
                                            </div>
                                        </div>
                                        <p className={cx('mt-3 truncate text-sm font-bold', me ? 'text-[#ffb13d]' : 'text-white')}>
                                            {labelOf(row, type)}
                                            {me && ' (you)'}
                                        </p>
                                        <p className="truncate text-[11px] text-[#9d8eab]">{subOf(row, type)}</p>
                                        <div
                                            className={cx(
                                                'mt-3 flex items-start justify-center rounded-t-2xl border border-b-0 border-white/10 bg-gradient-to-b from-white/10 to-transparent pt-3',
                                                height
                                            )}
                                        >
                                            <span className="font-display text-xl text-white">{Number(row.points || 0).toLocaleString('en-IN')}</span>
                                        </div>
                                    </motion.div>
                                )
                            })}
                        </div>

                        {rest.length > 0 && (
                            <ol className="space-y-2">
                                {rest.map((row) => {
                                    const me = highlightUserId && row.user_id === highlightUserId
                                    return (
                                        <li
                                            key={`${type}-${row.rank}`}
                                            className={cx(
                                                'flex items-center gap-4 rounded-2xl border px-4 py-3',
                                                me ? 'border-[#ffb13d]/50 bg-[#ffb13d]/10' : 'border-white/5 bg-black/20'
                                            )}
                                        >
                                            <span className="w-8 text-center font-bold text-[#9d8eab]">{row.rank}</span>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-semibold text-white">
                                                    {labelOf(row, type)}
                                                    {me && <span className="text-[#ffb13d]"> (you)</span>}
                                                </p>
                                                <p className="truncate text-xs text-[#9d8eab]">{subOf(row, type)}</p>
                                            </div>
                                            <span className="font-bold tabular-nums text-white">{Number(row.points || 0).toLocaleString('en-IN')}</span>
                                        </li>
                                    )
                                })}
                            </ol>
                        )}
                        {rows.length > limit && (
                            <div className="mt-6 text-center">
                                <Pill variant="ghost" size="sm" onClick={() => setShowAll((v) => !v)}>
                                    {showAll ? 'Show less' : `Show all ${rows.length}`}
                                </Pill>
                            </div>
                        )}
                    </>
                )}
            </Glass>
        </section>
    )
}
