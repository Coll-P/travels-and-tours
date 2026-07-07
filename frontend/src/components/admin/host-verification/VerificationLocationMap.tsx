'use client'

import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { getMapboxToken, mapboxEnabled } from '@/lib/mapbox'
import type mapboxgl from 'mapbox-gl'

import 'mapbox-gl/dist/mapbox-gl.css'

interface VerificationLocationMapProps {
  latitude: number | null
  longitude: number | null
  label: string
  editable?: boolean
  onLocationChange?: (latitude: number, longitude: number) => void
}

export function VerificationLocationMap({
  latitude,
  longitude,
  label,
  editable = false,
  onLocationChange,
}: VerificationLocationMapProps) {
  const { t } = useTranslation()
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const markerRef = useRef<mapboxgl.Marker | null>(null)

  useEffect(() => {
    if (!mapboxEnabled() || latitude == null || longitude == null || !containerRef.current) return

    let cancelled = false

    void import('mapbox-gl').then((mapboxModule) => {
      if (cancelled || !containerRef.current) return

      const mapbox = mapboxModule.default
      mapbox.accessToken = getMapboxToken()!

      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        markerRef.current = null
      }

      const map = new mapbox.Map({
        container: containerRef.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: [longitude, latitude],
        zoom: 12,
      })

      const marker = new mapbox.Marker({ draggable: editable })
        .setLngLat([longitude, latitude])
        .addTo(map)

      if (editable && onLocationChange) {
        marker.on('dragend', () => {
          const lngLat = marker.getLngLat()
          onLocationChange(lngLat.lat, lngLat.lng)
        })
      }

      mapRef.current = map
      markerRef.current = marker
    })

    return () => {
      cancelled = true
      mapRef.current?.remove()
      mapRef.current = null
      markerRef.current = null
    }
  }, [latitude, longitude, editable, onLocationChange])

  if (latitude == null || longitude == null) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
        {t('admin.hostVerification.noMapPin')}
      </div>
    )
  }

  if (!mapboxEnabled()) {
    const delta = 0.04
    const bbox = [longitude - delta, latitude - delta, longitude + delta, latitude + delta].join(',')
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <iframe
          title={label}
          className="aspect-[16/10] w-full border-0"
          loading="lazy"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude}%2C${longitude}`}
        />
        <p className="bg-slate-50 px-3 py-2 text-xs text-slate-500">
          {t('admin.hostVerification.mapboxHint')}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div ref={containerRef} className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200" />
      {editable ? (
        <p className="text-xs text-slate-500">{t('admin.hostVerification.dragPinHint')}</p>
      ) : null}
    </div>
  )
}
