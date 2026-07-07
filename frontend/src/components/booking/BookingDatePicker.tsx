'use client'

import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'

interface BookingDatePickerProps {
  resourceType: 'property' | 'package'
  resourceId: string
  startDate: string
  endDate: string
  onStartDateChange: (value: string) => void
  onEndDateChange: (value: string) => void
  onBlockedDatesChange?: (dates: string[]) => void
}

async function fetchBlockedDates(
  resourceType: string,
  resourceId: string,
  from: string,
  to: string,
): Promise<string[]> {
  try {
    const res = await apiFetch<{ blockedDates: string[] }>(
      `/api/v1/bookings/availability/${resourceType}/${resourceId}?from=${from}&to=${to}`,
    )
    return res.blockedDates ?? []
  } catch {
    if (!isSupabaseConfigured()) return []

    const { data, error } = await createClient().rpc('get_blocked_dates', {
      p_resource_type: resourceType,
      p_resource_id: resourceId,
      p_from: from,
      p_to: to,
    })

    if (error) return []
    return (data ?? []).map((d: string) => String(d).slice(0, 10))
  }
}

export function BookingDatePicker({
  resourceType,
  resourceId,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onBlockedDatesChange,
}: BookingDatePickerProps) {
  const today = new Date().toISOString().slice(0, 10)
  const horizon = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

  const { data: blockedDates = [] } = useQuery({
    queryKey: ['availability', resourceType, resourceId, today, horizon],
    queryFn: () => fetchBlockedDates(resourceType, resourceId, today, horizon),
    enabled: Boolean(resourceId),
  })

  const blocked = useMemo(() => new Set(blockedDates), [blockedDates])

  useEffect(() => {
    onBlockedDatesChange?.(blockedDates)
  }, [blockedDates, onBlockedDatesChange])

  const isBlocked = (date: string) => blocked.has(date)

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-cynophel-navy">Check-in / Start</span>
        <input
          type="date"
          min={today}
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
          className={`w-full rounded-xl border px-3 py-2 text-sm ${
            startDate && isBlocked(startDate)
              ? 'border-red-300 bg-red-50'
              : 'border-cynophel-navy/15'
          }`}
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-cynophel-navy">Check-out / End</span>
        <input
          type="date"
          min={startDate || today}
          value={endDate}
          onChange={(e) => onEndDateChange(e.target.value)}
          className={`w-full rounded-xl border px-3 py-2 text-sm ${
            endDate && isBlocked(endDate) ? 'border-red-300 bg-red-50' : 'border-cynophel-navy/15'
          }`}
        />
      </label>

      {blocked.size > 0 ? (
        <p className="sm:col-span-2 text-sm text-cynophel-muted">
          Dates marked below are already booked or blocked. Pick dates that are not in this list.
        </p>
      ) : null}

      {blocked.size > 0 ? (
        <div className="sm:col-span-2 flex flex-wrap gap-2">
          {[...blocked].slice(0, 12).map((date) => (
            <span
              key={date}
              className="rounded-full bg-cynophel-navy/10 px-3 py-1 text-xs font-medium text-cynophel-navy"
            >
              {date}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  )
}
