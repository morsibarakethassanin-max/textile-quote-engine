import { anthropic } from '@/lib/anthropic/client'
import { PROMPTS } from '@/lib/anthropic/prompts'
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await request.formData()
  const imageFile = formData.get('image') as File
  
  if (!imageFile) {
    return NextResponse.json({ error: 'No image provided' }, { status: 400 })
  }

  // Convert to base64
  const bytes = await imageFile.arrayBuffer()
  const base64 = Buffer.from(bytes).toString('base64')
  const mediaType = imageFile.type as 'image/jpeg' | 'image/png' | 'image/webp'

  // Store image in Supabase Storage
  const fileName = `${user.id}/${Date.now()}-${imageFile.name}`
  
  const { data: storageData } = await supabase.storage
    .from('training-images')
    .upload(fileName, imageFile, { contentType: mediaType })

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mediaType,
              data: base64,
            },
          },
          {
            type: 'text',
            text: PROMPTS.ANALYZE_GARMENT_IMAGE
          }
        ]
      }
    ]
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  
  try {
    const result = JSON.parse(text)
    return NextResponse.json({
      ...result,
      image_storage_path: storageData?.path || null
    })
  } catch {
    return NextResponse.json({ error: 'AI response parse error', raw: text }, { status: 500 })
  }
}
