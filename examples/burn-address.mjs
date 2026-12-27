// Where coin is burned for a name. The name is the Lattice address being vouched for.
import { cidV1DagCbor, encodeDagCbor } from "@adalin/lattice-sdk";

export const burnAddress = (host) => cidV1DagCbor(encodeDagCbor({ domain: "lattice burn v1", host }));
