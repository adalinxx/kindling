// The live figures and the lookup. Reads any of the public nodes, the first that answers.
const NODES = ["https://ams.testnet.lattice.build", "https://lattice-testnet-apps-iad.fly.dev", "https://77-216-182-234.sslip.io"];
const $ = (id) => document.getElementById(id), whole = (n) => BigInt(n).toLocaleString("en-US");
async function read(path) {
  let last;
  for (const node of NODES) try {
    const url = new URL(path, node); url.searchParams.set("chainPath", "Nexus/kindling");
    const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (r.status === 404 && path.includes("/account/")) return { balance: "0" };
    if (!r.ok) throw new Error(`${node} answered ${r.status}`);
    return await r.json();
  } catch (e) { last = e; }
  throw last;
}
const ago = (ms) => { const m = Math.max(0, Math.floor((Date.now() - ms) / 60000)); return m < 1 ? "under a minute ago" : m < 120 ? `${m} min ago` : `${Math.floor(m / 60)} hours ago`; };
async function figures() {
  try {
    const b = await read("/api/block/latest");
    $("height").textContent = whole(b.height); $("made").textContent = whole(BigInt(b.height) * 1000n); $("last").textContent = ago(Number(b.timestamp));
  } catch { for (const id of ["height", "made", "last"]) $(id).textContent = "not reachable"; }
}
figures(); setInterval(() => { if (!document.hidden) figures(); }, 60000);

// What a share is, and that names do not change it.
function share() {
  const mine = Number($("mine").value), names = Number($("names").value), all = mine + 100000, pct = (100 * mine) / all;
  $("mine-n").textContent = mine.toLocaleString("en-US"); $("names-n").textContent = names;
  $("bar").replaceChildren(...Array.from({ length: names }, () => { const i = document.createElement("i"); i.style.flex = `0 0 calc(${pct / names}% - 2px)`; return i; }));
  $("share").textContent = `${pct.toFixed(1)}% of the draws go to you` + (names > 1 ? `: ${names} names with ${(pct / names).toFixed(1)}% each` : "");
}
for (const id of ["mine", "names"]) $(id).addEventListener("input", share);
share();

$("lookup").addEventListener("submit", async (event) => {
  event.preventDefault();
  const host = $("who").value.trim(), say = (big, small) => { const b = document.createElement("b"); b.textContent = big; $("found").replaceChildren(b, small); };
  if (!/^bafyrei[a-z2-7]{52}$/.test(host)) return say("That is not a Lattice address", "One starts with bafyrei and is 59 characters long.");
  say("Looking…", "");
  try {
    const { cidV1DagCbor, encodeDagCbor } = await import("./vendor/lattice-sdk.js");
    const at = cidV1DagCbor(encodeDagCbor({ domain: "lattice burn v1", host })), { balance } = await read(`/api/state/account/${at}`);
    say(`${whole(balance)} kindling burned`, `Held for good at ${at}`);
  } catch { say("No node answered", "Try again in a minute."); }
});
