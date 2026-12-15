import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const publicDirectory = path.join(root, "public");
const logoPath = path.join(publicDirectory, "logo", "logo.png");
const faviconAssetsDirectory = path.join(
  root,
  "assets",
  "brand",
);
const faviconIcoSourcePath = path.join(
  faviconAssetsDirectory,
  "dealmine-favicon.ico",
);
const favicon32SourcePath = path.join(
  faviconAssetsDirectory,
  "dealmine-favicon-32.png",
);
const favicon180SourcePath = path.join(
  faviconAssetsDirectory,
  "dealmine-apple-touch-icon.png",
);
const backgroundPath = path.join(
  publicDirectory,
  "background",
  "lunar-background.webp",
);
const iconsOnly = process.argv.includes("--icons-only");

async function createIcon(sourcePath, size, outputPath) {
  await sharp(sourcePath)
    .resize(size, size, { fit: "fill" })
    .png()
    .toFile(outputPath);
}

await Promise.all([
  fs.copyFile(faviconIcoSourcePath, path.join(publicDirectory, "favicon.ico")),
  fs.copyFile(favicon32SourcePath, path.join(publicDirectory, "favicon.png")),
  fs.copyFile(
    favicon180SourcePath,
    path.join(publicDirectory, "apple-touch-icon.png"),
  ),
  createIcon(
    favicon180SourcePath,
    96,
    path.join(publicDirectory, "favicon-96x96.png"),
  ),
]);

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
    <text x="160" y="114" fill="#f5f5f5" font-family="Space Grotesk, Arial, sans-serif" font-size="52" font-weight="600" letter-spacing="-2">Dealmine</text>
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
    ? "Generated Dealmine favicon and application icons."
    : "Generated Dealmine SEO icons and Open Graph image.",
);
