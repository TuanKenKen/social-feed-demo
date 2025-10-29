"use client";
import { useEffect, useState } from "react";

type Row = {
  id: string;
  username: string;
  content: string;
  image_url?: string | null;
  wkt?: string | null;
  meters?: number | null;
};

export default function AdminPage() {
  const [nearby, setNearby] = useState<Row[]>([]);
  const [lat, setLat] = useState<number>(10.776889); //HCM center approximate
  const [lng, setLng] = useState<number>(106.700806);
  const [km,  setKm]  = useState<number>(50);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/pg/nearby?lat=${lat}&lng=${lng}&km=${km}`);
        const data: { rows?: Row[] } = await res.json();
        if (!cancelled) setNearby(data.rows ?? []);
      } catch {
        if (!cancelled) setNearby([]);
      }
    })();
    return () => { cancelled = true; };
  }, [lat, lng, km]); // re-run when inputs change

  return (
    <main className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">PostgreSQL + PostGIS Admin (Demo)</h1>

      <div className="flex gap-2 mb-4">
        <input className="border p-2 w-40" value={lat} onChange={e=>setLat(Number(e.target.value))} />
        <input className="border p-2 w-40" value={lng} onChange={e=>setLng(Number(e.target.value))} />
        <input className="border p-2 w-24" value={km}  onChange={e=>setKm(Number(e.target.value))} />
        {/* If you still want a manual refresh button: */}
        <button className="border px-3 py-2" onClick={() => { /* trigger by tweaking state or refetch pattern */ }}>
          Search nearby
        </button>
      </div>

      <ul className="space-y-3">
        {nearby.map((r) => (
          <li key={r.id} className="border rounded p-3">
            <div className="text-sm text-gray-600">{r.id}</div>
            <div className="font-semibold">@{r.username}</div>
            <div>{r.content}</div>
            {r.image_url && <div className="text-xs text-gray-500">img: {r.image_url}</div>}
            {r.wkt && <div className="text-xs">geom: {r.wkt}</div>}
            {typeof r.meters === "number" && <div className="text-xs">distance: {r.meters.toFixed(1)} m</div>}
          </li>
        ))}
      </ul>
    </main>
  );
}
