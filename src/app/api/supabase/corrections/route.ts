import { createClient } from '@/lib/supabase/server'
import { anthropic } from '@/lib/anthropic/client'
import { PROMPTS } from '@/lib/anthropic/prompts'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  // Auto quality gate — validate correction with AI before saving
  const validationMessage = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 256,
    messages: [
      {
        role: 'user',
        content: PROMPTS.VALIDATE_CORRECTION(body)
      }
    ]
  })

  const validationText = validationMessage.content[0].type === 'text'
    ? validationMessage.content[0].text : ''

  let validationResult = { verdict: 'flagged_for_review', reason: 'Could not validate' }
  try {
    validationResult = JSON.parse(validationText)
  } catch {}

  // Calculate deltas
  const samDeltaMin = (body.corrected_sam_min || 0) - (body.ai_sam_min || 0)
  const samDeltaMax = (body.corrected_sam_max || 0) - (body.ai_sam_max || 0)

  const { data, error } = await supabase
    .from('training_corrections')
    .insert({
      ...body,
      sam_delta_min: samDeltaMin,
      sam_delta_max: samDeltaMax,
      status: validationResult.verdict === 'approved' ? 'validated' : 'pending'
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    correction: data,
    validation: validationResult,
    message: validationResult.verdict === 'approved'
      ? 'Correction validated and queued for the production model.'
      : 'Correction saved and flagged for manual review before applying.'
  })
}

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const factoryId = searchParams.get('factoryId')

  const { data, error } = await supabase
    .from('training_corrections')
    .select('*')
    .eq('factory_id', factoryId)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ corrections: data })
}
