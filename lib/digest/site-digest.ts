/**
 * Build the daily site digest. This module never posts to Slack.
 */

import { AnalyticsEventType, BookingStatus } from '@prisma/client'
import { prisma } from '@/lib/db'
import { cronLogger } from '@/lib/logger'
import {
  formatBangkokDateTime,
  previousBangkokDay,
  type BangkokDay,
} from '@/lib/digest/bangkok-day'

export const TPP_TEAM_ID = 'team_OZnxzwhJlqRiJO1wyfGL7vaR'
export const TPP_PROJECT_ID = 'prj_NIWHTHOqvtIYGPcxjJFTjT442xBO'

export const TRAFFIC_SKIPPED_LINE =
  'Web Analytics skipped. Add a read-only Vercel access token as VERCEL_TOKEN to enable traffic and deploy status.'

const VERCEL_API = 'https://api.vercel.com'
const REQUEST_TIMEOUT_MS = 8000
const TOP_PAGE_LIMIT = 5
const MAX_TRIPS = 8

export type TripCount = {
  trip: string
  count: number
}

export type LeadReport =
  | {
      kind: 'ok'
      waitlist: number
      trips: TripCount[]
      applications: number
      bookings: number
      newsletter: number
    }
  | { kind: 'skipped'; reason: 'no-database' | 'query-failed' }

export type FirstPartyReport =
  | { kind: 'rows'; pageViews: number; sessions: number }
  | { kind: 'empty' }
  | { kind: 'skipped'; reason: 'no-database' | 'query-failed' }

export type TopPage = {
  path: string
  pageviews: number
  visitors: number
}

export type TrafficReport =
  | {
      kind: 'ok'
      visitors: number
      pageviews: number
      pages: TopPage[] | null
    }
  | { kind: 'skipped' }
  | { kind: 'error' }

export type DeployReport =
  | {
      kind: 'ok'
      state: string
      createdAt: Date | null
      commit: string | null
      ready: boolean
    }
  | { kind: 'skipped' }
  | { kind: 'error' }
  | { kind: 'empty' }

export type DigestReport = {
  day: BangkokDay
  leads: LeadReport
  traffic: TrafficReport
  firstParty: FirstPartyReport
  deploy: DeployReport
  result: 'ok' | 'partial'
}

export async function collectDigest(now: Date = new Date()): Promise<DigestReport> {
  const day = previousBangkokDay(now)
  const [leads, traffic, deploy, firstParty] = await Promise.all([
    loadLeads(day),
    loadTraffic(day),
    loadDeployment(),
    loadFirstParty(day),
  ])

  const report: DigestReport = {
    day,
    leads,
    traffic,
    firstParty,
    deploy,
    result: 'ok',
  }
  report.result = digestResult(report)
  return report
}

export function digestResult(report: Omit<DigestReport, 'result'>): 'ok' | 'partial' {
  if (report.leads.kind !== 'ok') return 'partial'
  if (report.traffic.kind !== 'ok') return 'partial'
  if (report.traffic.pages === null) return 'partial'
  if (report.deploy.kind !== 'ok') return 'partial'
  return 'ok'
}

export function formatDigest(report: DigestReport): string {
  const lines: string[] = ['*TPP site digest*', `${report.day.label} (Bangkok)`, '']

  if (
    report.leads.kind !== 'ok' &&
    report.traffic.kind !== 'ok' &&
    report.deploy.kind !== 'ok'
  ) {
    lines.push('Digest ran. Nothing to report. Here is what is missing.', '')
  }

  lines.push('*Traffic*', ...trafficLines(report), '')
  lines.push('*Leads*', ...leadLines(report.leads), '')
  lines.push('*Production*', ...deployLines(report.deploy), '')
  lines.push('*Digest*', `Result: ${report.result}`)

  return lines.join('\n').replace(/[\u2013\u2014]/g, '-')
}

async function loadLeads(day: BangkokDay): Promise<LeadReport> {
  if (!hasDatabase()) return { kind: 'skipped', reason: 'no-database' }

  try {
    const [groups, applications, bookings, newsletter] = await Promise.all([
      prisma.waitlistEntry.groupBy({
        by: ['trip'],
        where: { createdAt: { gte: day.start, lt: day.end } },
        _count: { _all: true },
      }),
      prisma.application.count({
        where: { createdAt: { gte: day.start, lt: day.end } },
      }),
      prisma.booking.count({
        where: {
          createdAt: { gte: day.start, lt: day.end },
          status: { not: BookingStatus.DRAFT },
          deletedAt: null,
        },
      }),
      prisma.newsletterSubscriber.count({
        where: { subscribedAt: { gte: day.start, lt: day.end } },
      }),
    ])

    const trips = mergeTrips(
      groups.map((group) => ({
        trip: group.trip,
        count: group._count._all,
      }))
    )

    return {
      kind: 'ok',
      waitlist: trips.reduce((sum, trip) => sum + trip.count, 0),
      trips,
      applications,
      bookings,
      newsletter,
    }
  } catch (error) {
    cronLogger.error(
      { job: 'site-digest', errorName: errorName(error) },
      'Lead counts skipped'
    )
    return { kind: 'skipped', reason: 'query-failed' }
  }
}

async function loadFirstParty(day: BangkokDay): Promise<FirstPartyReport> {
  if (!hasDatabase()) return { kind: 'skipped', reason: 'no-database' }

  try {
    const [pageViews, sessions] = await Promise.all([
      prisma.analyticsEvent.count({
        where: {
          eventType: AnalyticsEventType.PAGE_VIEW,
          createdAt: { gte: day.start, lt: day.end },
        },
      }),
      prisma.analyticsSession.count({
        where: { startedAt: { gte: day.start, lt: day.end } },
      }),
    ])

    if (pageViews === 0 && sessions === 0) return { kind: 'empty' }
    return { kind: 'rows', pageViews, sessions }
  } catch (error) {
    cronLogger.error(
      { job: 'site-digest', errorName: errorName(error) },
      'First-party analytics skipped'
    )
    return { kind: 'skipped', reason: 'query-failed' }
  }
}

async function loadTraffic(day: BangkokDay): Promise<TrafficReport> {
  const token = vercelToken()
  if (!token) return { kind: 'skipped' }

  const [count, aggregate] = await Promise.all([
    vercelGet('/v1/query/web-analytics/visits/count', token, {
      since: day.start.toISOString(),
      until: day.end.toISOString(),
    }),
    vercelGet('/v1/query/web-analytics/visits/aggregate', token, {
      since: day.start.toISOString(),
      until: day.end.toISOString(),
      by: 'requestPath',
      limit: String(TOP_PAGE_LIMIT),
      filter: "environment eq 'production'",
    }),
  ])

  const totals = count.ok ? readTotals(count.body) : null
  if (!totals) return { kind: 'error' }

  return {
    kind: 'ok',
    visitors: totals.visitors,
    pageviews: totals.pageviews,
    pages: aggregate.ok ? readTopPages(aggregate.body) : null,
  }
}

async function loadDeployment(): Promise<DeployReport> {
  const token = vercelToken()
  if (!token) return { kind: 'skipped' }

  const response = await vercelGet('/v6/deployments', token, {
    target: 'production',
    limit: '1',
  })
  if (!response.ok) return { kind: 'error' }
  return readDeployment(response.body)
}

async function vercelGet(
  path: string,
  token: string,
  params: Record<string, string>
): Promise<{ ok: boolean; body: unknown }> {
  const url = new URL(path, VERCEL_API)
  url.searchParams.set('teamId', TPP_TEAM_ID)
  url.searchParams.set('projectId', projectId())
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: abortAfter(REQUEST_TIMEOUT_MS),
    })
    const body = await response.json().catch(() => null)
    if (!response.ok) {
      cronLogger.error(
        { job: 'site-digest', status: response.status, path },
        'Vercel API request failed'
      )
    }
    return { ok: response.ok, body }
  } catch (error) {
    cronLogger.error(
      { job: 'site-digest', errorName: errorName(error), path },
      'Vercel API request failed'
    )
    return { ok: false, body: null }
  }
}

function readTotals(body: unknown): { visitors: number; pageviews: number } | null {
  const data = record(body)?.data
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null
  const visitors = finiteCount(record(data)?.visitors)
  const pageviews = finiteCount(record(data)?.pageviews)
  if (visitors === null || pageviews === null) return null
  return { visitors, pageviews }
}

function readTopPages(body: unknown): TopPage[] | null {
  const data = record(body)?.data
  if (!Array.isArray(data)) return null

  if (data.length === 0) return []

  const pages: TopPage[] = []
  for (const row of data) {
    if (pages.length >= TOP_PAGE_LIMIT) break
    const item = record(row)
    if (!item || typeof item.requestPath !== 'string') continue
    const pageviews = finiteCount(item.pageviews)
    const visitors = finiteCount(item.visitors)
    if (pageviews === null || visitors === null) continue
    pages.push({
      path: safePath(item.requestPath),
      pageviews,
      visitors,
    })
  }
  return pages.length > 0 ? pages : null
}

function readDeployment(body: unknown): DeployReport {
  const deployments = record(body)?.deployments
  if (!Array.isArray(deployments) || deployments.length === 0) return { kind: 'empty' }

  const item = record(deployments[0])
  if (!item) return { kind: 'empty' }
  if (typeof item.target === 'string' && item.target !== 'production') return { kind: 'empty' }

  const state = safeState(
    typeof item.readyState === 'string'
      ? item.readyState
      : typeof item.state === 'string'
        ? item.state
        : 'UNKNOWN'
  )
  const meta = record(item.meta)
  const commitSource =
    typeof meta?.githubCommitMessage === 'string'
      ? meta.githubCommitMessage
      : typeof meta?.gitCommitMessage === 'string'
        ? meta.gitCommitMessage
        : ''
  const commit = plain(commitSource, 80)

  return {
    kind: 'ok',
    state,
    createdAt: asDate(item.created ?? item.createdAt),
    commit: commit || null,
    ready: state === 'READY',
  }
}

function trafficLines(report: DigestReport): string[] {
  if (report.traffic.kind === 'skipped') {
    return [TRAFFIC_SKIPPED_LINE, firstPartyLine(report.firstParty)]
  }
  if (report.traffic.kind === 'error') {
    return [
      'Web Analytics could not be read. Traffic numbers were not included.',
      firstPartyLine(report.firstParty),
    ]
  }

  const lines = [
    `Visitors: ${report.traffic.visitors}`,
    `Pageviews: ${report.traffic.pageviews}`,
  ]
  if (report.traffic.pages === null) {
    lines.push('Top pages could not be read.')
  } else if (report.traffic.pages.length === 0) {
    lines.push('Top pages: none in this window.')
  } else {
    lines.push('Top pages:')
    report.traffic.pages.forEach((page, index) => {
      lines.push(
        `${index + 1}. ${page.path} (${page.pageviews} pageviews, ${page.visitors} visitors)`
      )
    })
  }
  return lines
}

function firstPartyLine(report: FirstPartyReport): string {
  if (report.kind === 'rows') {
    return `App database for this day: ${report.pageViews} page views across ${report.sessions} sessions.`
  }
  if (report.kind === 'empty') {
    return 'No first-party analytics rows were stored for this day.'
  }
  if (report.reason === 'no-database') {
    return 'First-party analytics were not checked because DATABASE_URL is not set.'
  }
  return 'First-party analytics could not be read.'
}

function leadLines(report: LeadReport): string[] {
  if (report.kind === 'skipped') {
    if (report.reason === 'no-database') {
      return ['Lead counts skipped. DATABASE_URL is not set in this environment.']
    }
    return ['Lead counts skipped. The database could not be read.']
  }

  const lines = [`Waitlist: ${report.waitlist}`]
  if (report.trips.length > 0) {
    const shown = report.trips.slice(0, MAX_TRIPS)
    const extra = report.trips.length - shown.length
    const summary = shown.map((trip) => `${trip.trip} ${trip.count}`).join(', ')
    lines.push(extra > 0 ? `Trips: ${summary}, and ${extra} more` : `Trips: ${summary}`)
  }
  lines.push(`Applications: ${report.applications}`)
  lines.push(`Bookings: ${report.bookings} (drafts excluded)`)
  lines.push(`Newsletter signups: ${report.newsletter}`)
  return lines
}

function deployLines(report: DeployReport): string[] {
  if (report.kind === 'skipped') {
    return ['Deploy status skipped. It is included once VERCEL_TOKEN is set.']
  }
  if (report.kind === 'error') {
    return ['Latest production deployment could not be read.']
  }
  if (report.kind === 'empty') {
    return ['No production deployment was returned.']
  }

  const lines = [
    report.ready
      ? 'Latest production: READY'
      : `Latest production is ${report.state}, not READY.`,
  ]
  if (report.createdAt) lines.push(`Created: ${formatBangkokDateTime(report.createdAt)}`)
  if (report.commit) lines.push(`Commit: ${report.commit}`)
  return lines
}

function mergeTrips(groups: { trip: string; count: number }[]): TripCount[] {
  const totals = new Map<string, number>()
  for (const group of groups) {
    if (!Number.isFinite(group.count) || group.count <= 0) continue
    const trip = safeTrip(group.trip)
    totals.set(trip, (totals.get(trip) ?? 0) + group.count)
  }
  return [...totals.entries()]
    .map(([trip, count]) => ({ trip, count }))
    .sort((a, b) => b.count - a.count || a.trip.localeCompare(b.trip))
}

function safeTrip(value: string): string {
  if (value.includes('@') || /\d{7,}/.test(value)) return 'Unlabeled trip'
  const cleaned = plain(value, 80)
  return cleaned || 'Unlabeled trip'
}

function safePath(value: string): string {
  if (value === 'Others') return 'Other pages'
  const cleaned = plain(value, 120)
  if (!cleaned.startsWith('/') || cleaned.includes('@') || /\s/.test(cleaned)) {
    return 'Other pages'
  }
  return cleaned
}

function safeState(value: string): string {
  const upper = value.toUpperCase()
  return /^[A-Z0-9_]+$/.test(upper) ? upper : 'UNKNOWN'
}

function plain(value: string, max: number): string {
  const cleaned = value
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[<>]/g, ' ')
    .replace(/`/g, "'")
    .replace(/@(channel|here|everyone)\b/gi, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (cleaned.length <= max) return cleaned
  return `${cleaned.slice(0, Math.max(0, max - 3))}...`
}

function finiteCount(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null
  return Math.round(value)
}

function asDate(value: unknown): Date | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  const ms = value < 1_000_000_000_000 ? value * 1000 : value
  const date = new Date(ms)
  return Number.isNaN(date.getTime()) ? null : date
}

function record(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim())
}

function vercelToken(): string | null {
  const token = process.env.VERCEL_TOKEN?.trim()
  return token || null
}

function projectId(): string {
  const fromEnv = process.env.VERCEL_PROJECT_ID?.trim()
  return fromEnv || TPP_PROJECT_ID
}

function errorName(error: unknown): string {
  return error instanceof Error ? error.name : 'Error'
}

function abortAfter(ms: number): AbortSignal {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(ms)
  }
  const controller = new AbortController()
  setTimeout(() => controller.abort(), ms)
  return controller.signal
}
