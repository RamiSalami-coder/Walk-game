export type Point = { lat: number; lon: number };
export type Stop = Point & {
  id: number;
  name: string;
  kind: string;
  node: number;
};
export type Area = {
  stops: Stop[];
  graph: Record<number, number[]>;
  nodes: Record<number, Point>;
};
export type Quest = Stop & { puzzle: number; reward: string };
export function distance(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) *
      Math.cos(b.lat * rad) *
      Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, h)));
}
export function inside(p: Point, ring: Point[]) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i],
      b = ring[j];
    if (
      a.lat > p.lat !== b.lat > p.lat &&
      p.lon < ((b.lon - a.lon) * (p.lat - a.lat)) / (b.lat - a.lat) + a.lon
    )
      hit = !hit;
  }
  return hit;
}
export function generate(area: Area, seed: number, minutes: number) {
  let state = seed >>> 0;
  const random = () =>
    (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
  const candidates = area.stops
    .map((stop) => ({ stop, rank: random() }))
    .sort((a, b) => a.rank - b.rank)
    .map((x) => x.stop);
  const target = Math.min(7, Math.max(3, Math.floor(minutes / 5)));
  for (const first of candidates) {
    const route = [first];
    let meters = 0;
    while (route.length < target) {
      const last = route[route.length - 1],
        costs = new Map<number, number>([[last.node, 0]]),
        pending = [last.node];
      for (let i = 0; i < pending.length; i++) {
        const id = pending[i];
        for (const next of area.graph[id] ?? []) {
          const d = costs.get(id)! + distance(area.nodes[id], area.nodes[next]);
          if (d < (costs.get(next) ?? Infinity) && d < minutes * 60) {
            costs.set(next, d);
            pending.push(next);
          }
        }
      }
      const choices = candidates
        .filter(
          (s) => route.every((p) => distance(s, p) > 35) && costs.has(s.node),
        )
        .map((s) => ({
          s,
          d:
            costs.get(s.node)! +
            distance(last, area.nodes[last.node]) +
            distance(s, area.nodes[s.node]),
        }))
        .filter((x) => (meters + x.d) / 60 + (route.length + 1) * 2 <= minutes)
        .sort((a, b) => a.d - b.d);
      if (!choices.length) break;
      route.push(choices[0].s);
      meters += choices[0].d;
    }
    if (route.length >= 3) {
      const offset = Math.floor(random() * 6);
      return {
        minutes: Math.ceil(meters / 60 + route.length * 2),
        quests: route.map((s, i): Quest => ({
          ...s,
          puzzle: (offset + i) % 6,
          reward:
            i === route.length - 1
              ? "Treasure chest"
              : i % 2
                ? "Mystery box"
                : "Virtual key",
        })),
      };
    }
  }
  throw Error(
    "Too few connected public landmarks fit this session. Try a larger boundary, a longer game, or another park.",
  );
}
