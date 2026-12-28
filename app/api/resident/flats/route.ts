import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

// Public list of flat numbers for the sign-in picker. Returns numbers only.
export async function GET() {
  const { data, error } = await supabaseAdmin().from('flats').select('flat_no,status').order('flat_no')
  if (error) return NextResponse.json({ flats: [] }, { status: 200 })
  const flats = (data || []).filter(f => String(f.status || 'active') === 'active').map(f => String(f.flat_no))
  return NextResponse.json({ flats }, { headers: { 'Cache-Control': 'public, max-age=300' } })
}
