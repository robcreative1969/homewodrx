import type { NextRequest } from "next/server";
import { searchOtherLists } from "@/lib/listSearch";

/** Matches from the other library lists, asked for only when a list's own search finds nothing. */
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").slice(0, 80);
  const from = req.nextUrl.searchParams.get("from") ?? "";
  const lists = await searchOtherLists(q, from);
  return Response.json({ lists }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
