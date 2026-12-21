// Visual language for the Anwesha Social Icon pages: a dark "creator studio" look with the
// pink → orange → violet gradient of social apps. Kept separate from the CA and fest styles.
import Link from 'next/link'
import { cx } from '../Fest/ui'

export const SI_GRADIENT = 'bg-gradient-to-r from-[#ff3d7f] via-[#ff8a3d] to-[#8b5cff]'
export const SI_GRADIENT_TEXT = 'bg-gradient-to-r from-[#ff5c93] via-[#ffb13d] to-[#a585ff] bg-clip-text text-transparent'

export function GradientText({ children, className }) {
    return <span className={cx(SI_GRADIENT_TEXT, className)}>{children}</span>
}

export function Glass({ as: Tag = 'div', className, children, ...props }) {
    return (
        <Tag className={cx('rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)] backdrop-blur-md', className)} {...props}>
            {children}
        </Tag>
    )
}

export function Kicker({ children, className }) {
    return (
        <span
            className={cx(
                'inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#ffc7da]',
                className
            )}
        >
            <span className={cx('h-1.5 w-1.5 rounded-full', SI_GRADIENT)} aria-hidden="true" />
            {children}
        </span>
    )
}

export function SectionTitle({ kicker, title, description, id, align = 'left' }) {
    return (
        <div id={id} className={cx('mb-8 scroll-mt-28', align === 'center' && 'mx-auto max-w-2xl text-center')}>
            {kicker && <Kicker>{kicker}</Kicker>}
            <h2 className="mt-4 font-display text-3xl leading-tight text-white sm:text-4xl">{title}</h2>
            {description && <p className="mt-3 text-[15px] leading-relaxed text-[#cdbfd8]">{description}</p>}
        </div>
    )
}

const pillBase =
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8a3d] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0714] disabled:cursor-not-allowed disabled:opacity-60'
const pillVariants = {
    primary: `${SI_GRADIENT} text-white shadow-[0_10px_30px_-10px_rgba(255,61,127,0.7)] hover:brightness-110`,
    ghost: 'border border-white/20 bg-white/5 text-white hover:bg-white/10',
}
const pillSizes = { sm: 'px-4 py-2 text-sm', md: 'px-5 py-2.5 text-sm', lg: 'px-7 py-3.5 text-base' }

export const pillClass = (variant = 'primary', size = 'md', className) => cx(pillBase, pillVariants[variant], pillSizes[size], className)

export function Pill({ variant, size, className, loading, children, type = 'button', ...props }) {
    return (
        <button type={type} className={pillClass(variant, size, className)} disabled={loading || props.disabled} {...props}>
            {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />}
            {children}
        </button>
    )
}

export function PillLink({ href, variant, size, className, children, ...props }) {
    const external = /^https?:/.test(href)
    if (external) {
        return (
            <a href={href} className={pillClass(variant, size, className)} target="_blank" rel="noopener noreferrer" {...props}>
                {children}
            </a>
        )
    }
    return (
        <Link href={href} className={pillClass(variant, size, className)} {...props}>
            {children}
        </Link>
    )
}

export const siInput = (invalid) =>
    cx(
        'w-full rounded-2xl border bg-black/30 px-4 py-3 text-[15px] text-white placeholder:text-[#8e7f9b] transition focus:outline-none focus:ring-2',
        invalid ? 'border-[#ff6b81] focus:ring-[#ff6b81]/40' : 'border-white/10 focus:border-[#ff8a3d]/60 focus:ring-[#ff8a3d]/30'
    )

export function SIField({ id, label, hint, error, required, children, className }) {
    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-[#f3e9f7]">
                {label}
                {required && <span className="text-[#ff8a3d]"> *</span>}
            </label>
            {children}
            {error ? (
                <p className="mt-1.5 text-xs text-[#ff8a9b]" role="alert">
                    {error}
                </p>
            ) : (
                hint && <p className="mt-1.5 text-xs text-[#9d8eab]">{hint}</p>
            )}
        </div>
    )
}

export function Notice({ tone = 'info', title, children, className }) {
    const tones = {
        info: 'border-[#8b5cff]/40 bg-[#8b5cff]/10',
        success: 'border-emerald-400/40 bg-emerald-400/10',
        warning: 'border-[#ffb13d]/40 bg-[#ffb13d]/10',
        danger: 'border-[#ff5c7a]/40 bg-[#ff5c7a]/10',
    }
    return (
        <div className={cx('rounded-2xl border px-4 py-3 text-sm text-[#f3e9f7]', tones[tone], className)} role={tone === 'danger' ? 'alert' : 'status'}>
            {title && <p className="font-semibold">{title}</p>}
            {children && <div className={cx(title && 'mt-1', 'text-[#dccfe6]')}>{children}</div>}
        </div>
    )
}

export const STATUS_STYLES = {
    PENDING: 'bg-[#ffb13d]/15 text-[#ffd08a]',
    SUBMITTED: 'bg-[#ffb13d]/15 text-[#ffd08a]',
    REVIEWED: 'bg-[#8b5cff]/20 text-[#c9b8ff]',
    MEETING_SCHEDULED: 'bg-[#8b5cff]/20 text-[#c9b8ff]',
    APPROVED: 'bg-emerald-400/15 text-emerald-300',
    CONVERTED: 'bg-emerald-400/15 text-emerald-300',
    REJECTED: 'bg-[#ff5c7a]/15 text-[#ff9aac]',
}

export const TIER_GRADIENTS = {
    BRONZE: 'from-[#a8652e] via-[#d79a5c] to-[#7a4520]',
    SILVER: 'from-[#8e9aa6] via-[#e4ebf2] to-[#6f7b88]',
    GOLD: 'from-[#c08a24] via-[#ffd970] to-[#9a6a12]',
    PLATINUM: 'from-[#7b8fd0] via-[#e1e8ff] to-[#8b5cff]',
}
