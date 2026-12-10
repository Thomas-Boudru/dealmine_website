import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const publicDirectory = path.join(root, "public");
const logoPath = path.join(publicDirectory, "logo", "logo.png");
const faviconSourcePath = path.join(
  root,
  "assets",
  "brand",
  "dealmine-favicon.svg",
);
const backgroundPath = path.join(
  publicDirectory,
  "background",
  "lunar-background.webp",
);
const iconsOnly = process.argv.includes("--icons-only");

async function createIcon(size, outputPath) {
  await sharp(faviconSourcePath)
    .resize(size, size, { fit: "fill" })
    .png()
    .toFile(outputPath);
}

function createIco(images) {
  const directorySize = 6 + images.length * 16;
  const header = Buffer.alloc(directorySize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  let imageOffset = directorySize;
  images.forEach(({ size, buffer }, index) => {
    const entryOffset = 6 + index * 16;
    header.writeUInt8(size === 256 ? 0 : size, entryOffset);
    header.writeUInt8(size === 256 ? 0 : size, entryOffset + 1);
    header.writeUInt8(0, entryOffset + 2);
    header.writeUInt8(0, entryOffset + 3);
    header.writeUInt16LE(1, entryOffset + 4);
    header.writeUInt16LE(32, entryOffset + 6);
    header.writeUInt32LE(buffer.length, entryOffset + 8);
    header.writeUInt32LE(imageOffset, entryOffset + 12);
    imageOffset += buffer.length;
  });

  return Buffer.concat([header, ...images.map(({ buffer }) => buffer)]);
}

await createIcon(32, path.join(publicDirectory, "favicon.png"));
await createIcon(96, path.join(publicDirectory, "favicon-96x96.png"));
await createIcon(192, path.join(publicDirectory, "icon-192.png"));
await createIcon(180, path.join(publicDirectory, "apple-touch-icon.png"));
await createIcon(512, path.join(publicDirectory, "icon-512.png"));

const icoImages = await Promise.all(
  [16, 32, 48].map(async (size) => ({
    size,
    buffer: await sharp(faviconSourcePath).resize(size, size).png().toBuffer(),
  })),
);
await fs.writeFile(
  path.join(publicDirectory, "favicon.ico"),
  createIco(icoImages),
);

if (!iconsOnly) {
  await sharp(logoPath)
    .resize(512, 512, { fit: "contain" })
    .png()
    .toFile(path.join(publicDirectory, "logo", "dealmine-logo-512.png"));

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
}

console.log(
  iconsOnly
    ? "Generated DealMine favicon and application icons."
    : "Generated DealMine SEO icons and Open Graph image.",
);
