"use client";

import React, { useEffect, useRef } from "react";
import type LType from "leaflet";
import "leaflet/dist/leaflet.css";
import { cn } from "@/lib/utils";

const PEKANBARU_CENTER: [number, number] = [0.5071, 101.4478];

export interface LocationMapPickerProps {
  lat: number;
  lng: number;
  interactive?: boolean;
  onChange?: (lat: number, lng: number) => void;
  label?: string;
  heightClass?: string;
  className?: string;
}

function makePinHtml(label?: string): string {
  const safeLabel = label
    ? `<div style="margin-top:4px;padding:2px 8px;border-radius:9999px;background:rgba(255,255,255,0.96);border:1px solid #DBEAFE;color:#0F172A;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 2px 8px rgba(15,23,42,0.12);">${label.replace(/</g, "&lt;")}</div>`
    : "";
  return `
    <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);pointer-events:none;">
      <div style="width:30px;height:30px;border-radius:50% 50% 50% 0;background:#0B63F6;border:2.5px solid #FFFFFF;transform:rotate(-45deg);box-shadow:0 4px 12px rgba(11,99,246,0.35);display:flex;align-items:center;justify-content:center;">
        <div style="width:9px;height:9px;border-radius:9999px;background:#FFFFFF;transform:rotate(45deg);"></div>
      </div>
      ${safeLabel}
    </div>
  `;
}

export const LocationMapPicker: React.FC<LocationMapPickerProps> = ({
  lat,
  lng,
  interactive = true,
  onChange,
  label,
  heightClass = "h-56",
  className,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const markerRef = useRef<LType.Marker | null>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const safeLat = Number.isFinite(lat) ? lat : PEKANBARU_CENTER[0];
  const safeLng = Number.isFinite(lng) ? lng : PEKANBARU_CENTER[1];

  useEffect(() => {
    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;

    async function initMap() {
      const container = containerRef.current;
      if (!container || mapRef.current) return;

      const L = (await import("leaflet")).default;
      if (disposed || !containerRef.current) return;

      const map = L.map(container, {
        center: [safeLat, safeLng],
        zoom: 13,
        zoomControl: true,
        attributionControl: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(map);

      const icon = L.divIcon({
        className: "blocorex-pin-icon",
        html: makePinHtml(label),
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([safeLat, safeLng], {
        icon,
        draggable: interactive,
      }).addTo(map);

      if (interactive) {
        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          onChangeRef.current?.(Number(pos.lat.toFixed(5)), Number(pos.lng.toFixed(5)));
        });

        map.on("click", (ev: LType.LeafletMouseEvent) => {
          const nextLat = Number(ev.latlng.lat.toFixed(5));
          const nextLng = Number(ev.latlng.lng.toFixed(5));
          marker.setLatLng([nextLat, nextLng]);
          onChangeRef.current?.(nextLat, nextLng);
        });
      }

      mapRef.current = map;
      markerRef.current = marker;

      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize();
      });
      resizeObserver.observe(container);
      window.setTimeout(() => map.invalidateSize(), 180);
    }

    initMap();

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive]);

  // Sinkronkan posisi pin jika koordinat berubah dari input angka / pindah komunitas
  useEffect(() => {
    const marker = markerRef.current;
    const map = mapRef.current;
    if (!marker || !map) return;
    const cur = marker.getLatLng();
    if (Math.abs(cur.lat - safeLat) > 0.00001 || Math.abs(cur.lng - safeLng) > 0.00001) {
      marker.setLatLng([safeLat, safeLng]);
      map.panTo([safeLat, safeLng], { animate: true, duration: 0.35 });
    }
  }, [safeLat, safeLng]);

  return (
    <div
      className={cn(
        "relative w-full rounded-2xl overflow-hidden border border-[var(--line-200)] bg-[#DCEBFF]",
        heightClass,
        className
      )}
    >
      <div ref={containerRef} className="w-full h-full z-0" />
      {interactive && (
        <div className="pointer-events-none absolute top-2.5 right-2.5 z-[400] px-2.5 py-1 rounded-full bg-white/95 border border-[var(--line-200)] text-[11px] font-semibold text-[var(--brand-950)] shadow-2xs">
          Klik peta atau geser pin
        </div>
      )}
    </div>
  );
};
