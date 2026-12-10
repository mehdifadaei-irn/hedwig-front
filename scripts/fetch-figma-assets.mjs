#!/usr/bin/env node
/**
 * Fetch the remaining exact Figma assets with the REST API.
 *
 * Usage:
 *   1. Create a Figma personal access token:
 *      https://www.figma.com/developers/api#access-tokens
 *   2. Save it (recommended) and lock the file down:
 *        printf '%s' 'figd_...' > ~/.figma-token
 *        chmod 600 ~/.figma-token
 *   3. Run:
 *        node scripts/fetch-figma-assets.mjs
 *
 * The token is read locally and is never printed.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const FILE_KEY = "o45SQleQtK0E4eE4DaW7YJ";
const API = "https://api.figma.com/v1";
const root = process.cwd();

function readToken() {
  if (process.env.FIGMA_TOKEN) return process.env.FIGMA_TOKEN.trim();
  const tokenPath = path.join(os.homedir(), ".figma-token");
  if (!fs.existsSync(tokenPath)) {
    throw new Error(
      `Missing token. Put a Figma personal access token in ${tokenPath} or set FIGMA_TOKEN.`,
    );
  }
  return fs.readFileSync(tokenPath, "utf8").trim();
}

const token = readToken();

const assets = [
  // Promo banners (the three banners in the home page banner strip).
  { id: "318:960", scale: 2, out: "public/images/banners/promo-clauders.png" },
  { id: "318:961", scale: 2, out: "public/images/banners/promo-monge.png" },
  { id: "318:962", scale: 2, out: "public/images/banners/promo-third.png" },
  // The wide pink delivery banner.
  { id: "320:1032", scale: 2, out: "public/images/banners/delivery.png" },
  // The dental-treat packshot used by the product detail design.
  { id: "355:945", scale: 2, out: "public/images/products/dental-treat.png" },
  // The three distinct animal illustrations (whole card boxes exported at 4x).
  { id: "288:748", scale: 4, out: "public/images/categories/box-bird.png" },
  { id: "288:715", scale: 4, out: "public/images/categories/box-cat.png" },
  { id: "288:682", scale: 4, out: "public/images/categories/box-dog.png" },
];

async function figmaFetch(url) {
  const response = await fetch(url, {
    headers: { "X-Figma-Token": token },
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Figma API ${response.status}: ${body.slice(0, 300)}`);
  }
  return response.json();
}

const ids = assets.map((asset) => asset.id);
let saved = 0;

// Fetch each asset at its requested scale separately.
for (const asset of assets) {
  const single = await figmaFetch(
    `${API}/images/${FILE_KEY}?ids=${encodeURIComponent(asset.id)}&format=png&scale=${asset.scale}`,
  );
  const url = single.images?.[asset.id];
  if (!url) {
    console.warn(`No image URL for ${asset.id}`);
    continue;
  }

  const image = await fetch(url);
  if (!image.ok) {
    console.warn(`Failed to download ${asset.id}: ${image.status}`);
    continue;
  }

  const output = path.join(root, asset.out);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, Buffer.from(await image.arrayBuffer()));
  saved += 1;
  console.log(`saved ${asset.out}`);
}

console.log(`\nDone. Saved ${saved} of ${ids.length} assets.`);
