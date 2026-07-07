'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import type { RouteStop } from '@/types/content'
import { getMapboxToken, mapboxEnabled } from '@/lib/mapbox'
import { TANZANIA_MAP_CENTER } from '@/lib/safaris'
import type { SafariDestinationPin } from '@/lib/safaris'

import 'mapbox-gl/dist/mapbox-gl.css'

export interface MapPin {
  lng: number
  lat: number
  label: string
  href?: string
}

interface SafariMapProps {
  mode: 'destinations' | 'route'
  destinationPins?: SafariDestinationPin[]
  routeStops?: RouteStop[]
  center?: { lng: number; lat: number }
  zoom?: number
  className?: string
}

function SafariMapFallback({
  mode,
  destinationPins = [],
  routeStops = [],
  className = '',
}: SafariMapProps) {
  const pins: MapPin[] =
    mode === 'destinations'
      ? destinationPins.map((pin) => ({
          lng: pin.lng,
          lat: pin.lat,
          label: pin.label,
          href: `/safaris/${pin.slug}`,
        }))
      : routeStops.map((stop) => ({
          lng: stop.lng,
          lat: stop.lat,
          label: stop.label,
        }))

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-cynophel-navy/10 bg-cynophel-navy sm:rounded-3xl ${className}`}
    >
      <img
        src="https://images.unsplash.com/photo-1516422366347-7bbf1d883e33?w=1600&q=80"
        alt=""
        className="h-full min-h-[280px] w-full object-cover opacity-60"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-cynophel-navy/90 via-cynophel-navy/30 to-transparent" />
      <div className="absolute inset-0 flex flex-wrap items-end gap-2 p-4 sm:p-6">
        {pins.map((pin) =>
          pin.href ? (
            <Link
              key={pin.label}
              href={pin.href}
              className="rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-cynophel-navy shadow hover:bg-cynophel-green/20"
            >
              📍 {pin.label}
            </Link>
          ) : (
            <span
              key={pin.label}
              className="rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-cynophel-navy shadow"
            >
              📍 {pin.label}
            </span>
          ),
        )}
      </div>
      {!mapboxEnabled() ? (
        <p className="absolute right-3 top-3 rounded-full bg-black/50 px-3 py-1 text-[10px] font-medium text-white/80">
          Add NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN for interactive map
        </p>
      ) : null}
    </div>
  )
}

export function SafariMap({
  mode,
  destinationPins = [],
  routeStops = [],
  center,
  zoom,
  className = '',
}: SafariMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const token = getMapboxToken()

  useEffect(() => {
    if (!token || !containerRef.current) return

    let map: import('mapbox-gl').Map | undefined
    let cancelled = false

    void import('mapbox-gl').then((mapbox) => {
      if (cancelled || !containerRef.current) return

      mapbox.default.accessToken = token

      const defaultCenter =
        center ??
        (mode === 'route' && routeStops[0]
          ? { lng: routeStops[0].lng, lat: routeStops[0].lat }
          : { lng: TANZANIA_MAP_CENTER.lng, lat: TANZANIA_MAP_CENTER.lat })

      map = new mapbox.default.Map({
        container: containerRef.current,
        style: 'mapbox://styles/mapbox/outdoors-v12',
        center: [defaultCenter.lng, defaultCenter.lat],
        zoom: zoom ?? (mode === 'destinations' ? TANZANIA_MAP_CENTER.zoom : 8),
        attributionControl: true,
      })

      map.addControl(new mapbox.default.NavigationControl({ showCompass: false }), 'top-right')

      map.on('load', () => {
        if (!map) return

        const pins: MapPin[] =
          mode === 'destinations'
            ? destinationPins.map((pin) => ({
                lng: pin.lng,
                lat: pin.lat,
                label: pin.label,
                href: `/safaris/${pin.slug}`,
              }))
            : routeStops.map((stop) => ({
                lng: stop.lng,
                lat: stop.lat,
                label: stop.label,
              }))

        pins.forEach((pin) => {
          const el = document.createElement('div')
          el.className =
            'flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-cynophel-green-dark text-xs font-bold text-white shadow-lg'
          el.textContent = '📍'

          const marker = new mapbox.default.Marker({ element: el })
            .setLngLat([pin.lng, pin.lat])
            .setPopup(
              new mapbox.default.Popup({ offset: 16 }).setHTML(
                pin.href
                  ? `<a href="${pin.href}" style="font-weight:600;color:#0f2744">${pin.label}</a>`
                  : `<strong>${pin.label}</strong>`,
              ),
            )
            .addTo(map!)

          if (mode === 'destinations' && pin.href) {
            el.style.cursor = 'pointer'
            el.addEventListener('click', () => {
              window.location.href = pin.href!
            })
          }

          void marker
        })

        if (mode === 'route' && routeStops.length > 1) {
          const coordinates = routeStops.map((stop) => [stop.lng, stop.lat])

          map.addSource('route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: { type: 'LineString', coordinates },
            },
          })

          map.addLayer({
            id: 'route-line',
            type: 'line',
            source: 'route',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: { 'line-color': '#2d6a4f', 'line-width': 4, 'line-opacity': 0.85 },
          })

          const bounds = new mapbox.default.LngLatBounds()
          routeStops.forEach((stop) => bounds.extend([stop.lng, stop.lat]))
          map.fitBounds(bounds, { padding: 48, maxZoom: 10 })
        }
      })
    })

    return () => {
      cancelled = true
      map?.remove()
    }
  }, [token, mode, destinationPins, routeStops, center, zoom])

  if (!token) {
    return (
      <SafariMapFallback
        mode={mode}
        destinationPins={destinationPins}
        routeStops={routeStops}
        className={className}
      />
    )
  }

  return (
    <div
      ref={containerRef}
      className={`min-h-[280px] overflow-hidden rounded-2xl border border-cynophel-navy/10 shadow-sm sm:rounded-3xl ${className}`}
    />
  )
}
