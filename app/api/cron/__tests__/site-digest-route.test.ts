/**
 * Daily Slack site digest cron.
 *
 * Covers auth, a safe skip when the webhook is missing, and a successful
 * post that mocks fetch so no secret leaves the process.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { BookingStatus } from '@prisma/client'
import { GET, isSlackIncomingWebhook } from '../site-digest/route'
import { prisma } from '@/lib/db'
import { cronLogger } from '@/lib/logger'
import { formatDigest, type DigestReport } from '@/lib/digest/site-digest'
import { previousBangkokDay } from '@/lib/digest/bangkok-day'

vi.stubEnv('CRON_SECRET', 'test-cron-secret')

vi.mock('@/lib/db', () => ({
  prisma: {
    waitlistEntry: { groupBy: vi.fn() },
    application: { count: vi.fn() },
    booking: { count: vi.fn() },
    newsletterSubscriber: { count: vi.fn() },
    analyticsEvent: { count: vi.fn() },
    analyticsSession: { count: vi.fn() },
  },
}))

vi.mock('@/lib/logger', () => ({
  cronLogger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
  logError: vi.fn(),
}))

const TOKEN = 'vercel-token-should-not-leak'
const WEBHOOK = 'https://hooks.slack.com/services/T000/B000/secretwebhookvalue'
const DAY_MS = 24 * 60 * 60 * 1000

function request(authHeader?: string, path = '/api/cron/site-digest') {
  const headers = new Headers()
  if (authHeader) headers.set('authorization', authHeader)
  return new NextRequest(`http://localhost${path}`, { headers })
}

function slackCall(fetchMock: ReturnType<typeof vi.fn>) {
  return fetchMock.mock.calls.find((call) => String(call[0]).includes('hooks.slack.com'))
}

function slackText(fetchMock: ReturnType<typeof vi.fn>): string {
  const call = slackCall(fetchMock)
  const body = JSON.parse(String(call?.[1]?.body)) as { text: string }
  return body.text
}

describe('previous Bangkok day', () => {
  it('uses the previous Asia/Bangkok calendar day, start inclusive and end exclusive', () => {
    const day = previousBangkokDay(new Date('2026-11-28T01:00:00.000Z'))

    expect(day.start.toISOString()).toBe('2026-11-26T17:00:00.000Z')
    expect(day.end.toISOString()).toBe('2026-11-27T17:00:00.000Z')
    expect(day.label).toBe('Friday, 27 Nov 2026')
    expect(day.label).not.toMatch(/[\u2013\u2014]/)
  })

  it('rolls the window back before Bangkok midnight', () => {
    const day = previousBangkokDay(new Date('2026-11-27T16:30:00.000Z'))

    expect(day.start.toISOString()).toBe('2026-11-25T17:00:00.000Z')
    expect(day.end.toISOString()).toBe('2026-11-26T17:00:00.000Z')
    expect(day.label).toBe('Thursday, 26 Nov 2026')
  })
})

describe('Slack webhook check', () => {
  it('accepts only https incoming webhooks on hooks.slack.com', () => {
    expect(isSlackIncomingWebhook(WEBHOOK)).toBe(true)
    expect(isSlackIncomingWebhook('http://hooks.slack.com/services/T/B/x')).toBe(false)
    expect(isSlackIncomingWebhook('https://hooks.slack.com.evil.example/services/T/B/x')).toBe(false)
    expect(isSlackIncomingWebhook('https://example.com/hook')).toBe(false)
    expect(isSlackIncomingWebhook('not a url')).toBe(false)
  })
})

describe('GET /api/cron/site-digest', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('CRON_SECRET', 'test-cron-secret')
    vi.stubEnv('SLACK_DIGEST_WEBHOOK_URL', '')
    vi.stubEnv('VERCEL_TOKEN', '')
    vi.stubEnv('DATABASE_URL', '')
    vi.stubEnv('VERCEL_PROJECT_ID', '')
    vi.stubGlobal('fetch', vi.fn())
    vi.mocked(prisma.waitlistEntry.groupBy).mockResolvedValue([] as never)
    vi.mocked(prisma.application.count).mockResolvedValue(0)
    vi.mocked(prisma.booking.count).mockResolvedValue(0)
    vi.mocked(prisma.newsletterSubscriber.count).mockResolvedValue(0)
    vi.mocked(prisma.analyticsEvent.count).mockResolvedValue(0)
    vi.mocked(prisma.analyticsSession.count).mockResolvedValue(0)
  })

  it('returns 500 when CRON_SECRET is missing', async () => {
    vi.stubEnv('CRON_SECRET', '')

    const response = await GET(request('Bearer test-cron-secret'))
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Cron job not configured')
    expect(vi.mocked(fetch)).not.toHaveBeenCalled()
  })

  it('returns 401 without the bearer secret', async () => {
    const response = await GET(request())
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe('Unauthorized')
    expect(vi.mocked(fetch)).not.toHaveBeenCalled()
  })

  it('returns 401 for the wrong bearer secret and does not log it', async () => {
    const response = await GET(request('Bearer super-secret-value'))
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe('Unauthorized')
    expect(JSON.stringify(vi.mocked(cronLogger.warn).mock.calls)).not.toContain('super-secret-value')
  })

  it('no-ops when the webhook env is missing', async () => {
    const response = await GET(request('Bearer test-cron-secret'))
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual({
      ok: true,
      posted: false,
      skipped: true,
      reason: 'SLACK_DIGEST_WEBHOOK_URL is not set',
    })
    expect(vi.mocked(fetch)).not.toHaveBeenCalled()
    expect(prisma.application.count).not.toHaveBeenCalled()
  })

  it('no-ops when the webhook is not a Slack incoming webhook', async () => {
    vi.stubEnv('SLACK_DIGEST_WEBHOOK_URL', 'https://example.com/hook')

    const response = await GET(request('Bearer test-cron-secret'))
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.posted).toBe(false)
    expect(data.reason).toBe('SLACK_DIGEST_WEBHOOK_URL is not a Slack incoming webhook')
    expect(JSON.stringify(data)).not.toContain('example.com')
    expect(JSON.stringify(vi.mocked(cronLogger.error).mock.calls)).not.toContain('example.com')
    expect(vi.mocked(fetch)).not.toHaveBeenCalled()
  })

  it('dry run returns the message and does not post', async () => {
    vi.stubEnv('SLACK_DIGEST_WEBHOOK_URL', WEBHOOK)

    const response = await GET(request('Bearer test-cron-secret', '/api/cron/site-digest?dryRun=1'))
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.posted).toBe(false)
    expect(data.dryRun).toBe(true)
    expect(data.text).toContain('TPP site digest')
    expect(data.text).toContain(
      'Web Analytics skipped. Add a read-only Vercel access token as VERCEL_TOKEN to enable traffic and deploy status.'
    )
    expect(data.text).not.toContain('secretwebhookvalue')
    expect(vi.mocked(fetch)).not.toHaveBeenCalled()
  })

  it('posts a skip digest when traffic and lead sources are unset', async () => {
    vi.stubEnv('SLACK_DIGEST_WEBHOOK_URL', WEBHOOK)
    vi.mocked(fetch).mockResolvedValue(new Response('ok', { status: 200 }))

    const response = await GET(request('Bearer test-cron-secret'))
    const data = await response.json()
    const text = slackText(vi.mocked(fetch))

    expect(response.status).toBe(200)
    expect(data.posted).toBe(true)
    expect(data.result).toBe('partial')
    expect(text).toContain('Digest ran. Nothing to report. Here is what is missing.')
    expect(text).toContain('Lead counts skipped. DATABASE_URL is not set in this environment.')
    expect(text).toContain('First-party analytics were not checked because DATABASE_URL is not set.')
    expect(text).toContain('Deploy status skipped. It is included once VERCEL_TOKEN is set.')
    expect(text).not.toMatch(/[\u2013\u2014]/)
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(1)
    expect(prisma.waitlistEntry.groupBy).not.toHaveBeenCalled()
  })

  it('posts lead counts, traffic, and deploy status without leaking secrets', async () => {
    vi.stubEnv('SLACK_DIGEST_WEBHOOK_URL', WEBHOOK)
    vi.stubEnv('VERCEL_TOKEN', TOKEN)
    vi.stubEnv('DATABASE_URL', 'postgresql://digest:digest@127.0.0.1:5432/digest')
    vi.mocked(prisma.waitlistEntry.groupBy).mockResolvedValue([
      { trip: 'Hua Hin', _count: { _all: 2 } },
      { trip: 'guest@example.com', _count: { _all: 1 } },
    ] as never)
    vi.mocked(prisma.application.count).mockResolvedValue(3)
    vi.mocked(prisma.booking.count).mockResolvedValue(1)
    vi.mocked(prisma.newsletterSubscriber.count).mockResolvedValue(4)

    vi.mocked(fetch).mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('hooks.slack.com')) return new Response('ok', { status: 200 })
      if (url.includes('/visits/count')) {
        return Response.json({ data: { visitors: 9, pageviews: 21 } })
      }
      if (url.includes('/visits/aggregate')) {
        return Response.json({
          data: [
            { requestPath: '/trips', pageviews: 8, visitors: 5 },
            { requestPath: '/go/a@b.com', pageviews: 2, visitors: 1 },
          ],
        })
      }
      if (url.includes('/v6/deployments')) {
        return Response.json({
          deployments: [
            {
              target: 'production',
              readyState: 'READY',
              created: Date.parse('2026-11-27T07:05:00.000Z'),
              meta: { githubCommitMessage: 'Ship @channel the trips page \u2014 now' },
            },
          ],
        })
      }
      return new Response('missing', { status: 404 })
    })

    const response = await GET(request('Bearer test-cron-secret'))
    const data = await response.json()
    const fetchMock = vi.mocked(fetch)
    const text = slackText(fetchMock)

    expect(response.status).toBe(200)
    expect(data.result).toBe('ok')
    expect(text).toContain('Visitors: 9')
    expect(text).toContain('Pageviews: 21')
    expect(text).toContain('1. /trips (8 pageviews, 5 visitors)')
    expect(text).toContain('Other pages')
    expect(text).toContain('Waitlist: 3')
    expect(text).toContain('Hua Hin 2')
    expect(text).toContain('Unlabeled trip 1')
    expect(text).toContain('Applications: 3')
    expect(text).toContain('Bookings: 1 (drafts excluded)')
    expect(text).toContain('Newsletter signups: 4')
    expect(text).toContain('Latest production: READY')
    expect(text).toContain('27 Nov 2026, 14:05 BKK')
    expect(text).toContain('Commit: Ship the trips page - now')
    expect(text).not.toContain('guest@example.com')
    expect(text).not.toContain('a@b.com')
    expect(text).not.toContain('@channel')
    expect(text).not.toContain(TOKEN)
    expect(text).not.toContain('secretwebhookvalue')
    expect(text).not.toMatch(/[\u2013\u2014]/)
    expect(JSON.stringify(data)).not.toContain(TOKEN)
    expect(JSON.stringify(data)).not.toContain('secretwebhookvalue')

    const countUrl = new URL(String(fetchMock.mock.calls.find((call) => String(call[0]).includes('/visits/count'))?.[0]))
    const until = new Date(countUrl.searchParams.get('until') ?? '')
    const since = new Date(countUrl.searchParams.get('since') ?? '')
    expect(until.getTime() - since.getTime()).toBe(DAY_MS)
    expect(since.getUTCHours()).toBe(17)
    expect(since.getUTCMinutes()).toBe(0)
    expect(until.getTime()).toBeLessThanOrEqual(Date.now())
    expect(countUrl.searchParams.get('teamId')).toBe('team_OZnxzwhJlqRiJO1wyfGL7vaR')
    expect(countUrl.searchParams.get('projectId')).toBe('prj_NIWHTHOqvtIYGPcxjJFTjT442xBO')

    const aggregateUrl = new URL(
      String(fetchMock.mock.calls.find((call) => String(call[0]).includes('/visits/aggregate'))?.[0])
    )
    expect(aggregateUrl.searchParams.get('by')).toBe('requestPath')
    expect(aggregateUrl.searchParams.get('limit')).toBe('5')
    expect(aggregateUrl.searchParams.get('filter')).toBe("environment eq 'production'")

    const vercelCall = fetchMock.mock.calls.find((call) => String(call[0]).includes('api.vercel.com'))
    expect(vercelCall?.[1]?.headers).toMatchObject({ Authorization: `Bearer ${TOKEN}` })
    expect(slackCall(fetchMock)?.[1]?.headers).not.toHaveProperty('Authorization')

    expect(prisma.booking.count).toHaveBeenCalledWith({
      where: {
        createdAt: { gte: since, lt: until },
        status: { not: BookingStatus.DRAFT },
        deletedAt: null,
      },
    })
    expect(prisma.newsletterSubscriber.count).toHaveBeenCalledWith({
      where: { subscribedAt: { gte: since, lt: until } },
    })
  })

  it('uses VERCEL_PROJECT_ID when Vercel provides it', async () => {
    vi.stubEnv('SLACK_DIGEST_WEBHOOK_URL', WEBHOOK)
    vi.stubEnv('VERCEL_TOKEN', TOKEN)
    vi.stubEnv('VERCEL_PROJECT_ID', 'prj_from_env')
    vi.mocked(fetch).mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('hooks.slack.com')) return new Response('ok', { status: 200 })
      if (url.includes('/visits/count')) return Response.json({ data: { visitors: 1, pageviews: 1 } })
      if (url.includes('/visits/aggregate')) return Response.json({ data: [] })
      return Response.json({ deployments: [] })
    })

    await GET(request('Bearer test-cron-secret'))

    const countUrl = String(vi.mocked(fetch).mock.calls.find((call) => String(call[0]).includes('/visits/count'))?.[0])
    expect(countUrl).toContain('projectId=prj_from_env')
  })

  it('reports stored page views when Vercel traffic is unavailable', async () => {
    vi.stubEnv('SLACK_DIGEST_WEBHOOK_URL', WEBHOOK)
    vi.stubEnv('DATABASE_URL', 'postgresql://digest:digest@127.0.0.1:5432/digest')
    vi.mocked(prisma.analyticsEvent.count).mockResolvedValue(12)
    vi.mocked(prisma.analyticsSession.count).mockResolvedValue(4)
    vi.mocked(fetch).mockResolvedValue(new Response('ok', { status: 200 }))

    const response = await GET(request('Bearer test-cron-secret'))
    const text = slackText(vi.mocked(fetch))

    expect(response.status).toBe(200)
    expect(text).toContain(
      'Web Analytics skipped. Add a read-only Vercel access token as VERCEL_TOKEN to enable traffic and deploy status.'
    )
    expect(text).toContain('App database for this day: 12 page views across 4 sessions.')
    expect(text).toContain('Result: partial')
    expect(text).not.toContain('Visitors:')
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(1)
  })

  it('does not invent traffic numbers when the analytics response is unreadable', async () => {
    vi.stubEnv('SLACK_DIGEST_WEBHOOK_URL', WEBHOOK)
    vi.stubEnv('VERCEL_TOKEN', TOKEN)
    vi.mocked(fetch).mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('hooks.slack.com')) return new Response('ok', { status: 200 })
      if (url.includes('/v6/deployments')) return Response.json({ deployments: [] })
      return Response.json({ data: { browserName: 'Chrome' } })
    })

    const response = await GET(request('Bearer test-cron-secret'))
    const text = slackText(vi.mocked(fetch))

    expect(response.status).toBe(200)
    expect(text).toContain('Web Analytics could not be read. Traffic numbers were not included.')
    expect(text).not.toContain('Visitors:')
    expect(text).toContain('No production deployment was returned.')
  })

  it('skips lead counts when the database query fails and hides the error text', async () => {
    vi.stubEnv('SLACK_DIGEST_WEBHOOK_URL', WEBHOOK)
    vi.stubEnv('DATABASE_URL', 'postgresql://digest:digest@127.0.0.1:5432/digest')
    vi.mocked(prisma.waitlistEntry.groupBy).mockRejectedValue(
      new Error('connect failed at postgres://user:password@db.internal:5432/app')
    )
    vi.mocked(fetch).mockResolvedValue(new Response('ok', { status: 200 }))

    const response = await GET(request('Bearer test-cron-secret'))
    const text = slackText(vi.mocked(fetch))

    expect(response.status).toBe(200)
    expect(text).toContain('Lead counts skipped. The database could not be read.')
    expect(text).toContain('No first-party analytics rows were stored for this day.')
    expect(text).not.toContain('password')
    expect(text).not.toContain('db.internal')
    expect(JSON.stringify(vi.mocked(cronLogger.error).mock.calls)).not.toContain('password')
  })

  it('returns 500 when Slack rejects the post and does not echo the webhook', async () => {
    vi.stubEnv('SLACK_DIGEST_WEBHOOK_URL', WEBHOOK)
    vi.mocked(fetch).mockResolvedValue(new Response('invalid_payload', { status: 500 }))

    const response = await GET(request('Bearer test-cron-secret'))
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data).toEqual({ error: 'Slack post failed' })
    expect(JSON.stringify(data)).not.toContain('secretwebhookvalue')
    expect(JSON.stringify(vi.mocked(cronLogger.error).mock.calls)).not.toContain('secretwebhookvalue')
  })

  it('says the latest production deployment is not READY', async () => {
    vi.stubEnv('SLACK_DIGEST_WEBHOOK_URL', WEBHOOK)
    vi.stubEnv('VERCEL_TOKEN', TOKEN)
    vi.stubEnv('DATABASE_URL', 'postgresql://digest:digest@127.0.0.1:5432/digest')
    vi.mocked(fetch).mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('hooks.slack.com')) return new Response('ok', { status: 200 })
      if (url.includes('/visits/count')) return Response.json({ data: { visitors: 2, pageviews: 2 } })
      if (url.includes('/visits/aggregate')) return Response.json({ data: [] })
      return Response.json({
        deployments: [{ target: 'production', state: 'ERROR', created: Date.parse('2026-11-27T07:05:00.000Z') }],
      })
    })

    await GET(request('Bearer test-cron-secret'))
    const text = slackText(vi.mocked(fetch))

    expect(text).toContain('Latest production is ERROR, not READY.')
    expect(text).not.toContain('Latest production: READY')
  })
})

describe('formatDigest', () => {
  it('strips em dashes from commit text', () => {
    const report: DigestReport = {
      day: {
        start: new Date('2026-11-26T17:00:00.000Z'),
        end: new Date('2026-11-27T17:00:00.000Z'),
        label: 'Friday, 27 Nov 2026',
      },
      leads: {
        kind: 'ok',
        waitlist: 0,
        trips: [],
        applications: 0,
        bookings: 0,
        newsletter: 0,
      },
      traffic: { kind: 'skipped' },
      firstParty: { kind: 'empty' },
      deploy: {
        kind: 'ok',
        state: 'READY',
        ready: true,
        createdAt: null,
        commit: 'Fix copy \u2014 and spacing \u2013 too',
      },
      result: 'ok',
    }

    const text = formatDigest(report)
    expect(text).toContain('Commit: Fix copy - and spacing - too')
    expect(text).not.toMatch(/[\u2013\u2014]/)
  })
})
