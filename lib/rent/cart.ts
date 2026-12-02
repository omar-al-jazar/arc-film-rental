import "server-only";

import { cookies } from "next/headers";

export const CART_COOKIE = "rent_cart";
export const CART_MAX = 10;
const BARCODE = /^[A-Za-z0-9-]{1,64}$/;

/** Barcodes in the visitor's cart. The cookie is untrusted: drop anything that isn't a barcode. */
export async function getCart(): Promise<string[]> {
  const raw = (await cookies()).get(CART_COOKIE)?.value ?? "";
  return [...new Set(raw.split(",").filter((code) => BARCODE.test(code)))].slice(0, CART_MAX);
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
export type LastHold = { heldUntil: string; whatsappUrl?: string };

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
  try {
    const raw = (await cookies()).get(LAST_HOLD_COOKIE)?.value;
    const hold = raw ? (JSON.parse(raw) as Partial<LastHold>) : null;
    if (typeof hold?.heldUntil !== "string") return null;
    const url = typeof hold.whatsappUrl === "string" && hold.whatsappUrl.startsWith("https://wa.me/") ? hold.whatsappUrl : undefined;
    return { heldUntil: hold.heldUntil, whatsappUrl: url };
  } catch {
    return null;
  }
}
