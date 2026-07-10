/**
 * Generates the PWA app icons from the real CTAP brand logo
 * (public/brand/ctap-logo.png), composited onto a solid black square with
 * some padding so it isn't stretched/cropped. Re-run this if the logo file
 * changes.
 */
import { ImageResponse } from "next/og";
import { writeFile, mkdir, readFile } from "node:fs/promises";

const SIZES = [192, 512];

async function main() {
  await mkdir("public/icons", { recursive: true });

  const logoBuffer = await readFile("public/brand/ctap-logo.png");
  const logoDataUrl = `data:image/png;base64,${logoBuffer.toString("base64")}`;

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
            background: "#000000",
            padding: Math.round(size * 0.12),
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoDataUrl} width={Math.round(size * 0.76)} height={Math.round(size * 0.76 * (408 / 612))} alt="" />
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
