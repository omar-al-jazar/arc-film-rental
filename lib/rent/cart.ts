import "server-only";

import { cookies } from "next/headers";
import { CART_MAX, parseCart, parseLastHold, type LastHold } from "./cart-rules";

export const CART_COOKIE = "rent_cart";

/** Barcodes in the visitor's cart. */
export async function getCart(): Promise<string[]> {
  return parseCart((await cookies()).get(CART_COOKIE)?.value ?? "");
}

export async function saveCart(barcodes: string[]) {
  const jar = await cookies();
  if (barcodes.length === 0) {
    jar.delete(CART_COOKIE);
    return;
  }
  jar.set(CART_COOKIE, barcodes.slice(0, CART_MAX).join(","), {
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
}

const LAST_HOLD_COOKIE = "rent_last_hold";

/** The cart empties when its hold is placed; keep the hold's result so the cart page can still show the WhatsApp button. */
export async function saveLastHold(hold: LastHold) {
  (await cookies()).set(LAST_HOLD_COOKIE, JSON.stringify(hold), {
    path: "/rent",
    maxAge: 60 * 60,
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function getLastHold(): Promise<LastHold | null> {
  return parseLastHold((await cookies()).get(LAST_HOLD_COOKIE)?.value);
}
