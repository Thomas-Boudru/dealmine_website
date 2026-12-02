const TEXTURES_PATH = "/illustrations/data-sources/textures";

export const SUN = {
  radius: 0.85,
  texture: `${TEXTURES_PATH}/sun.webp`,
  rotationDuration: 120,
};

export const PLANETS = [
  {
    id: "business-events",
    name: "Mars",
    title: "Business events",
    description: "Acquisitions, growth & expansion",
    texture: `${TEXTURES_PATH}/mars.webp`,

    radius: 0.32,
    orbitRadius: 3.2,
    orbitDuration: 240,
    rotationDuration: 90,
    initialAngle: Math.PI * 0.8,
    axialTilt: 0.44,

    details: [
      "Mergers & acquisitions",
      "Business expansion",
      "Funding & investments",
    ],
  },
  {
    id: "financial-data",
    name: "Saturn",
    title: "Company & financial data",
    description: "Official records & performance",
    texture: `${TEXTURES_PATH}/saturn.webp`,

    radius: 0.48,
    orbitRadius: 5.2,
    orbitDuration: 360,
    rotationDuration: 120,
    initialAngle: Math.PI * 0.15,
    axialTilt: 0.47,

    rings: {
      texture: `${TEXTURES_PATH}/saturn-rings.webp`,
      innerRadius: 0.62,
      outerRadius: 1.02,
    },

    details: [
      "Official company records",
      "Financial performance",
      "Company growth",
    ],
  },
];
