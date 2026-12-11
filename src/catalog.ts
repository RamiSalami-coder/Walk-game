// Host entitlements are reserved for future releases. Guests can always join.
export const modes = [
  { id: "treasure", name: "Treasure Hunt", available: true, premium: false },
  { id: "conquest", name: "Conquest", available: false, premium: true },
  { id: "mystery", name: "Mystery", available: false, premium: true },
  { id: "party", name: "Party Mode", available: false, premium: true },
  { id: "explorer", name: "Explorer", available: false, premium: true },
] as const;
export const proposedPricesUSD = {
  gamePack: 2.99,
  monthly: 4.99,
  annual: 29.99,
} as const;
