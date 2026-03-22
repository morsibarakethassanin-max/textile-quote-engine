# Textile Quote Engine — Setup Guide

## Step 1: Supabase Setup
1. Go to supabase.com → New Project
2. Copy your Project URL and anon key from Settings → API
3. Copy your service_role key from the same page (keep this secret)
4. Go to SQL Editor → run the contents of `/supabase/schema.sql`
5. Run the contents of `/supabase/storage.sql`

## Step 2: Vercel Environment Variables
In your Vercel project dashboard → Settings → Environment Variables, add:

| Key | Where to find it |
|-----|-----------------|
| NEXT_PUBLIC_SUPABASE_URL | Supabase → Settings → API → Project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Supabase → Settings → API → anon public |
| SUPABASE_SERVICE_ROLE_KEY | Supabase → Settings → API → service_role |
| ANTHROPIC_API_KEY | console.anthropic.com → API Keys |
| STRIPE_SECRET_KEY | dashboard.stripe.com → Developers → API Keys |
| NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY | Same as above, publishable key |
| STRIPE_WEBHOOK_SECRET | Stripe → Webhooks → add endpoint → your vercel URL + /api/stripe/checkout |
| NEXT_PUBLIC_APP_URL | Your Vercel deployment URL |

## Step 3: Redeploy
After adding all environment variables, go to Vercel → Deployments → Redeploy latest.

## Step 4: Test
1. Visit your deployment URL
2. Sign up for an account
3. Complete factory setup
4. Test the customer widget at /widget/[your-factory-id]

## API Keys You Need
- Anthropic: console.anthropic.com (powers AI deduce, image analysis, quote generation)
- Supabase: supabase.com (database + auth + file storage)
- Stripe: stripe.com (consultation fee payments — optional for MVP)
