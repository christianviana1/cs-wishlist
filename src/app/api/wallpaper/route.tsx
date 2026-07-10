import { ImageResponse } from "next/og";
import { steamEconImageUrl } from "@/lib/steam";

const ALLOWED_IMAGE_HOST_SUFFIX = ".steamstatic.com";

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

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const image = params.get("image") ?? "";
  const name = params.get("name") ?? "CS Wishlist";
  const color = params.get("color") ?? "#66c0f4";
  const size = params.get("size") ?? "portrait";

  if (!isAllowedImageUrl(image)) {
    return new Response("Invalid image URL", { status: 400 });
  }
  if (!(size in SIZE_PRESETS)) {
    return new Response("Invalid size", { status: 400 });
  }

  const { width, height } = SIZE_PRESETS[size as SizePreset];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: `radial-gradient(circle at 50% 42%, ${color}55, #0e141b 70%)`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={steamEconImageUrl(image, "512x512")}
          alt=""
          width={Math.round(width * 0.55)}
          height={Math.round(width * 0.55)}
          style={{ objectFit: "contain" }}
        />
        <div
          style={{
            marginTop: 32,
            fontSize: Math.round(width * 0.032),
            fontWeight: 700,
            color: "#ffffff",
            textAlign: "center",
            padding: "0 48px",
          }}
        >
          {displayName(name)}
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
