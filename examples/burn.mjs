// node burn.mjs <key file> <address> <whole coin>
// Burns coin for an address. This cannot be undone.
import { readFileSync } from "node:fs";
import {
  HTTPTransactionSubmitter, NodeClient, accountFromPrivateKey, buildTransfer,
  hexToBytes, signTransactionBody, signedTransactionCID, transactionPayload,
} from "@adalin/lattice-sdk";
import { burnAddress } from "./burn-address.mjs";

const NODE = "https://ams.testnet.lattice.build", chainPath = ["Nexus", "kindling"];
const [, , keyFile, host, coin] = process.argv;

const privateKey = hexToBytes(JSON.parse(readFileSync(keyFile, "utf8")).privateKey);
const { address: from } = accountFromPrivateKey(privateKey);
const reads = new NodeClient(NODE, chainPath);
const { minRelayFee: fee = 1n } = await reads.chainInfo();
const { nonce } = await reads.account(from);

const body = buildTransfer({ from, to: burnAddress(host), amount: BigInt(coin), fee, nonce, chainPath });
const { publicKey, signature } = signTransactionBody(body, privateKey);
const payload = transactionPayload({ [publicKey]: signature }, body);
const { transactionCID } = await new HTTPTransactionSubmitter(`${NODE}/transactions`).submit(payload);
if (transactionCID !== signedTransactionCID({ [publicKey]: signature }, body)) throw new Error("the node named another transaction");
console.log(transactionCID); // accepted by the node; it counts once it is in a block
