import { distance, inside, type Area, type Point } from "./engine.ts";
type Element = Point & {
  id: number;
  type: string;
  nodes?: number[];
  tags?: Record<string, string>;
};
const allowed = (e: Element) =>
  !["private", "no", "customers", "permit", "military", "restricted"].includes(
    e.tags?.access ?? "",
  ) && !["no", "private"].includes(e.tags?.foot ?? "");
export function filterMap(
  elements: Element[],
  center: Point,
  radius: number,
): Area {
  const nodes: Record<number, Element> = {},
    graph: Area["graph"] = {};
  for (const e of elements) if (e.type === "node") nodes[e.id] = e;
  const ways = elements.filter(
    (e) => e.type === "way" && e.nodes?.every((id) => nodes[id]),
  );
  const closed = (e: Element) => e.nodes![0] === e.nodes!.at(-1);
  const ring = (e: Element) => e.nodes!.map((id) => nodes[id]);
  const parks = ways
    .filter((w) => w.tags?.leisure === "park" && allowed(w) && closed(w))
    .map(ring);
  const forbidden = ways
    .filter((w) => closed(w) && (!allowed(w) || w.tags?.natural))
    .map(ring);
  const walk = (w: Element) =>
    ["footway", "pedestrian", "path"].includes(w.tags?.highway ?? "") &&
    allowed(w) &&
    !w.tags?.sac_scale &&
    !w.tags?.ford;
  const roads = new Set(
    ways.filter((w) => w.tags?.highway && !walk(w)).flatMap((w) => w.nodes!),
  );
  const safe = (p: Point) =>
    distance(center, p) <= radius &&
    parks.some((r) => inside(p, r)) &&
    !forbidden.some((r) => inside(p, r));
  const valid = (p: Element) => safe(p) && !roads.has(p.id) && !p.tags?.barrier;
  for (const w of ways.filter(walk)) {
    const ids = w.nodes!;
    for (let i = 1; i < ids.length; i++) {
      const a = ids[i - 1],
        b = ids[i];
      if (
        valid(nodes[a]) &&
        valid(nodes[b]) &&
        safe({
          lat: (nodes[a].lat + nodes[b].lat) / 2,
          lon: (nodes[a].lon + nodes[b].lon) / 2,
        })
      ) {
        (graph[a] ??= []).push(b);
        (graph[b] ??= []).push(a);
      }
    }
  }
  const paths = Object.keys(graph).map(Number);
  const stops = Object.values(nodes)
    .filter(
      (e) =>
        allowed(e) &&
        valid(e) &&
        e.tags &&
        (["artwork", "information"].includes(e.tags.tourism) ||
          ["monument", "memorial"].includes(e.tags.historic) ||
          ["drinking_water", "fountain", "shelter"].includes(e.tags.amenity)),
    )
    .flatMap((e) => {
      const closest = paths
        .map((node) => ({ node, d: distance(e, nodes[node]) }))
        .sort((a, b) => a.d - b.d)[0];
      if (!closest || closest.d > 18) return [];
      const kind = e.tags!.amenity || e.tags!.historic || e.tags!.tourism;
      return [
        {
          id: e.id,
          lat: e.lat,
          lon: e.lon,
          node: closest.node,
          name: e.tags!.name || kind.replaceAll("_", " "),
          kind,
        },
      ];
    });
  return { nodes, stops, graph };
}
