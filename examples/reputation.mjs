// node reputation.mjs <address> [<address> ...]
// Prints what was burned for each address, and its share of the total.
import { burnAddress } from "./burn-address.mjs";

const NODE = "https://ams.testnet.lattice.build";

export async function burned(host) {
  const url = new URL(`/api/state/account/${burnAddress(host)}`, NODE);
  url.searchParams.set("chainPath", "Nexus/kindling");
  const answer = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (answer.status === 404) return 0n; // nothing was ever sent there
  if (!answer.ok) throw new Error(`${NODE} answered ${answer.status}`);
  return BigInt((await answer.json()).balance);
}

const hosts = [...new Set(process.argv.slice(2))];
const amounts = await Promise.all(hosts.map(burned));
const total = amounts.reduce((sum, n) => sum + n, 0n);
hosts.forEach((host, i) => {
  const share = total === 0n ? 0 : Number((amounts[i] * 10_000n) / total) / 100;
  console.log(`${host}  ${amounts[i]} burned  ${share}%`);
});
