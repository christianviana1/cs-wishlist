import { NextResponse } from "next/server";
import { getSteamLoginRedirectUrl } from "@/lib/steam-auth";

export async function GET() {
  const redirectUrl = await getSteamLoginRedirectUrl();
  return NextResponse.redirect(redirectUrl);
}
