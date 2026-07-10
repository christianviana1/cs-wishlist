import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { steamEconImageUrl } from "@/lib/steam";

const ALLOWED_IMAGE_HOST_SUFFIX = ".steamstatic.com";
// Sampled directly from the brand's reference wallpaper mockups (flat, no gradient).
const BACKGROUND_COLOR = "#171d25";
const LOGO_ASPECT_RATIO = 408 / 612; // public/brand/ctap-logo.png is 612x408

const SIZE_PRESETS = {
  portrait: { width: 1080, height: 1920 },
  landscape: { width: 1920, height: 1080 },
  square: { width: 1080, height: 1080 },
} as const;

type SizePreset = keyof typeof SIZE_PRESETS;

function isAllowedImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.endsWith(ALLOWED_IMAGE_HOST_SUFFIX);
  } catch {
    return false;
  }
}

/**
 * The default font satori (next/og) renders with doesn't include the "★"
 * glyph CS2 uses to prefix knives/gloves, so it shows up as a tofu box.
 * Strip it here rather than loading a custom font just for one symbol.
 */
function displayName(value: string): string {
  return value.replace(/^★\s*/, "");
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "skin"
  );
}

let cachedLogoDataUrl: string | null = null;
async function getLogoDataUrl(): Promise<string> {
  if (!cachedLogoDataUrl) {
    const buffer = await readFile(path.join(process.cwd(), "public", "brand", "ctap-logo.png"));
    cachedLogoDataUrl = `data:image/png;base64,${buffer.toString("base64")}`;
  }
  return cachedLogoDataUrl;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const image = params.get("image") ?? "";
  const name = params.get("name") ?? "CS Wishlist";
  const size = params.get("size") ?? "portrait";

  if (!isAllowedImageUrl(image)) {
    return new Response("Invalid image URL", { status: 400 });
  }
  if (!(size in SIZE_PRESETS)) {
    return new Response("Invalid size", { status: 400 });
  }

  const { width, height } = SIZE_PRESETS[size as SizePreset];
  const logoDataUrl = await getLogoDataUrl();

  const unit = Math.min(width, height);
  const padding = Math.round(unit * 0.045);
  const logoHeight = Math.round(unit * 0.11);
  const logoWidth = Math.round(logoHeight / LOGO_ASPECT_RATIO);
  const fontSize = Math.round(unit * 0.05);
  const bottomBarHeight = logoHeight + padding;
  const imageBoxSize = Math.min(width - padding * 2, height - bottomBarHeight - padding);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: BACKGROUND_COLOR,
        }}
      >
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={steamEconImageUrl(image, "512x512")}
            alt=""
            width={imageBoxSize}
            height={imageBoxSize}
            style={{ objectFit: "contain" }}
          />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            padding: `0 ${padding}px ${padding}px ${padding}px`,
          }}
        >
          <div style={{ fontSize, fontWeight: 700, color: "#ffffff" }}>{displayName(name)}</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoDataUrl} alt="" width={logoWidth} height={logoHeight} />
        </div>
      </div>
    ),
    {
      width,
      height,
      headers: {
        "Content-Disposition": `attachment; filename="${slugify(name)}.png"`,
      },
    },
  );
}
