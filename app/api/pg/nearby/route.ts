import { NextResponse } from "next/server";
import { pgPool } from "@/lib/pg";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const lat = Number(searchParams.get("lat"));
    const lng = Number(searchParams.get("lng"));
    const km  = Number(searchParams.get("km") || "5"); // default 5 km

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return NextResponse.json({ error: "lat & lng required" }, { status: 400 });
    }

    // distance in meters; ST_DWithin for range, ST_Distance for ordering
    const sql = `
      SELECT id, username, content, image_url,
             ST_AsText(ST_Transform(geom::geometry, 4326)) AS wkt,
             ST_Distance(geom, ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography) AS meters
      FROM posts_pg
      WHERE geom IS NOT NULL
        AND ST_DWithin(geom, ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography, $3 * 1000)
      ORDER BY meters ASC
      LIMIT 50;
    `;
    const { rows } = await pgPool.query(sql, [lat, lng, km]);
    return NextResponse.json({ count: rows.length, rows });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error(e);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
