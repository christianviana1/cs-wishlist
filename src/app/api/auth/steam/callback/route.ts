import { NextRequest, NextResponse } from "next/server";
import { verifySteamCallback } from "@/lib/steam-auth";
import { getPlayerSummary } from "@/lib/steam";
import { createSessionToken, sessionCookieOptions, SESSION_COOKIE_NAME } from "@/lib/session";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  const appUrl = process.env.APP_URL!.replace(/\/$/, "");

  let steamId64: string | null;
  try {
    steamId64 = await verifySteamCallback(request.url);
  } catch {
    return NextResponse.redirect(`${appUrl}/login?error=auth_failed`);
  }

  if (!steamId64) {
    return NextResponse.redirect(`${appUrl}/login?error=auth_failed`);
  }

  const profile = await getPlayerSummary(steamId64);

  const user = await db.user.upsert({
    where: { steamId64 },
    create: { steamId64, personaName: profile.personaName, avatarUrl: profile.avatarUrl },
    update: { personaName: profile.personaName, avatarUrl: profile.avatarUrl },
  });

  const token = await createSessionToken({ userId: user.id, steamId64: user.steamId64 });

  const response = NextResponse.redirect(`${appUrl}/inventory`);
  response.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions);
  return response;
}
