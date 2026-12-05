"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Link from "next/link";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowUpRight, Calendar, MapPin, X } from "lucide-react";
import type { Category, Community, CommunityEvent } from "@/domain/types";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

const DISTRICT_COORDS: Record<string, [number, number]> = {
  "Pekanbaru Kota": [0.5235, 101.4472],
  "Senapelan": [0.5355, 101.4385],
  "Sukajadi": [0.5145, 101.4355],
  "Sail": [0.5125, 101.4585],
  "Lima Puluh": [0.5315, 101.4615],
  "Payung Sekaki": [0.5065, 101.4165],
  "Marpoyan Damai": [0.4785, 101.4425],
  "Bukit Raya": [0.4835, 101.4655],
  "Tuah Madani": [0.4685, 101.3915],
  "Rumbai": [0.5625, 101.4365],
  "Tenayan Raya": [0.5045, 101.5085],
};

function createTeardropIcon(
  accentHex: string,
  iconName: string | undefined,
  isSelected: boolean,
  staggerIndex: number
) {
  const size = isSelected ? 46 : 38;
  const ring = isSelected
    ? `box-shadow: 0 0 0 4px rgba(255,255,255,0.96), 0 10px 22px rgba(7,26,60,0.38);`
    : `box-shadow: 0 6px 14px rgba(7,26,60,0.28);`;
  const delayMs = Math.min(staggerIndex * 45, 360);

  // Render the exact <CategoryIcon /> component used across BlocoreX
  const iconSvg = renderToStaticMarkup(
    <CategoryIcon
      name={iconName || "Users"}
      className={isSelected ? "w-[19px] h-[19px]" : "w-4 h-4"}
    />
  );

  const html = `
    <div style="
      width: ${size}px;
      height: ${size}px;
      background: ${accentHex};
      color: #FFFFFF;
      border: 2.5px solid #FFFFFF;
      border-radius: 50% 50% 50% 6px;
      transform: rotate(-45deg);
      display: flex;
      align-items: center;
      justify-content: center;
      animation: blocorexPinPop 0.42s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both;
      transition: width 0.2s ease, height 0.2s ease, box-shadow 0.2s ease;
      ${ring}
    ">
      <span style="transform: rotate(45deg); display: inline-flex; align-items: center; justify-content: center; color: #FFFFFF;">
        ${iconSvg}
      </span>
    </div>
  `;

  return L.divIcon({
    html,
    className: "blocorex-teardrop-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size * 0.92],
  });
}

export interface PekanbaruCommunityMapProps {
  communities: Community[];
  categories: Category[];
  events: CommunityEvent[];
}

export const PekanbaruCommunityMap: React.FC<PekanbaruCommunityMapProps> = ({
  communities,
  categories,
  events,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(() => communities[0]?.id ?? null);

  const mappedItems = useMemo(() => {
    const usedCoords = new Map<string, number>();
    return communities.map((comm) => {
      let lat = comm.lat;
      let lng = comm.lng;

      if (Math.abs(lat - 0.51) < 0.0005 && Math.abs(lng - 101.45) < 0.0005) {
        const dCoord = DISTRICT_COORDS[comm.district];
        if (dCoord) {
          [lat, lng] = dCoord;
        }
      }

      const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
      const dupIndex = usedCoords.get(key) || 0;
      usedCoords.set(key, dupIndex + 1);
      if (dupIndex > 0) {
        const angle = dupIndex * 2.1;
        lat += Math.sin(angle) * 0.0045;
        lng += Math.cos(angle) * 0.0045;
      }

      const catObj = categories.find((c) => c.slug === comm.categorySlug);
      const accentHex = catObj?.accentHex || "#0B63F6";
      const tintHex = catObj?.tintHex || "#EFF6FF";
      const eventCount = events.filter((ev) => ev.communityId === comm.id).length;

      return {
        comm,
        lat,
        lng,
        catObj,
        accentHex,
        tintHex,
        eventCount,
      };
    });
  }, [communities, categories, events]);

  useEffect(() => {
    if (communities.length === 0) {
      setSelectedId(null);
      return;
    }
    if (selectedId && !communities.some((c) => c.id === selectedId)) {
      setSelectedId(communities[0].id);
    }
  }, [communities, selectedId]);

  const activeItem = useMemo(
    () => mappedItems.find((item) => item.comm.id === selectedId) ?? null,
    [mappedItems, selectedId]
  );

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [0.514, 101.434],
      zoom: 13,
      zoomControl: false,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);

    L.control.zoom({ position: "bottomright" }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = markersGroup;

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            map.invalidateSize({ pan: false });
          })
        : null;
    if (ro && mapContainerRef.current) {
      ro.observe(mapContainerRef.current);
    }

    return () => {
      if (ro) ro.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = markersLayerRef.current;
    if (!map || !group) return;

    group.clearLayers();

    mappedItems.forEach((item, idx) => {
      const isSelected = item.comm.id === selectedId;
      const marker = L.marker([item.lat, item.lng], {
        icon: createTeardropIcon(item.accentHex, item.catObj?.iconName, isSelected, idx),
        zIndexOffset: isSelected ? 1000 : 0,
      });

      marker.on("click", () => {
        setSelectedId(item.comm.id);
        const isWide = window.innerWidth >= 640;
        map.panTo([item.lat, isWide ? item.lng - 0.014 : item.lng], {
          animate: true,
          duration: 0.45,
        });
      });

      marker.addTo(group);
    });
  }, [mappedItems, selectedId]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || mappedItems.length === 0) return;

    if (mappedItems.length === 1) {
      const only = mappedItems[0];
      const isWide = window.innerWidth >= 640;
      map.setView([only.lat, isWide ? only.lng - 0.014 : only.lng], 14, { animate: true });
      return;
    }

    const bounds = L.latLngBounds(mappedItems.map((m) => [m.lat, m.lng] as [number, number]));
    map.fitBounds(bounds, {
      paddingTopLeft: [window.innerWidth >= 640 ? 360 : 30, 45],
      paddingBottomRight: [50, 45],
      maxZoom: 14,
      animate: true,
    });
  }, [mappedItems]);

  return (
    <div className="relative w-full h-full bg-[#E8EEF6]">
      <style>{`
        @keyframes blocorexPinPop {
          0% {
            opacity: 0;
            transform: rotate(-45deg) translateY(-12px) scale(0.35);
          }
          100% {
            opacity: 1;
            transform: rotate(-45deg) translateY(0) scale(1);
          }
        }
        .blocorex-teardrop-pin {
          background: transparent !important;
          border: none !important;
        }
        .leaflet-control-attribution {
          font-size: 10px !important;
          background: rgba(255, 255, 255, 0.78) !important;
          backdrop-filter: blur(4px);
          border-radius: 8px 0 0 0;
          padding: 2px 8px !important;
        }
      `}</style>

      {/* Peta Jalan OpenStreetMap Kota Pekanbaru */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Badge Kanan Atas: Pekanbaru (X Komunitas) */}
      <div className="absolute top-4 right-4 z-[500] pointer-events-none">
        <div className="px-4 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[var(--line-200)] shadow-sm text-xs font-semibold text-[var(--brand-950)]">
          Pekanbaru ({communities.length} Komunitas)
        </div>
      </div>

      {/* Kartu Detail Komunitas Mengambang di Sisi Kiri */}
      {activeItem && (
        <div className="absolute left-3.5 right-3.5 bottom-3.5 sm:bottom-auto sm:right-auto sm:left-5 sm:top-1/2 sm:-translate-y-1/2 sm:w-[348px] z-[500] bg-white rounded-2xl border border-[var(--line-200)] shadow-xl overflow-hidden">
          <div className="relative h-28 sm:h-32 overflow-hidden bg-[var(--bg-muted)]">
            <img
              src={activeItem.comm.coverUrl}
              alt={activeItem.comm.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />

            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Tutup kartu pratinjau"
              className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/40 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <span
              className="absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold text-white shadow-xs"
              style={{ backgroundColor: activeItem.accentHex }}
            >
              <CategoryIcon
                name={activeItem.catObj?.iconName || "Users"}
                className="w-3.5 h-3.5"
              />
              <span>{activeItem.comm.categoryName}</span>
            </span>
          </div>

          <div className="p-4">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-[var(--line-200)]"
                style={{
                  backgroundColor: activeItem.tintHex,
                  color: activeItem.accentHex,
                }}
              >
                <CategoryIcon
                  name={activeItem.catObj?.iconName || "Users"}
                  className="w-5 h-5"
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-bold text-base text-[var(--brand-950)] leading-snug truncate">
                  {activeItem.comm.name}
                </h3>
                <div className="flex items-center gap-1 text-xs text-[var(--ink-500)] mt-0.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-[var(--ink-400)] shrink-0" />
                  <span className="truncate">Kec. {activeItem.comm.district}</span>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs text-[var(--ink-700)] leading-relaxed line-clamp-2">
              {activeItem.comm.tagline}
            </p>

            <div className="mt-4 pt-3 border-t border-[var(--line-200)] flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-500)]">
                <Calendar className="w-3.5 h-3.5 text-[var(--brand-600)]" />
                <span>{activeItem.eventCount} Event Digelar</span>
              </span>

              <Link
                href={`/komunitas/${activeItem.comm.slug}`}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-xs font-semibold transition-colors shadow-2xs"
              >
                <span>Masuk Profil</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PekanbaruCommunityMap;
