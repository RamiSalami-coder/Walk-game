import { useState } from "react";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Label, Body, Btn, s } from "./ui";
import type { Puzzle } from "./puzzles";
export function Challenge({
  p,
  award,
  busy,
}: {
  p: Puzzle;
  award: () => Promise<void>;
  busy: boolean;
}) {
  const [shown, show] = useState(Boolean(p.memory)),
    [input, set] = useState<string[]>([]),
    [msg, say] = useState("");
  async function choose(x: string) {
    const next = [...input, x];
    if (next.some((v, i) => v !== p.answer[i])) {
      set([]);
      say("Try again. Your discovery is still here.");
      return;
    }
    if (next.length === p.answer.length) {
      set([]);
      say("Solved!");
      await award();
    } else {
      set(next);
      say("");
    }
  }
  return (
    <Animated.View entering={FadeInDown.duration(240)} style={s.panel}>
      <Label>{p.title.toUpperCase()}</Label>
      <Body>{p.prompt}</Body>
      {shown ? (
        <>
          <Body>{p.answer.join("   ")}</Body>
          <Btn label="Hide signal & repeat" onPress={() => show(false)} />
        </>
      ) : (
        <>
          {p.options.map((x) => (
            <Btn
              alt
              key={x}
              label={x}
              disabled={busy}
              onPress={() => choose(x)}
            />
          ))}
          {input.length > 0 && <Body>{input.join("   ")}</Body>}
        </>
      )}
      {msg && <Body>{msg}</Body>}
    </Animated.View>
  );
}
