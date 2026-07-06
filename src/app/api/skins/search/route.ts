import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (query.length < 2) {
    return NextResponse.json({ items: [] });
  }

  const items = await db.skinCatalog.findMany({
    where: {
      OR: [
        { marketHashName: { contains: query } },
        { weapon: { contains: query } },
        { skinName: { contains: query } },
      ],
    },
    take: 30,
    orderBy: { marketHashName: "asc" },
  });

  return NextResponse.json({ items });
}
