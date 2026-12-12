import type { CartLine } from "./cart.types";

export const STORAGE_KEY = "hedwig:cart:v1";

export const seedLines: CartLine[] = [
  { slug: "dog-food-solace-adult", qty: 1 },
  { slug: "cat-food-royal-canin-indoor-7", qty: 2 },
  { slug: "cat-wet-food-vitabif-tuna", qty: 2 },
  { slug: "cat-treat-chestd-box", qty: 1 },
  { slug: "dog-food-solace-puppy", qty: 1 },
  { slug: "cat-food-royal-canin-kitten", qty: 1 },
];
