/**
 * One-off script to generate placeholder PWA app icons so the manifest has
 * real image files to point to. Replace public/icons/*.png with real
 * branding whenever it's ready — this is just enough to make the app
 * installable.
 */
import { ImageResponse } from "next/og";
import { writeFile, mkdir } from "node:fs/promises";

const SIZES = [192, 512];

async function main() {
  await mkdir("public/icons", { recursive: true });

  for (const size of SIZES) {
    const response = new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#171a21",
            color: "white",
            fontFamily: "sans-serif",
            fontWeight: 700,
            fontSize: size * 0.34,
          }}
        >
          CS
        </div>
      ),
      { width: size, height: size },
    );
    const buffer = Buffer.from(await response.arrayBuffer());
    await writeFile(`public/icons/icon-${size}.png`, buffer);
    console.log(`Wrote public/icons/icon-${size}.png`);
  }
}

main();
