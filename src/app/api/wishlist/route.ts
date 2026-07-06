import { NextResponse } from "next/server";
import { requireSession, UnauthorizedError } from "@/lib/session";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";

export async function GET() {
  try {
    const session = await requireSession();
    const items = await db.wishlistItem.findMany({
      where: { userId: session.userId },
      include: { skinCatalog: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ items });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    throw error;
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const body = await request.json();
    const skinCatalogId = body?.skinCatalogId;
    const note = typeof body?.note === "string" ? body.note : null;

    if (typeof skinCatalogId !== "string" || !skinCatalogId) {
      return NextResponse.json({ error: "skinCatalogId is required" }, { status: 400 });
    }

    const item = await db.wishlistItem.create({
      data: { userId: session.userId, skinCatalogId, note },
      include: { skinCatalog: true },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "This skin is already in your wishlist" }, { status: 409 });
    }
    throw error;
  }
}
