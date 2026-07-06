import { NextResponse } from "next/server";
import { requireSession, UnauthorizedError } from "@/lib/session";
import { getUserInventory } from "@/lib/inventory-service";
import { SteamInventoryError } from "@/lib/steam";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const forceRefresh = new URL(request.url).searchParams.get("refresh") === "1";
    const result = await getUserInventory(session.userId, session.steamId64, { forceRefresh });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof SteamInventoryError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: 502 });
    }
    throw error;
  }
}
