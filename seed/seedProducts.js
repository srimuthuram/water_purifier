// Seeds the Firestore `products` collection from products.json.
//
// Setup (one time):
//   1. Firebase Console -> Project Settings -> Service Accounts
//      -> "Generate new private key" -> save as seed/serviceAccountKey.json
//   2. npm install firebase-admin  (inside seed/ or repo root)
//   3. node seed/seedProducts.js
//
// Safe to re-run: it overwrites products by their `id` field.

import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

const serviceAccount = JSON.parse(
  readFileSync(join(__dirname, "serviceAccountKey.json"), "utf8")
);

initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

const products = JSON.parse(
  readFileSync(join(__dirname, "products.json"), "utf8")
);

let done = 0;
for (const p of products) {
  await db.collection("products").doc(p.id).set({ ...p, createdAt: new Date() });
  done++;
  if (done % 10 === 0) console.log(`${done}/${products.length} seeded...`);
}
console.log(`Done. Seeded ${done} products.`);
process.exit(0);
