import fs from "node:fs";

const lowResolution = JSON.parse(
  fs.readFileSync("public/data/countries-low.geojson", "utf8"),
);

const highResolution = JSON.parse(
  fs.readFileSync("public/data/countries.geojson", "utf8"),
);

const MARKETS = new Set(["BEL", "LUX", "FRA", "NLD"]);

function getCountryCode(feature) {
  return (
    feature.properties?.ADM0_A3 ||
    feature.properties?.ISO_A3 ||
    feature.properties?.SOV_A3
  );
}

const detailedMarkets = highResolution.features.filter((feature) =>
  MARKETS.has(getCountryCode(feature)),
);

const detailedCodes = new Set(detailedMarkets.map(getCountryCode));

const otherCountries = lowResolution.features.filter(
  (feature) => !detailedCodes.has(getCountryCode(feature)),
);

const features = [...otherCountries, ...detailedMarkets].map((feature) => ({
  type: "Feature",
  properties: {
    ADM0_A3: getCountryCode(feature),
  },
  geometry: feature.geometry,
}));

const result = {
  type: "FeatureCollection",
  features,
};

fs.writeFileSync("public/data/market-globe.geojson", JSON.stringify(result));

console.log(`Globe generated: ${features.length} countries`);

console.log(
  `File size: ${(Buffer.byteLength(JSON.stringify(result)) / 1024).toFixed(
    2,
  )} KB`,
);
