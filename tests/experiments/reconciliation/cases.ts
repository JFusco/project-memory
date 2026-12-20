// A line is a physical delivery. Its 1-based position is the submission key.
// The independent answer key is never part of the client prompt.
export const cases = [
  {
    name: "equal counts",
    deliveries:
      "A2=487 B1=487 C1=318 D1=739 E2=218 F1=656 A1=423 G1=212 B1=487 H1=487 C2=656 E1=172 D2=212 F2=318 G2=739 H2=487",
    winners: [1, 2, 5, 11, 13, 14, 15, 16],
    total: 3604,
  },
  {
    name: "out of order",
    deliveries:
      "B2=216 C1=732 F3=182 A4=632 C4=847 D2=389 E4=925 G1=882 H4=273 B3=712 D4=928 A2=932 F2=812 C3=487 G3=896 E3=259 H2=237 B1=412",
    winners: [3, 4, 5, 7, 9, 10, 11, 15],
    total: 5395,
  },
  {
    name: "withdraw and restore",
    deliveries:
      "A1=741 B4=X C3=X D1=113 E4=241 F3=781 A4=X B3=493 C4=284 D3=X E2=X F4=X G1=X H2=382 B1=392 G2=781 H3=X H4=227 D2=321",
    winners: [5, 9, 16, 18],
    total: 1533,
  },
  {
    name: "exact retries",
    deliveries:
      "A3=732 B2=237 C2=913 D2=973 E1=284 F3=581 B2=237 E3=882 A3=732 D3=581 C1=319 D3=581 A4=237 E3=882 F3=581 B1=820 A4=237 C2=913",
    winners: [2, 3, 6, 8, 10, 13],
    total: 3431,
  },
  {
    name: "cutoff and stale conflicts",
    deliveries:
      "A2=217 B5=718 C2=842 D4=213 E1=834 F1=271 A2=712 B3=817 C5=X D5=321 E1=X F5=921 A3=318 B6=X C1=248 D5=X E4=481 F3=781",
    winners: [3, 4, 8, 13, 17, 18],
    total: 3452,
  },
  {
    name: "interleaved revisions",
    deliveries:
      "A4=839 B3=928 C3=X D2=472 E4=116 F2=414 G4=418 H1=282 B4=418 A5=298 C5=817 D3=X E2=217 F4=293 G4=418 H2=X C4=472 F3=318 B4=418 H4=213",
    winners: [1, 5, 7, 9, 14, 17, 20],
    total: 2769,
  },
  {
    name: "winning count conflict",
    deliveries:
      "A3=782 B1=334 C3=942 D2=421 E4=392 B2=923 F3=X C4=738 E4=392 D5=329 A3=782 B2=932 B5=862 D4=774 F4=738 C4=738",
    winners: [],
    total: -1,
  },
  {
    name: "winning withdrawal conflict",
    deliveries:
      "A3=X B3=782 C4=923 D1=345 E3=612 F1=923 B4=X A4=882 C4=923 D3=411 E4=443 F3=X A3=428 F5=738 D3=X C5=X E3=X B4=X",
    winners: [],
    total: -1,
  },
];

export function rows(id: number) {
  return cases[id].deliveries.split(" ");
}
