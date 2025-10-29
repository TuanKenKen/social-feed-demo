import { NextResponse } from "next/server";
import { pgPool } from "@/lib/pg";

export async function POST(req: Request) {
  try {
    const { id, username, content, imageURL, lat, lng } = await req.json();

    // Insert with or without geom
    const hasPoint = typeof lat === "number" && typeof lng === "number";
    const sql = hasPoint
      ? `INSERT INTO posts_pg (id, username, content, image_url, created_at, geom)
         VALUES ($1, $2, $3, $4, now(), ST_SetSRID(ST_MakePoint($6, $5), 4326)::geography)
         ON CONFLICT (id) DO NOTHING`
      : `INSERT INTO posts_pg (id, username, content, image_url, created_at)
         VALUES ($1, $2, $3, $4, now())
         ON CONFLICT (id) DO NOTHING`;

    const params = hasPoint
      ? [id, username, content, imageURL || null, lat, lng]
      : [id, username, content, imageURL || null];

    await pgPool.query(sql, params);
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error(e);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
