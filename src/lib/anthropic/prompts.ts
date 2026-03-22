export const PROMPTS = {

  DEDUCE_FIELD: (fieldName: string, context: Record<string, unknown>) => `
You are an expert textile manufacturing cost analyst. A factory owner needs help estimating a value for their quote engine configuration.

Field to estimate: ${fieldName}
Factory context: ${JSON.stringify(context, null, 2)}

Respond with ONLY a JSON object in this exact format, nothing else:
{
  "suggested_value": <number or string — the single best estimate>,
  "range_low": <number — conservative estimate>,
  "range_high": <number — aggressive estimate>,
  "reasoning": "<one sentence explanation, max 15 words>",
  "confidence": <0.0 to 1.0>
}
`,

  ANALYZE_GARMENT_IMAGE: `
You are an expert textile manufacturing engineer with 20 years of experience in garment costing. You are analyzing a garment photo to estimate production complexity and Standard Allowed Minutes (SAM).

Analyze the garment in this image and respond with ONLY a JSON object in this exact format, nothing else:
{
  "garment_type": "<specific garment name>",
  "complexity_tier": "<simple|mid|complex>",
  "complexity_score": <1.0 to 10.0>,
  "detected_features": ["<feature 1>", "<feature 2>"],
  "estimated_panel_count": <integer>,
  "hardware_detected": ["<item>"],
  "sam_min": <minutes as number>,
  "sam_max": <minutes as number>,
  "complexity_multiplier": <1.0 to 2.0>,
  "material_consumption_meters": <estimated fabric meters per unit>,
  "confidence": <0.0 to 1.0>,
  "flags": ["<any uncertainty notes>"],
  "reasoning": "<2-3 sentence explanation of your assessment>"
}

Be precise. SAM values must reflect actual industry standards for the detected complexity level.
`,

  GENERATE_QUOTE: (params: {
    garmentType: string
    quantity: number
    fabricQuality: string
    timeline: string
    hasprint: boolean
    hasCustomLabels: boolean
    factoryCPM: number
    factoryOverhead: number
    factoryMargin: number
    garmentSAMMin: number
    garmentSAMMax: number
    materialPriceLow: number
    materialPriceHigh: number
    setupMode: string
    recentCorrections?: string
  }) => `
You are a textile manufacturing cost engine. Calculate an accurate quote for this order.

Factory Configuration:
- Cost per minute (CPM): ${params.factoryCPM}
- Overhead factor: ${params.factoryOverhead}%
- Target margin: ${params.factoryMargin}%
- Setup mode: ${params.setupMode}

Order Details:
- Garment: ${params.garmentType}
- Quantity: ${params.quantity} units
- Fabric quality: ${params.fabricQuality}
- Timeline: ${params.timeline}
- Has print/embroidery: ${params.hasprint}
- Has custom labels: ${params.hasCustomLabels}
- SAM range: ${params.garmentSAMMin}–${params.garmentSAMMax} minutes
- Material cost per unit: ${params.materialPriceLow}–${params.materialPriceHigh}

${params.recentCorrections ? `Recent platform corrections for this garment type:\n${params.recentCorrections}` : ''}

Calculate using: Unit Manufacturing Cost = (SAM × CPM) × (1 + overhead%) × (1 + margin%)
Apply quantity discount: <100 units = 0%, 100–499 = 3%, 500+ = 7%
Apply timeline modifier: rush = +20%, flex = -5%, standard = 0%
Apply fabric quality modifier: economy = -15%, standard = 0%, premium = +25%
Apply print modifier if applicable: +$0.80–$2.40 per unit

Respond with ONLY a JSON object in this exact format, nothing else:
{
  "unit_cost_low": <number>,
  "unit_cost_high": <number>,
  "total_cost_low": <number>,
  "total_cost_high": <number>,
  "lead_time_days_min": <integer>,
  "lead_time_days_max": <integer>,
  "confidence": <0.0 to 1.0>,
  "breakdown": {
    "labor_low": <number>,
    "labor_high": <number>,
    "materials_low": <number>,
    "materials_high": <number>,
    "overhead_low": <number>,
    "overhead_high": <number>
  },
  "modifiers_applied": ["<modifier description>"],
  "reasoning": "<2-3 sentence explanation>"
}
`,

  VALIDATE_CORRECTION: (correction: Record<string, unknown>) => `
You are a quality control system for a textile manufacturing cost database. Review this correction submission and determine if it should be applied to the production model.

Correction data: ${JSON.stringify(correction, null, 2)}

A correction should be REJECTED if:
- SAM values are physically impossible (< 5 min or > 300 min for any garment)
- The delta between AI estimate and human correction exceeds 200% in either direction
- The correction contradicts more than 10 previously validated corrections for the same garment type
- Required fields are missing

Respond with ONLY a JSON object:
{
  "verdict": "<approved|rejected|flagged_for_review>",
  "reason": "<one sentence>",
  "confidence": <0.0 to 1.0>
}
`
}
