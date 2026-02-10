"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import { useCitySelection } from "@/lib/use-city-selection";

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

type EventPoint = {
  id: string;
  slug: string;
  title: string;
  venue: { name: string; lat: number; lng: number };
};

export function MapView() {
  const { cities, cityId, setCityId } = useCitySelection();
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemsRef = useRef<EventPoint[]>([]);
  const [preview, setPreview] = useState<EventPoint | null>(null);
  const [q, setQ] = useState("");
  const hasToken = useMemo(() => Boolean(process.env.NEXT_PUBLIC_MAPBOX_TOKEN), []);

  useEffect(() => {
    if (!hasToken || !containerRef.current || mapRef.current) return;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/light-v11",
      center: [49.1064, 55.7961],
      zoom: 11
    });

    map.on("load", () => {
      map.addSource("events", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        cluster: true,
        clusterRadius: 42
      });

      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "events",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#104a3e",
          "circle-radius": ["step", ["get", "point_count"], 16, 10, 20, 30, 26],
          "circle-opacity": 0.9
        }
      });

      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "events",
        filter: ["has", "point_count"],
        layout: { "text-field": "{point_count_abbreviated}", "text-size": 12 },
        paint: { "text-color": "#fff" }
      });

      map.addLayer({
        id: "unclustered",
        type: "circle",
        source: "events",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": "#f97316",
          "circle-radius": 7,
          "circle-stroke-width": 3,
          "circle-stroke-color": "#ffffff"
        }
      });

      map.on("click", "unclustered", (e) => {
        const id = String(e.features?.[0]?.properties?.id ?? "");
        const event = itemsRef.current.find((it) => it.id === id);
        if (event) setPreview(event);
      });
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [hasToken]);

  useEffect(() => {
    if (!hasToken) return;
    const map = mapRef.current;
    if (!map) return;

    const fetchByBounds = () => {
      const bounds = map.getBounds();
      if (!bounds) return;

      const params = new URLSearchParams();
      params.set("bbox", [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()].join(","));
      params.set("limit", "80");
      if (cityId) params.set("cityId", cityId);
      if (q.trim()) params.set("q", q.trim());

      fetch(`/api/events?${params.toString()}`)
        .then((r) => r.json())
        .then((data: { items?: EventPoint[] }) => {
          const nextItems = data.items ?? [];
          itemsRef.current = nextItems;

          const source = map.getSource("events") as mapboxgl.GeoJSONSource | undefined;
          if (!source) return;
          source.setData({
            type: "FeatureCollection",
            features: nextItems.map((it) => ({
              type: "Feature",
              geometry: { type: "Point", coordinates: [it.venue.lng, it.venue.lat] },
              properties: { id: it.id }
            }))
          });
        });
    };

    fetchByBounds();
    map.on("moveend", fetchByBounds);
    return () => {
      map.off("moveend", fetchByBounds);
    };
  }, [cityId, hasToken, q]);

  if (!hasToken) {
    return <p className="rounded-3xl border border-stone-200 bg-white p-6 text-sm text-stone-600">Добавьте `NEXT_PUBLIC_MAPBOX_TOKEN` в `.env` для отображения карты.</p>;
  }

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-sm">
      <div className="absolute left-4 right-4 top-4 z-10 grid grid-cols-1 gap-2 md:right-auto md:w-[420px]">
        <select value={cityId} onChange={(e) => setCityId(e.target.value)} className="rounded-2xl border border-stone-200 bg-white/95 px-4 py-3 text-sm font-medium shadow-sm backdrop-blur">
          {cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white/95 px-4 py-3 text-sm shadow-sm backdrop-blur">
          <Search size={16} className="text-stone-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск на карте" className="w-full bg-transparent outline-none" />
        </label>
      </div>

      <div ref={containerRef} className="h-[72vh] min-h-[520px] w-full" />

      {preview ? (
        <div className="absolute bottom-5 left-4 right-4 rounded-3xl border border-stone-200 bg-white p-4 shadow-xl md:left-auto md:right-6 md:w-[360px]">
          <p className="text-sm font-bold text-emerald-950">{preview.title}</p>
          <p className="mt-1 text-xs text-stone-500">{preview.venue.name}</p>
          <Link href={`/events/${preview.slug}`} className="mt-3 inline-flex items-center rounded-xl bg-emerald-900 px-3 py-2 text-xs font-semibold text-white">
            Открыть событие
          </Link>
        </div>
      ) : null}
    </div>
  );
}
