export type Puzzle = {
  title: string;
  prompt: string;
  options: string[];
  answer: string[];
  memory?: boolean;
};
const bank: Puzzle[][] = [
  [
    {
      title: "Pattern lock",
      prompt: "◆ ● ● ◆ ● ● ◆ …",
      options: ["◆", "●", "▲"],
      answer: ["●"],
    },
    {
      title: "Pattern lock",
      prompt: "▲ ◆ ▲ ● ▲ ◆ ▲ …",
      options: ["▲", "◆", "●"],
      answer: ["●"],
    },
  ],
  [
    {
      title: "Signal memory",
      prompt: "Memorize the signal, then repeat it.",
      options: ["◆", "●", "▲"],
      answer: ["◆", "▲", "●"],
      memory: true,
    },
    {
      title: "Signal memory",
      prompt: "Memorize the signal, then repeat it.",
      options: ["◆", "●", "▲"],
      answer: ["●", "◆", "▲", "◆"],
      memory: true,
    },
  ],
  [
    {
      title: "Word vault",
      prompt: "Unscramble the trail word  ·  S A T L A",
      options: ["Atlas", "Slate", "Trail"],
      answer: ["Atlas"],
    },
    {
      title: "Word vault",
      prompt: "Unscramble the compass word  ·  H T R O N",
      options: ["North", "Thorny", "South"],
      answer: ["North"],
    },
  ],
  [
    {
      title: "Cipher stone",
      prompt: "◆ = N    ● = E    ▲ = W\nDecode ◆ ● ▲",
      options: ["WEN", "NEW", "ENE"],
      answer: ["NEW"],
    },
    {
      title: "Cipher stone",
      prompt: "▲ = S    ● = O    ◆ = N\nDecode ▲ ● ◆",
      options: ["NOS", "SON", "SUN"],
      answer: ["SON"],
    },
  ],
  [
    {
      title: "Logic gate",
      prompt:
        "Gold is left of jade. Silver is right of jade. Which sits in the middle?",
      options: ["Gold", "Jade", "Silver"],
      answer: ["Jade"],
    },
    {
      title: "Logic gate",
      prompt:
        "The owl comes after the fox. The moth comes after the owl. Who comes first?",
      options: ["Moth", "Owl", "Fox"],
      answer: ["Fox"],
    },
  ],
  [
    {
      title: "Trail riddle",
      prompt:
        "I show you rivers you cannot swim and roads you cannot cross. What am I?",
      options: ["A map", "A bridge", "A compass"],
      answer: ["A map"],
    },
    {
      title: "Trail riddle",
      prompt: "I follow you in sunlight, and vanish in the dark. What am I?",
      options: ["An echo", "A shadow", "A footprint"],
      answer: ["A shadow"],
    },
  ],
];
export function puzzleFor(type: number, id: number, seed: number) {
  return bank[type][Math.abs(id + seed) % bank[type].length];
}
