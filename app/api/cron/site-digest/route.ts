/**
 * Daily Slack site digest.
 *
 * Vercel Cron: 01:00 UTC, which is 8:00 AM in Bangkok.
 * Posts the previous Bangkok day's snapshot to SLACK_DIGEST_WEBHOOK_URL.
 * If that variable is missing, the job returns success and posts nothing.
 */

import { NextRequest, NextResponse } from 'next/server'
import { collectDigest, formatDigest } from '@/lib/digest/site-digest'
import { cronLogger, logError } from '@/lib/logger'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const JOB = 'site-digest'

/**
 * GET /api/cron/site-digest
 *
 * Secured with CRON_SECRET. Add ?dryRun=1 to build the message without posting.
 */
export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET

  if (!cronSecret) {
    cronLogger.error({ job: JOB }, 'CRON_SECRET not configured')
    return NextResponse.json({ error: 'Cron job not configured' }, { status: 500 })
  }

  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${cronSecret}`) {
    cronLogger.warn({ job: JOB }, 'Unauthorized cron request')
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const dryRun = req.nextUrl.searchParams.get('dryRun') === '1'
  const webhook = process.env.SLACK_DIGEST_WEBHOOK_URL?.trim() ?? ''

  if (!dryRun && !webhook) {
    cronLogger.error({ job: JOB }, 'SLACK_DIGEST_WEBHOOK_URL is not set. Digest skipped.')
    return NextResponse.json({
      ok: true,
      posted: false,
      skipped: true,
      reason: 'SLACK_DIGEST_WEBHOOK_URL is not set',
    })
  }

  if (!dryRun && !isSlackIncomingWebhook(webhook)) {
    cronLogger.error(
      { job: JOB },
      'SLACK_DIGEST_WEBHOOK_URL is not a Slack incoming webhook. Digest skipped.'
    )
    return NextResponse.json({
      ok: true,
      posted: false,
      skipped: true,
      reason: 'SLACK_DIGEST_WEBHOOK_URL is not a Slack incoming webhook',
    })
  }

  try {
    const report = await collectDigest(new Date())
    const text = formatDigest(report)

    if (dryRun) {
      cronLogger.info({ job: JOB, result: report.result }, 'Site digest dry run')
      return NextResponse.json({
        ok: true,
        posted: false,
        dryRun: true,
        result: report.result,
        text,
      })
    }

    const posted = await postSlack(webhook, text)
    if (!posted.ok) {
      cronLogger.error({ job: JOB, status: posted.status }, 'Slack webhook post failed')
      return NextResponse.json({ error: 'Slack post failed' }, { status: 500 })
    }

    cronLogger.info({ job: JOB, result: report.result }, 'Site digest posted')
    return NextResponse.json({
      ok: true,
      posted: true,
      result: report.result,
      day: report.day.label,
      text,
    })
  } catch (error) {
    logError(cronLogger, error, 'Fatal error in site-digest cron job')
    return NextResponse.json({ error: 'Cron job failed' }, { status: 500 })
  }
}

export function isSlackIncomingWebhook(value: string): boolean {
  try {
    const url = new URL(value)
    return (
      url.protocol === 'https:' &&
      url.hostname === 'hooks.slack.com' &&
      url.pathname.startsWith('/services/')
    )
  } catch {
    return false
  }
}

async function postSlack(webhook: string, text: string): Promise<{ ok: boolean; status: number }> {
  try {
    const response = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: abortAfter(8000),
    })
    return { ok: response.ok, status: response.status }
  } catch (error) {
    cronLogger.error(
      { job: JOB, errorName: error instanceof Error ? error.name : 'Error' },
      'Slack webhook post failed'
    )
    return { ok: false, status: 0 }
  }
}

function abortAfter(ms: number): AbortSignal {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(ms)
  }
  const controller = new AbortController()
  setTimeout(() => controller.abort(), ms)
  return controller.signal
}
