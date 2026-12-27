// Draws one seller by chance, weighted by coin burned. None burned, never drawn.
// sellers: [{ id, burned }], burned as a BigInt.
import { randomBytes } from "node:crypto";

export function draw(sellers) {
  const total = sellers.reduce((sum, s) => sum + s.burned, 0n);
  if (total === 0n) return null;
  let at = BigInt(`0x${randomBytes(32).toString("hex")}`) % total;
  for (const seller of sellers) {
    if (at < seller.burned) return seller;
    at -= seller.burned;
  }
}
