import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null | undefined, format = 'short') {
    if (!date) return '—'
    const d = new Date(date)
    if (format === 'short') return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    if (format === 'long') return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    return d.toISOString().split('T')[0]
}

export function getInitials(firstName?: string, lastName?: string) {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase()
}

export function getProgressColor(progress: number): string {
    if (progress >= 100) return 'progress-excellent'
    if (progress >= 70) return 'progress-good'
    if (progress >= 40) return 'progress-warning'
    return 'progress-danger'
}

export function getStatusBadgeClass(status: string): string {
    const map: Record<string, string> = {
        ON_TRACK: 'badge-on-track',
        AT_RISK: 'badge-at-risk',
        BEHIND: 'badge-behind',
        CRITICAL: 'badge-behind',
        COMPLETED: 'badge-completed',
        NOT_STARTED: 'badge-not-started',
        ACTIVE: 'badge-on-track',
        INACTIVE: 'badge-not-started',
        OPEN: 'badge-at-risk',
        RESOLVED: 'badge-completed',
        IN_PROGRESS: 'badge-on-track',
        TODO: 'badge-not-started',
        DONE: 'badge-completed',
        BLOCKED: 'badge-behind',
    }
    return map[status] || 'badge-not-started'
}

export function formatNumber(n: number | null | undefined, decimals = 0): string {
    if (n == null) return '0'
    return n.toLocaleString('en-IN', { maximumFractionDigits: decimals })
}

export function formatCurrency(n: number): string {
    if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)} Cr`
    if (n >= 100000) return `₹${(n / 100000).toFixed(1)} L`
    if (n >= 1000) return `₹${(n / 1000).toFixed(1)} K`
    return `₹${n}`
}

export function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
}

export const ROLE_LABELS: Record<string, string> = {
    CLIENT_ADMIN: 'Client Admin',
    CEO: 'CEO',
    CXO: 'CXO',
    MANAGER: 'Manager',
    FLM: 'Front Line Manager',
    IC: 'Individual Contributor',
}

export const STATUS_OPTIONS = [
    { value: 'ON_TRACK', label: 'On Track' },
    { value: 'AT_RISK', label: 'At Risk' },
    { value: 'BEHIND', label: 'Behind' },
    { value: 'COMPLETED', label: 'Completed' },
    { value: 'NOT_STARTED', label: 'Not Started' },
]

export const PRIORITY_OPTIONS = [
    { value: 'LOW', label: 'Low' },
    { value: 'MEDIUM', label: 'Medium' },
    { value: 'HIGH', label: 'High' },
    { value: 'CRITICAL', label: 'Critical' },
]
