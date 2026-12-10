import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const publicDirectory = path.join(root, "public");
const logoPath = path.join(publicDirectory, "logo", "logo.png");
const backgroundPath = path.join(
  publicDirectory,
  "background",
  "lunar-background.webp",
);

async function createIcon(size, outputPath, transparent = false) {
  const padding = Math.round(size * 0.13);
  const symbol = await sharp(logoPath)
    .resize(size - padding * 2, size - padding * 2, { fit: "contain" })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: transparent ? "#00000000" : "#0b0e14ff",
    },
  })
    .composite([{ input: symbol, left: padding, top: padding }])
    .png()
    .toFile(outputPath);
}

function createIco(pngBuffer) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(32, 6);
  header.writeUInt8(32, 7);
  header.writeUInt8(0, 8);
  header.writeUInt8(0, 9);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(pngBuffer.length, 14);
  header.writeUInt32LE(22, 18);
  return Buffer.concat([header, pngBuffer]);
}

await createIcon(32, path.join(publicDirectory, "favicon.png"));
await createIcon(96, path.join(publicDirectory, "favicon-96x96.png"));
await createIcon(192, path.join(publicDirectory, "icon-192.png"));
await createIcon(180, path.join(publicDirectory, "apple-touch-icon.png"));
await createIcon(
  512,
  path.join(publicDirectory, "logo", "dealmine-logo-512.png"),
  true,
);

const faviconPng = await fs.readFile(path.join(publicDirectory, "favicon.png"));
await fs.writeFile(
  path.join(publicDirectory, "favicon.ico"),
  createIco(faviconPng),
);

const ogLogo = await sharp(logoPath)
  .resize(72, 72, { fit: "contain" })
  .png()
  .toBuffer();
const overlay = Buffer.from(`
  <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#090c13" stop-opacity="0.98"/>
        <stop offset="0.68" stop-color="#090c13" stop-opacity="0.82"/>
        <stop offset="1" stop-color="#090c13" stop-opacity="0.32"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#shade)"/>
    <text x="160" y="114" fill="#f5f5f5" font-family="Space Grotesk, Arial, sans-serif" font-size="52" font-weight="600" letter-spacing="-2">DealMine</text>
    <text x="70" y="294" fill="#f8e3c3" font-family="Space Grotesk, Arial, sans-serif" font-size="58" font-weight="600" letter-spacing="-2.5">Discover opportunities</text>
    <text x="70" y="359" fill="#f8e3c3" font-family="Space Grotesk, Arial, sans-serif" font-size="58" font-weight="600" letter-spacing="-2.5">others miss.</text>
    <text x="72" y="437" fill="#f5f5f5" fill-opacity="0.82" font-family="Manrope, Arial, sans-serif" font-size="25">AI-powered B2B intelligence, buying signals</text>
    <text x="72" y="472" fill="#f5f5f5" fill-opacity="0.82" font-family="Manrope, Arial, sans-serif" font-size="25">and public tenders.</text>
    <line x1="70" y1="536" x2="1130" y2="536" stroke="#dfc29b" stroke-opacity="0.45"/>
    <text x="70" y="580" fill="#dfc29b" font-family="Manrope, Arial, sans-serif" font-size="20" letter-spacing="1.5">DEALMINE.IO</text>
  </svg>
`);

await sharp(backgroundPath)
  .resize(1200, 630, { fit: "cover", position: "centre" })
  .composite([
    { input: overlay, left: 0, top: 0 },
    { input: ogLogo, left: 70, top: 60 },
  ])
  .png({ compressionLevel: 9 })
  .toFile(path.join(publicDirectory, "images", "dealmine-og.png"));

console.log("Generated DealMine SEO icons and Open Graph image.");
