"use server";

import { revalidatePath } from "next/cache";
import { barcodeSchema } from "@/lib/schemas/common";
import { getCart, saveCart } from "@/lib/rent/cart";
import { getPublicGear } from "@/lib/rent/catalog";

export async function addToCart(barcode: string) {
  const parsed = barcodeSchema.safeParse(barcode);
  if (!parsed.success) return;
  // Only listed gear goes in the cart.
  const gear = await getPublicGear(parsed.data);
  if (!gear) return;
  const cart = await getCart();
  if (!cart.includes(gear.barcode)) await saveCart([...cart, gear.barcode]);
  revalidatePath("/rent", "layout");
}

export async function removeFromCart(barcode: string) {
  const cart = await getCart();
  await saveCart(cart.filter((code) => code !== barcode));
  revalidatePath("/rent", "layout");
}
