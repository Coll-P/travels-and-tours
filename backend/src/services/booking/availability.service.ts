import { getSupabaseAdmin } from '../../lib/supabase.js'
import type { BookableResourceType } from '../../types/booking.js'

function parseDateOnly(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

function nightsBetween(start: string, end: string): number {
  const startMs = parseDateOnly(start).getTime()
  const endMs = parseDateOnly(end).getTime()
  const diff = Math.round((endMs - startMs) / (1000 * 60 * 60 * 24))
  return Math.max(diff, 1)
}

function datesOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  return startA <= endB && endA >= startB
}

export async function getBlockedDates(
  resourceType: BookableResourceType,
  resourceId: string,
  from: string,
  to: string,
): Promise<string[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.rpc('get_blocked_dates', {
    p_resource_type: resourceType,
    p_resource_id: resourceId,
    p_from: from,
    p_to: to,
  })

  if (error) throw error
  return (data ?? []).map((d: string) => String(d).slice(0, 10))
}

export async function isRangeAvailable(
  resourceType: BookableResourceType,
  resourceId: string,
  startDate: string,
  endDate: string,
): Promise<boolean> {
  const blocked = await getBlockedDates(resourceType, resourceId, startDate, endDate)
  if (blocked.length === 0) return true

  const start = parseDateOnly(startDate)
  const end = parseDateOnly(endDate)
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const key = d.toISOString().slice(0, 10)
    if (blocked.includes(key)) return false
  }
  return true
}

export async function createAdminBlock(input: {
  resourceType: BookableResourceType
  resourceId: string
  startDate: string
  endDate: string
  blockReason: 'maintenance' | 'admin_hold' | 'private'
  notes?: string
  createdBy: string
}) {
  const supabase = getSupabaseAdmin()

  const available = await isRangeAvailable(
    input.resourceType,
    input.resourceId,
    input.startDate,
    input.endDate,
  )
  if (!available) {
    throw new Error('Selected dates overlap an existing booking or block')
  }

  const { data, error } = await supabase
    .from('availability_blocks')
    .insert({
      resource_type: input.resourceType,
      resource_id: input.resourceId,
      start_date: input.startDate,
      end_date: input.endDate,
      block_reason: input.blockReason,
      notes: input.notes ?? null,
      created_by: input.createdBy,
    })
    .select('*')
    .single()

  if (error) throw error
  return data
}

export async function deleteAdminBlock(blockId: string) {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('availability_blocks').delete().eq('id', blockId)
  if (error) throw error
}

export interface AvailabilityBlockRow {
  id: string
  resource_type: string
  resource_id: string
  start_date: string
  end_date: string
  block_reason: string
  booking_id: string | null
  notes: string | null
  created_at: string
}

export async function listAvailabilityBlocks(
  resourceType: BookableResourceType,
  resourceId: string,
  from?: string,
  to?: string,
): Promise<AvailabilityBlockRow[]> {
  const supabase = getSupabaseAdmin()
  let query = supabase
    .from('availability_blocks')
    .select('*')
    .eq('resource_type', resourceType)
    .eq('resource_id', resourceId)
    .order('start_date', { ascending: true })

  if (from) query = query.gte('end_date', from)
  if (to) query = query.lte('start_date', to)

  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as AvailabilityBlockRow[]
}

export { nightsBetween, datesOverlap }
