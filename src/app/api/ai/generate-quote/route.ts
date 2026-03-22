import { anthropic } from '@/lib/anthropic/client'
import { PROMPTS } from '@/lib/anthropic/prompts'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const body = await request.json()

  const {
    factoryId,
    garmentType,
    quantity,
    fabricQuality,
    timeline,
    hasprint,
    hasCustomLabels,
    hasSpecialMaterials,
    sessionId
  } = body

  // Fetch factory config
  const { data: factory } = await supabase
    .from('factories')
    .select('*')
    .eq('id', factoryId)
    .single()

  if (!factory) {
    return NextResponse.json({ error: 'Factory not found' }, { status: 404 })
  }

  // Fetch matching garment SAM
  const { data: garment } = await supabase
    .from('garments')
    .select('*')
    .eq('factory_id', factoryId)
    .ilike('name', `%${garmentType}%`)
    .eq('is_active', true)
    .limit(1)
    .single()

  // Fetch material costs
  const { data: materials } = await supabase
    .from('materials')
    .select('*')
    .eq('factory_id', factoryId)
    .limit(10)

  // Fetch recent validated corrections for context
  const { data: corrections } = await supabase
    .from('training_corrections')
    .select('corrected_garment_type, corrected_sam_min, corrected_sam_max, correction_note')
    .eq('status', 'applied')
    .ilike('corrected_garment_type', `%${garmentType}%`)
    .limit(5)

  const avgMaterialLow = materials?.reduce((sum, m) => sum + m.price_low, 0) / (materials?.length || 1) || 2.5
  const avgMaterialHigh = materials?.reduce((sum, m) => sum + m.price_high, 0) / (materials?.length || 1) || 5.0

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: PROMPTS.GENERATE_QUOTE({
          garmentType,
          quantity,
          fabricQuality,
          timeline,
          hasprint: hasprint || false,
          hasCustomLabels: hasCustomLabels || false,
          factoryCPM: factory.cost_per_minute || 0.25,
          factoryOverhead: factory.overhead_factor || 20,
          factoryMargin: factory.target_margin || 30,
          garmentSAMMin: garment?.sam_min || 20,
          garmentSAMMax: garment?.sam_max || 35,
          materialPriceLow: avgMaterialLow,
          materialPriceHigh: avgMaterialHigh,
          setupMode: factory.setup_mode,
          recentCorrections: corrections?.map(c =>
            `${c.corrected_garment_type}: SAM ${c.corrected_sam_min}–${c.corrected_sam_max} min. Note: ${c.correction_note}`
          ).join('\n')
        })
      }
    ]
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''

  try {
    const quoteData = JSON.parse(text)

    // Save quote to database
    const { data: savedQuote } = await supabase
      .from('quotes')
      .insert({
        factory_id: factoryId,
        session_id: sessionId,
        garment_type: garmentType,
        quantity,
        fabric_quality: fabricQuality,
        timeline,
        has_print: hasprint,
        has_custom_labels: hasCustomLabels,
        has_special_materials: hasSpecialMaterials,
        ...quoteData,
        status: 'generated'
      })
      .select()
      .single()

    return NextResponse.json({
      ...quoteData,
      quote_id: savedQuote?.id
    })
  } catch {
    return NextResponse.json({ error: 'Quote generation failed', raw: text }, { status: 500 })
  }
}
