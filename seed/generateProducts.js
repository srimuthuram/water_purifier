// Generates products.json: 52 water purifier products with real image URLs
// pulled from the free Openverse API (Flickr CC images, hotlinkable).
// Run: node seed/generateProducts.js

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

const CATEGORIES = [
  { key: "Purifiers", query: "water purifier RO", count: 12 },
  { key: "Dispensers", query: "water dispenser", count: 10 },
  { key: "Pumps", query: "water pump", count: 10 },
  { key: "Filters", query: "water filter cartridge", count: 10 },
  { key: "Spares", query: "water filter replacement", count: 10 }
];

// Realistic Indian-market product names per category
const NAMES = {
  Purifiers: [
    "AquaPure RO UV Purifier 8L", "ClearFlow RO Alkaline 10L", "PureStream RO+UV 7L",
    "HydroClean RO UV TDS 12L", "AquaGuard Supreme RO 8L", "PureLife RO UF UV 7L",
    "ClearDrop RO Mineral 10L", "AquaSense RO UV Copper 8L", "PureMax RO UV TDS 12L",
    "HydroPure RO UV 7L", "ClearSpring RO Alkaline UV 10L", "AquaPrime RO UV 8L"
  ],
  Dispensers: [
    "CoolDrop Water Dispenser Hot Cold", "AquaServe Bottle Dispenser 3 Temp", "HydroPoint Floor Dispenser",
    "PureCool Tabletop Dispenser", "AquaChill Hot Cold Dispenser", "ClearServe Water Cooler",
    "HydroFill Dispenser Bottom Load", "CoolPure RO Dispenser 7L", "AquaPoint Dispenser Hot Cold",
    "PureServe Countertop Dispenser"
  ],
  Pumps: [
    "AquaBoost Booster Pump 100GPD", "HydroFlow Centrifugal Pump", "PureDrive Booster Pump 75GPD",
    "ClearPump High Pressure Pump", "AquaPress Booster Pump 150GPD", "HydroJet Pump 1HP",
    "PureFlow Booster Pump 50GPD", "AquaPower Delivery Pump", "ClearBoost Booster Pump 125GPD",
    "HydroServe Booster Pump 90GPD"
  ],
  Filters: [
    "Sediment Filter 5 Micron 10in", "Carbon Block Filter 5 Micron", "Post Carbon Filter 10in",
    "Ultrafiltration Membrane 1812", "RO Membrane 75GPD DOW Filmtec", "PP Spun Filter 20in",
    "Alkaline Filter Cartridge", "Mineralizer Filter Cartridge", "Pre Carbon Filter 10in",
    "UV Lamp Assembly 11W"
  ],
  Spares: [
    "Purifier Tap ABS Chrome", "SS Feed Water Tank 8L", "Storage Tank 12L Food Grade",
    "Solenoid Valve 24V DC", "Flow Restrictor 550cc", "SMPS Power Supply 24V",
    "High Pressure Switch", "Float Valve Auto Shutoff", "Inline Filter Housing 10in",
    "Drinking Faucet Push Type"
  ]
};

const DESCRIPTIONS = {
  Purifiers: "Advanced RO+UV water purification system with mineral retention.",
  Dispensers: "Hot and cold water dispenser with child safety lock.",
  Pumps: "High-efficiency booster pump for RO systems and water purifiers.",
  Filters: "Genuine replacement filter cartridge for water purification systems.",
  Spares: "Genuine spare part compatible with standard purifier models."
};

async function fetchImages(query, count) {
  const urls = [];
  for (let page = 1; page <= 3 && urls.length < count; page++) {
    const res = await fetch(
      `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=20&page=${page}`
    );
    const data = await res.json();
    for (const r of data.results || []) {
      if (r.url && (r.url.endsWith(".jpg") || r.url.endsWith(".jpeg") || r.url.endsWith(".png"))) {
        urls.push(r.url);
      }
      if (urls.length >= count) break;
    }
  }
  return urls.slice(0, count);
}

function rand(min, max) {
  return Math.round((min + Math.random() * (max - min)) / 10) * 10;
}

const products = [];
let idx = 1;

for (const cat of CATEGORIES) {
  const images = await fetchImages(cat.query, cat.count);
  for (let i = 0; i < cat.count; i++) {
    const retail = rand(2500, 18000);
    const wholesale = Math.round(retail * 0.75);
    products.push({
      id: `prod-${String(idx).padStart(3, "0")}`,
      name: NAMES[cat.key][i % NAMES[cat.key].length],
      category: cat.key,
      description: DESCRIPTIONS[cat.key],
      imageUrl: images[i % images.length],
      retailPrice: retail,
      wholesalePrice: wholesale,
      stock: rand(5, 60),
      active: true
    });
    idx++;
  }
  console.log(`${cat.key}: ${images.length} images fetched`);
}

const out = join(__dirname, "products.json");
writeFileSync(out, JSON.stringify(products, null, 2));
console.log(`Wrote ${products.length} products to ${out}`);
